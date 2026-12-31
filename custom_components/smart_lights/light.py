"""Smart Lights group entities. One command route per incoming telegram/event."""

import asyncio
import logging
from time import monotonic

from homeassistant.components.light import ColorMode, LightEntity
from homeassistant.core import callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.event import async_track_state_change_event
from homeassistant.helpers.restore_state import RestoreEntity
from homeassistant.helpers.start import async_at_started

from .config import KNX_ADDRESSES
from .logic import estimate, from_event, from_knx, levels


_LOGGER = logging.getLogger(__name__)


async def async_setup_entry(hass, entry, async_add_entities):
    entry.runtime_data.add = async_add_entities


class Fixture(LightEntity, RestoreEntity):
    _attr_should_poll = False
    _attr_color_mode = ColorMode.BRIGHTNESS
    _attr_is_on = False
    _attr_brightness = 255

    def __init__(self, slug, config):
        self._attr_supported_color_modes = {ColorMode.BRIGHTNESS}
        self._attr_unique_id = slug
        self._attr_name = config["name"]
        self.cfg = config
        self._supply = next(iter(config["power"]), {})
        self._relay = None
        self.notify_relay = None
        self._settings = config.get("brightness", {})
        knx = config.get("knx", {})
        self._knx = {k: knx[k] for k in KNX_ADDRESSES if k in knx}
        self._continuous = knx.get("brightness_feedback", "final") == "always"
        self._publish_lock = asyncio.Lock()
        self._level = 100
        self._restore_level = 100
        self._settle = None
        self._turning_off = False
        self._off_revision = 0
        self._last_event = {}
        self._lock = asyncio.Lock()
        self._events = {c["entity"] for c in config["controls"] if "entity" in c}
        self._tasks = set()
        self._dimmer = None
        self._feedback = None
        self._last = {}
        self._active = False

    async def async_added_to_hass(self):
        await super().async_added_to_hass()
        self._active = True
        last = await self.async_get_last_state()
        if last and last.attributes.get("last_level"):
            self._level = self._restore_level = last.attributes["last_level"]
        for entity in self._events:
            state = self.hass.states.get(entity)
            if state and state.state not in ("unknown", "unavailable"):
                self._last_event[entity] = state.state
        watched = [*self.cfg["lights"], *self._events]
        if entity := self._supply.get("entity"):
            watched.append(entity)
        self.async_on_remove(
            async_track_state_change_event(self.hass, watched, self._state)
        )
        self.async_on_remove(
            async_dispatcher_connect(self.hass, "knx_telegram", self._telegram)
        )
        self._sync()
        self._last = self._status()
        if "state" in self._supply:
            self.async_on_remove(async_at_started(self.hass, self._read_relay_state))

    async def _read_relay_state(self, hass):
        """Request the initial state. The existing telegram listener handles the reply."""
        if not self._active or self._relay is not None:
            return
        if not hass.services.has_service("knx", "read"):
            return
        address = self._supply["state"]
        try:
            await hass.services.async_call(
                "knx", "read", {"address": address}, blocking=True
            )
        except HomeAssistantError as err:
            _LOGGER.warning("Could not read KNX relay state at %s: %s", address, err)

    async def async_will_remove_from_hass(self):
        self._active = False
        self._cancel_settle()
        if self._feedback:
            self._feedback.cancel()
        for task in list(self._tasks):
            task.cancel()
        await asyncio.gather(*self._tasks, return_exceptions=True)
        await super().async_will_remove_from_hass()

    @property
    def extra_state_attributes(self):
        return {
            "entity_id": self.cfg["lights"],
            "last_level": self._restore_level,
            "supply_on": self._relay,
        }

    def _spawn(self, coro):
        task = self.hass.async_create_background_task(
            coro, f"Smart Lights · {self.name}"
        )
        self._tasks.add(task)
        task.add_done_callback(self._finished)
        return task

    @callback
    def _finished(self, task):
        self._tasks.discard(task)
        if not task.cancelled() and (error := task.exception()):
            _LOGGER.error("%s: %s", self.name, error, exc_info=error)

    def _sync(self):
        if supply := self._supply.get("entity"):
            state = self.hass.states.get(supply)
            self._relay = (
                state.state == "on" if state and state.state in ("on", "off") else None
            )
        readings = {}
        available = False
        any_on = False
        binary_only = True
        for entity in self.cfg["lights"]:
            state = self.hass.states.get(entity)
            modes = state.attributes.get("supported_color_modes") if state else None
            binary = bool(modes) and set(modes) == {"onoff"}
            binary_only &= binary
            if state is None or state.state not in ("on", "off"):
                continue
            available = True
            any_on |= state.state == "on"
            if binary:
                continue
            if state.state == "off":
                readings[entity] = 0
            elif value := state.attributes.get("brightness"):
                readings[entity] = max(1, round(value * 100 / 255))

        mode = ColorMode.ONOFF if binary_only else ColorMode.BRIGHTNESS
        self._attr_color_mode = mode
        self._attr_supported_color_modes = {mode}
        self._attr_available = (
            available or self._relay is not None or "switch" in self._supply
        )
        self._attr_is_on = any_on and self._relay is not False
        if not self.is_on:
            self._turning_off = False
        elif not self._lock.locked() and not self._dimmer:
            if binary_only:
                self._level = 100
            elif any(readings.values()):
                self._level = estimate(readings, self.cfg, self._level)
            # A service can return before the bulbs report OFF, one by one.
            if not self._turning_off and self._settle is None:
                self._restore_level = self._level
        self._attr_brightness = (
            None if binary_only else max(1, round(self._level * 2.55))
        )

    def _cancel_settle(self):
        if self._settle:
            self._settle.cancel()
            self._settle = None

    @callback
    def _remember_external_level(self):
        self._settle = None
        if (
            self._active
            and self.is_on
            and not self._turning_off
            and not self._lock.locked()
        ):
            self._restore_level = self._level
            self.async_write_ha_state()

    @callback
    def _state(self, event):
        entity = event.data["entity_id"]
        old = event.data.get("old_state")
        new = event.data.get("new_state")
        if entity in self._events:
            if old and old.state not in ("unavailable", "unknown"):
                self._last_event.setdefault(entity, old.state)
            if not new or new.state in ("unavailable", "unknown"):
                return
            previous = self._last_event.get(entity)
            self._last_event[entity] = new.state
            if (
                not old
                or new.attributes.get("restored")
                or new.state in (previous, old.state)
            ):
                return
            self._dispatch(
                from_event(
                    self.cfg["controls"], entity, new.attributes.get("event_type")
                )
            )
            return
        if entity == self._supply.get("entity"):
            if new and new.state == "off" and (not old or old.state != "off"):
                self._invalidate_power()
        elif new and old and new.state == "on" and old.state == "off":
            self._turning_off = False
        elif (
            new
            and old
            and new.state == "off"
            and old.state == "on"
            and not self._turning_off
            and not self._lock.locked()
        ):
            # A group switched off in another app reports each bulb separately.
            self._cancel_settle()
            self._settle = self.hass.loop.call_later(0.5, self._remember_external_level)
        self._sync()
        if not self.is_on:
            self._cancel_settle()
        self.async_write_ha_state()
        # A command updates the whole group after the last lamp has been sent.
        if not self._lock.locked():
            self._schedule_feedback()

    @callback
    def _telegram(self, telegram, data):
        if not self._active or str(data.get("direction", "")).lower() != "incoming":
            return
        ga = data.get("destination")
        kind = data.get("telegramtype")
        payload = data.get("payload")
        if not ga:
            return
        if kind == "GroupValueRead" and self.available:
            for key, address in self._knx.items():
                if ga == address:
                    self._spawn(self._publish(key, response=True))
        elif (
            kind in ("GroupValueWrite", "GroupValueResponse")
            and ga == self._supply.get("state")
            and payload in (0, 1)
        ):
            self._relay_changed(bool(payload))
        elif kind == "GroupValueWrite":
            self._dispatch(from_knx(self.cfg["controls"], ga, payload))

    def _status(self):
        return {
            "state": int(self.is_on),
            "brightness_state": self._level if self.is_on else 0,
        }

    def _schedule_feedback(self, *, final=False):
        if self._feedback:
            self._feedback.cancel()
            self._feedback = None
        if not self._active or not self._knx or not self.available:
            return
        if "state" in self._knx and (
            self._last["state"] != int(self.is_on) or self._publish_lock.locked()
        ):
            self._spawn(self._publish("state"))
        if "brightness_state" not in self._knx:
            return
        if self._continuous or final or not self.is_on:
            self._flush()
        elif self._dimmer is None:
            # App sliders have no release event. Wait for the last change.
            self._feedback = self.hass.loop.call_later(0.5, self._flush)

    @callback
    def _flush(self):
        self._feedback = None
        if self._active:
            self._spawn(self._publish("brightness_state"))

    async def _publish(self, key, response=False):
        # A read must get an answer even if the same value was already broadcast.
        async with self._publish_lock:
            if not self._active or not self.available:
                return
            if not self.hass.services.has_service("knx", "send"):
                return
            value = self._status()[key]
            if not response:
                if self._last[key] == value:
                    return
                if (
                    key == "brightness_state"
                    and self._dimmer
                    and not self._continuous
                    and value
                ):
                    return
            payload = value if key == "state" else [round(value * 255 / 100)]
            await self._send(self._knx[key], payload, response)
            if not response:
                self._last[key] = value

    async def _send(self, ga, payload, response=False):
        await self.hass.services.async_call(
            "knx",
            "send",
            {"address": ga, "payload": payload, "response": response},
            blocking=True,
        )

    def _stop(self):
        # The running step finishes for all bulbs before it publishes the level.
        self._dimmer = None

    def _dispatch(self, action):
        if not action or not self._active:
            return
        if action in ("up", "down") and self._dimmer and self._direction == action:
            return
        self._stop()
        if action in ("up", "down"):
            self._direction = action
            # HA can start a task immediately, before its handle is returned.
            self._dimmer = object()
            self._schedule_feedback()
            self._spawn(self._ramp(action, self._dimmer))
        elif action != "stop":
            self._spawn(self._command(action, revision=self._off_revision))

    async def _ramp(self, direction, run):
        start = self._level if self.is_on else 0
        sign = 1 if direction == "up" else -1
        duration = self._settings.get("travel_seconds", 4)
        began = monotonic()
        missed = set()
        try:
            while self._active and self._dimmer is run:
                delta = max(1, round((monotonic() - began + 0.10) * 100 / duration))
                level = max(1, min(100, start + sign * delta))
                failed = await self._command("on", level, run=run)
                if failed:
                    missed.update(failed)
                if self._dimmer is not run or level == (100 if sign > 0 else 1):
                    break
                await asyncio.sleep(0.15)
        finally:
            if missed:
                _LOGGER.warning(
                    "Some dimming steps failed for %s", ", ".join(sorted(missed))
                )
            if self._dimmer is run:
                self._stop()
            # Another direction may already have taken over this same fixture.
            if self._dimmer is None and not self._lock.locked():
                self._schedule_feedback(final=True)

    @property
    def relay_state(self):
        return self._relay

    def _invalidate_power(self):
        self._off_revision += 1
        self._stop()

    def _relay_changed(self, target):
        if not target:
            self._invalidate_power()
        self._relay = target
        if self.notify_relay:
            self.notify_relay()
        self._sync()
        self.async_write_ha_state()
        self._schedule_feedback()

    async def set_relay(self, target):
        if target:
            self._stop()
        else:
            self._invalidate_power()
        revision = self._off_revision
        async with self._lock:
            if not self._active:
                raise HomeAssistantError(
                    translation_domain="smart_lights", translation_key="disabled"
                )
            if target and revision != self._off_revision:
                return
            await self._set_power(target)

    async def _set_power(self, target):
        if entity := self._supply.get("entity"):
            await self.hass.services.async_call(
                entity.partition(".")[0],
                "turn_on" if target else "turn_off",
                {"entity_id": entity},
                blocking=True,
            )
        else:
            revision = self._off_revision
            await self._send(self._supply["switch"], int(target))
            if self._active and revision == self._off_revision:
                self._relay_changed(target)

    def _cancelled(self, run, revision):
        return (
            not self._active
            or revision != self._off_revision
            or (run is not None and run is not self._dimmer)
        )

    async def _ensure_power(self, run, revision):
        if not self._supply or self._relay is True:
            return
        await self._set_power(True)
        for _ in range(40):
            if self._cancelled(run, revision):
                return
            if all(
                (state := self.hass.states.get(x)) and state.state in ("on", "off")
                for x in self.cfg["lights"]
            ):
                return
            await asyncio.sleep(0.25)

    def _check_targets(self):
        registry = er.async_get(self.hass)
        checked = set()

        def check(target, path):
            if target in checked:
                return
            entry = registry.async_get(target)
            if (
                target == self.entity_id
                or target in path
                or (entry and entry.platform == "smart_lights")
            ):
                raise HomeAssistantError(
                    translation_domain="smart_lights",
                    translation_key="invalid_target",
                    translation_placeholders={"target": " → ".join([*path, target])},
                )
            # HA groups forward calls to their members and wait for them.
            state = self.hass.states.get(target)
            members = state.attributes.get("entity_id") if state else None
            if isinstance(members, (list, tuple, set, frozenset)):
                for member in members:
                    if isinstance(member, str):
                        check(member, [*path, target])
            checked.add(target)

        for bulb in self.cfg["lights"]:
            check(bulb, [])
        if source := self._supply.get("entity"):
            check(source, [])

    async def _send_bulbs(self, level, revision):
        failed = []
        applied = False
        for bulb, value in levels(level, self.cfg).items():
            if not self._active or revision != self._off_revision:
                break
            current = self.hass.states.get(bulb)
            if current is None or current.state not in ("on", "off"):
                failed.append(bulb)
                continue
            params = {"entity_id": bulb}
            modes = current.attributes.get("supported_color_modes") or ()
            if value and any(mode != "onoff" for mode in modes):
                params["brightness_pct"] = value
            try:
                await self.hass.services.async_call(
                    "light", "turn_on" if value else "turn_off", params, blocking=True
                )
            except (HomeAssistantError, OSError, RuntimeError) as err:
                _LOGGER.debug("Command failed for %s: %s", bulb, err)
                failed.append(bulb)
            else:
                applied |= bool(value)
        return applied, failed

    async def _command(self, action, level=None, *, run=None, revision=None):
        if revision is None:
            revision = self._off_revision
        async with self._lock:
            if self._cancelled(run, revision):
                return
            self._check_targets()
            if action == "toggle":
                action = "off" if self.is_on else "on"
            if action == "off" and self._relay is False:
                return
            self._cancel_settle()
            self._turning_off = action == "off"
            try:
                if action == "on":
                    await self._ensure_power(run, revision)
                    if self._cancelled(run, revision):
                        return
                    if level is None:
                        level = (
                            self._restore_level
                            if self._settings.get("restore", True)
                            else 100
                        )
                # A release before this point cancels the queued step. Once
                # started, finish it for the group unless power was cut.
                applied, failed = await self._send_bulbs(level or 0, revision)
                if not self._active or revision != self._off_revision:
                    return
                if applied:
                    self._level = self._restore_level = level
                if failed:
                    self._turning_off = False
                if action == "off" and self._supply and not self._supply["keep_on"]:
                    await self._set_power(False)
                if failed and run is not None and len(failed) < len(self.cfg["lights"]):
                    # Keep dimming the remaining bulbs. Report once on release.
                    return failed
                if failed:
                    raise HomeAssistantError(
                        translation_domain="smart_lights",
                        translation_key="bulbs_failed",
                        translation_placeholders={"targets": ", ".join(failed)},
                    )
            finally:
                if self._active:
                    self._sync()
                    self.async_write_ha_state()
                    self._schedule_feedback()

    async def async_turn_on(self, **kwargs):
        self._stop()
        value = kwargs.get("brightness")
        if value == 0:
            await self._command("off")
        else:
            await self._command(
                "on", max(1, round(value * 100 / 255)) if value else None
            )

    async def async_turn_off(self, **kwargs):
        self._stop()
        await self._command("off")
