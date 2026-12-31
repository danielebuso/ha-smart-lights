"""Commands, delayed device updates and concurrent YAML edits."""

import asyncio
import os
from pathlib import Path
import tempfile
from types import SimpleNamespace as Record
import unittest
from unittest.mock import AsyncMock, Mock, patch

from test_feedback import Fixture, ServiceError, parse, validate_group
from test_logic import Files

SOLO = "lights: [light.a]\ncontrols: []\n"
PAIR = "lights: [light.a,light.b]\ncontrols: []\n"
RELAY = "power: [{switch: 4/5/11, state: 4/6/11, keep_on: true}]\n"
PLUG = "power: [{entity: switch.plug, keep_on: false}]\n"


def state(value="off", **attributes):
    return Record(
        state=value, attributes={"supported_color_modes": ["brightness"], **attributes}
    )


class Runtime(unittest.IsolatedAsyncioTestCase):
    def make_light(self, config, states, hook=None):
        f = Fixture("desk", parse("name: Desk\nenabled: true\n" + config))
        validate_group({"desk": f.cfg})
        f._active = True
        f.entity_id = "light.desk"
        f.async_write_ha_state = lambda: None
        registry = Record(async_get=lambda hass: Record(async_get=lambda entity: None))
        self.enterContext(patch.dict(Fixture._command.__globals__, {"er": registry}))
        self.calls = []

        async def service(domain, action, data, blocking):
            self.calls.append((domain, action, data))
            if hook:
                await hook(domain, action, data)

        f.hass = Record(
            states=Record(get=states.get),
            services=Record(async_call=service, has_service=lambda *args: True),
            loop=asyncio.get_running_loop(),
            async_create_background_task=lambda coroutine, title: asyncio.create_task(
                coroutine
            ),
        )
        f._sync()
        f._last = f._status()
        return f

    async def drain(self, f):
        async with asyncio.timeout(1):
            while f._tasks:
                await asyncio.gather(*list(f._tasks))
                await asyncio.sleep(0)

    async def add_fixture(self, f):
        f.async_get_last_state = AsyncMock(return_value=None)
        f.async_on_remove = Mock()
        start = Mock()
        with patch.dict(
            Fixture.async_added_to_hass.__globals__,
            async_track_state_change_event=Mock(),
            async_dispatcher_connect=Mock(),
            async_at_started=start,
        ):
            await f.async_added_to_hass()
        return start

    async def test_relay_read_waits_for_start_and_uses_the_status_address(self):
        f = self.make_light(SOLO + RELAY, {"light.a": state("on", brightness=128)})
        start = await self.add_fixture(f)
        self.assertEqual(self.calls, [])
        start.assert_called_once()
        f.async_on_remove.assert_any_call(start.return_value)
        await start.call_args.args[1](f.hass)
        self.assertEqual(self.calls, [("knx", "read", {"address": "4/6/11"})])
        self.assertIsNone(f.relay_state)

        f.notify_relay = Mock()
        f._telegram(
            None,
            {
                "direction": "Incoming",
                "telegramtype": "GroupValueResponse",
                "destination": "4/6/11",
                "payload": 0,
            },
        )
        self.assertIs(f.relay_state, False)
        self.assertFalse(f.is_on)
        f.notify_relay.assert_called_once_with()
        self.assertEqual(len(self.calls), 1)

    async def test_skip_relay_read_when_unneeded(self):
        for supply in ("", PLUG, RELAY.replace("state: 4/6/11, ", "")):
            with self.subTest(supply=supply):
                f = self.make_light(SOLO + supply, {})
                start = await self.add_fixture(f)
                start.assert_not_called()
                self.assertEqual(self.calls, [])
        f = self.make_light(SOLO + RELAY, {})
        f._relay_changed(False)
        await f._read_relay_state(f.hass)
        self.assertEqual(self.calls, [])

    async def test_relay_read_unavailable_or_removed(self):
        f = self.make_light(SOLO + RELAY, {})
        f.hass.services.has_service = lambda *args: False
        await f._read_relay_state(f.hass)
        self.assertEqual(self.calls, [])
        f.hass.services.has_service = lambda *args: True
        f.hass.services.async_call = AsyncMock(
            side_effect=ServiceError(
                translation_domain="knx", translation_key="offline"
            )
        )
        with self.assertLogs("sl_test.light", level="WARNING"):
            await f._read_relay_state(f.hass)
        self.assertIsNone(f.relay_state)
        await f.async_will_remove_from_hass()
        await f._read_relay_state(f.hass)
        f.hass.services.async_call.assert_awaited_once()

    async def test_02_reconnect_is_not_a_new_press(self):
        config = """lights: [light.a]
controls: [{name: Button, entity: event.remote, event: press, action: toggle}]
"""
        states = {"light.a": state()}
        f = self.make_light(config, states)

        def event(old, new):
            f._state(
                Record(
                    data={
                        "entity_id": "event.remote",
                        "old_state": old,
                        "new_state": new,
                    }
                )
            )

        press = state("2026-10-11T11:00:00.000+00:00", event_type="press")
        event(state("2026-10-10T11:00:00.000+00:00", event_type="press"), press)
        await self.drain(f)
        self.assertEqual(self.calls[0][1], "turn_on")
        states["light.a"] = state("on")
        f._sync()
        event(press, state("unavailable"))
        event(state("unavailable"), press)
        await self.drain(f)
        self.assertEqual([call[1] for call in self.calls], ["turn_on"])

    async def test_03_stopped_step_cannot_restore_relay(self):
        entered, release = asyncio.Event(), asyncio.Event()

        async def hold(domain, action, data):
            if domain == "knx" and data["payload"] == 0:
                entered.set()
                await release.wait()

        f = self.make_light(
            SOLO + RELAY, {"light.a": state("on", brightness=128)}, hold
        )
        f._relay = True
        pending = asyncio.create_task(f.set_relay(False))
        await asyncio.wait_for(entered.wait(), 1)
        f._dispatch("up")
        await asyncio.sleep(0)
        f._dispatch("stop")
        release.set()
        await pending
        await self.drain(f)
        self.assertEqual(
            [d["payload"] for domain, _, d in self.calls if domain == "knx"], [0]
        )

    async def test_03_external_off_during_startup(self):
        states = {"light.a": state("unavailable")}
        f = self.make_light(SOLO + RELAY, states)
        pending = asyncio.create_task(f.async_turn_on())
        await asyncio.sleep(0)
        self.assertEqual(self.calls[0][2]["payload"], 1)
        f._telegram(
            None,
            {
                "direction": "Incoming",
                "destination": "4/6/11",
                "payload": 0,
                "telegramtype": "GroupValueWrite",
            },
        )
        states["light.a"] = state()
        await asyncio.wait_for(pending, 1)
        self.assertFalse(any(domain == "light" for domain, _, _ in self.calls))

    async def test_06_delayed_bulb_reports(self):
        states = {
            "light.a": state("on", brightness=199),
            "light.b": state("on", brightness=148),
        }
        f = self.make_light(PAIR + "brightness: {offsets: {light.b: -20}}", states)
        self.assertEqual(f._level, 65)
        await f.async_turn_off()
        for bulb in states:
            states[bulb] = state()
            f._state(Record(data={"entity_id": bulb}))
        await f.async_turn_on()
        self.assertEqual(
            [d["brightness_pct"] for _, op, d in self.calls if op == "turn_on"],
            [78, 58],
        )

    async def test_07_failure_of_first_bulb(self):
        async def fail_first(domain, action, data):
            if data["entity_id"] == "light.a":
                raise RuntimeError("No connection")

        states = {name: state("on") for name in ("light.a", "light.b", "switch.plug")}
        f = self.make_light(PAIR + PLUG, states, fail_first)
        with (
            self.assertLogs("sl_test.light", level="DEBUG"),
            self.assertRaises(ServiceError) as error,
        ):
            await f.async_turn_off()
        self.assertEqual(
            error.exception.translation_placeholders, {"targets": "light.a"}
        )
        self.assertEqual(
            [d["entity_id"] for _, _, d in self.calls],
            ["light.a", "light.b", "switch.plug"],
        )

    async def test_07_failed_command_does_not_change_last_level(self):
        f = self.make_light(
            SOLO + PLUG, {"light.a": state("unavailable"), "switch.plug": state("on")}
        )
        level = f._level
        with self.assertRaises(ServiceError):
            await f.async_turn_on(brightness=51)
        self.assertEqual(self.calls, [])
        self.assertEqual(f._level, level)

    async def test_09_binary_bulb_is_not_a_brightness_sensor(self):
        states = {"light.a": state(), "light.b": state(supported_color_modes=["onoff"])}
        f = self.make_light(PAIR, states)
        await f.async_turn_on(brightness=51)
        states["light.a"] = state("on", brightness=51)
        states["light.b"] = state("on", supported_color_modes=["onoff"])
        f._sync()
        self.assertEqual(f._level, 20)

    async def test_10_group_containing_fixture_is_rejected(self):
        async def forward(domain, action, data):
            await f.async_turn_on()

        f = self.make_light(SOLO, {"light.a": state(entity_id=["light.desk"])}, forward)
        with self.assertRaisesRegex(ServiceError, "invalid_target"):
            await asyncio.wait_for(f.async_turn_on(), 0.2)
        self.assertFalse(self.calls)

    async def test_real_press_after_reconnect(self):
        config = """lights: [light.a]
controls: [{name: Button, entity: event.remote, event: press, action: toggle}]
"""
        f = self.make_light(config, {"light.a": state()})
        first = state("2026-10-11T11:00:00.000+00:00", event_type="press")
        second = state("2026-10-11T11:00:01.000+00:00", event_type="press")
        for old, new in [
            (state("unknown"), first),
            (first, state("unavailable")),
            (state("unavailable"), second),
        ]:
            f._state(
                Record(
                    data={
                        "entity_id": "event.remote",
                        "old_state": old,
                        "new_state": new,
                    }
                )
            )
            await self.drain(f)
        self.assertEqual(len(self.calls), 2)

    async def test_dim_continues_when_one_bulb_is_offline(self):
        async def release_after_three_steps(domain, action, data):
            if len(self.calls) == 3:
                f._dispatch("stop")

        f = self.make_light(
            PAIR,
            {"light.a": state("unavailable"), "light.b": state()},
            release_after_three_steps,
        )
        with self.assertLogs("sl_test.light", level="WARNING") as logs:
            f._dispatch("up")
            await self.drain(f)
        self.assertEqual(len(logs.records), 1)
        self.assertIn("light.a", logs.output[0])
        self.assertEqual([d["entity_id"] for _, _, d in self.calls], ["light.b"] * 3)

    async def test_binary_only(self):
        f = self.make_light(
            SOLO, {"light.a": state("on", supported_color_modes=["onoff"])}
        )
        self.assertIsNone(f._attr_brightness)
        self.assertEqual(f._attr_supported_color_modes, {"onoff"})

    async def test_reverse_off_and_external_brightness(self):
        states = {
            "light.a": state("on", brightness=204),
            "light.b": state("on", brightness=204),
        }
        f = self.make_light(PAIR, states)
        await f.async_turn_off()
        for bulb in reversed(states):
            states[bulb] = state()
            f._state(Record(data={"entity_id": bulb}))
            self.assertEqual(f.extra_state_attributes["last_level"], 80)
        await f.async_turn_on()
        self.assertEqual(
            [d["brightness_pct"] for _, op, d in self.calls if op == "turn_on"],
            [80, 80],
        )
        states["light.a"] = state("on", brightness=102)
        states["light.b"] = state("on", brightness=102)
        f._sync()
        self.assertEqual(f.extra_state_attributes["last_level"], 40)

    async def test_group_switched_off_in_another_app(self):
        states = {name: state("on", brightness=204) for name in ("light.a", "light.b")}
        f = self.make_light(PAIR, states)
        for name, old in list(states.items()):
            states[name] = state()
            f._state(
                Record(
                    data={
                        "entity_id": name,
                        "old_state": old,
                        "new_state": states[name],
                    }
                )
            )
        self.assertIsNone(f._settle)
        self.assertEqual(f.extra_state_attributes["last_level"], 80)
        await f.async_turn_on()
        self.assertEqual([p["brightness_pct"] for _, _, p in self.calls], [80, 80])

    async def test_one_bulb_remains_on(self):
        states = {name: state("on", brightness=204) for name in ("light.a", "light.b")}
        f = self.make_light(PAIR, states)
        old = states["light.a"]
        states["light.a"] = state()
        f._state(
            Record(
                data={
                    "entity_id": "light.a",
                    "old_state": old,
                    "new_state": states["light.a"],
                }
            )
        )
        self.assertEqual(f.extra_state_attributes["last_level"], 80)
        await asyncio.sleep(0.55)
        self.assertEqual(f.extra_state_attributes["last_level"], 40)

    async def test_nested_group_power(self):
        states = {
            "light.a": state(),
            "switch.plug": state("on", entity_id=["light.group"]),
            "light.group": state(entity_id=["light.desk"]),
        }
        f = self.make_light(SOLO + PLUG, states)
        with self.assertRaisesRegex(ServiceError, "invalid_target") as error:
            await f.async_turn_off()
        self.assertIn("light.group", error.exception.translation_placeholders["target"])
        self.assertEqual(self.calls, [])


class Disk(unittest.TestCase):
    def test_update_between_last_check_and_move(self):
        with tempfile.TemporaryDirectory() as root:
            store = Files(root)
            path = Path(root) / "desk.yaml"
            path.write_text("name: Desk\n" + SOLO)
            revision = store.read()["desk"]["revision"]
            update = "name: Updated\n" + SOLO
            replace = os.replace

            def concurrent_update(target, staged):
                target.write_text(update)
                replace(target, staged)

            with (
                patch.object(os, "replace", side_effect=concurrent_update),
                self.assertRaises(ValueError),
            ):
                store.change("desk", revision, None, ())
            self.assertEqual(path.read_text(), update)
            self.assertEqual(list(Path(root).iterdir()), [path])

    def test_11_delete_does_not_lose_external_edit(self):
        with tempfile.TemporaryDirectory() as root:
            store = Files(root)
            path = Path(root) / "desk.yaml"
            path.write_text("name: Desk\n" + SOLO)
            revision = store.read()["desk"]["revision"]
            update = "name: Changed\n" + SOLO

            def edited_while_validating(docs, virtual):
                path.write_text(update)
                return Files.validate(docs, virtual)

            with patch.object(store, "validate", side_effect=edited_while_validating):
                try:
                    store.change("desk", revision, None, ())
                except ValueError:
                    pass
            self.assertTrue(path.exists())
            self.assertEqual(path.read_text(), update)


if __name__ == "__main__":
    unittest.main(verbosity=2)
