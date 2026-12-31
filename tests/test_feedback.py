"""Exercise the actual fixture without booting Home Assistant or using the bus."""

import asyncio
import sys
import types
import unittest
from pathlib import Path
from unittest.mock import AsyncMock, Mock, patch

ROOT = Path(__file__).resolve().parents[1]
package = types.ModuleType("sl_test")
package.__path__ = [str(ROOT / "custom_components/smart_lights")]


class ServiceError(RuntimeError):
    def __init__(
        self, *, translation_domain, translation_key, translation_placeholders=None
    ):
        self.translation_key = translation_key
        self.translation_placeholders = translation_placeholders
        super().__init__(translation_key)


class Light:
    name = "Test"
    is_on = property(lambda self: self._attr_is_on)
    available = True

    async def async_added_to_hass(self):
        pass

    async def async_will_remove_from_hass(self):
        pass


# Only the imported HA types are needed for testing the fixture's scheduler.
with patch.dict(
    sys.modules,
    {
        "sl_test": package,
        "homeassistant": types.ModuleType("homeassistant"),
        "homeassistant.components.light": types.SimpleNamespace(
            LightEntity=Light,
            ColorMode=types.SimpleNamespace(BRIGHTNESS="brightness", ONOFF="onoff"),
        ),
        "homeassistant.components.switch": types.SimpleNamespace(SwitchEntity=object),
        "homeassistant.core": types.SimpleNamespace(callback=lambda fn: fn),
        "homeassistant.exceptions": types.SimpleNamespace(
            HomeAssistantError=ServiceError
        ),
        "homeassistant.helpers": types.SimpleNamespace(entity_registry=None),
        "homeassistant.helpers.dispatcher": types.SimpleNamespace(
            async_dispatcher_connect=None
        ),
        "homeassistant.helpers.event": types.SimpleNamespace(
            async_track_state_change_event=None
        ),
        "homeassistant.helpers.restore_state": types.SimpleNamespace(
            RestoreEntity=object
        ),
        "homeassistant.helpers.start": types.SimpleNamespace(async_at_started=None),
    },
):
    from sl_test.config import parse, validate_group
    from sl_test.light import Fixture
    from sl_test.switch import PowerRelay


def fixture(mode="", address="4/4/11"):
    setting = f"  brightness_feedback: {mode}" if mode else ""
    return parse(f"""name: Test
lights: [light.test]
controls: [{{name: Dim, address: 4/0/11, action: on_off, dim: 4/2/11}}]
knx:
  state: 4/1/11
  brightness_state: {address}
{setting}
""")


class FixtureIdentity(unittest.TestCase):
    def test_rename_keeps_light_and_knx_relay_ids(self):
        cfg = parse((ROOT / "examples/pendant.yaml").read_text())
        cfg["enabled"] = True
        for name in ("Gallery", "New gallery"):
            cfg["name"] = name
            light = Fixture("pendant", cfg)
            relay = PowerRelay("pendant", light)
            self.assertEqual(light._attr_unique_id, "pendant")
            self.assertEqual(relay._attr_unique_id, "pendant_power")


class Feedback(unittest.IsolatedAsyncioTestCase):
    def setUp(self):
        self.sent = []

    def make_light(self, mode=""):
        light = Fixture("test", fixture(mode))
        light.hass = Mock()
        light.hass.async_create_background_task = lambda task, title: (
            asyncio.create_task(task)
        )
        light._send = AsyncMock(side_effect=lambda *args: self.sent.append(args))
        light._active = True
        light._attr_is_on = True
        light._level = 40
        light._last = light._status()
        return light

    async def drain(self, light):
        if light._tasks:
            await asyncio.gather(*list(light._tasks))

    def test_yaml_mode_is_not_a_group_address(self):
        a, b = fixture("always"), fixture("always", "4/4/12")
        b.update(lights=["light.two"], controls=[])
        del b["knx"]["state"]
        validate_group({"one": a, "two": b})
        for bad in ["once", "true", "1", "[always]", "null"]:
            with self.assertRaises(ValueError):
                fixture(bad)
        with self.assertRaises(ValueError):
            parse(
                "name: A\nlights: [light.a]\ncontrols: []\nknx: {brightness_feedback: always}"
            )

    async def test_release_and_end_stop(self):
        for mode, expected in [
            ("", [100]),
            ("final", [100]),
            ("always", [60, 80, 100]),
        ]:
            self.sent.clear()
            light = self.make_light(mode)

            async def command(action, value, *, run, light=light):
                light._level = value
                light._schedule_feedback()
                await self.drain(light)

            light._command = command
            run = light._dimmer = object()
            with patch.dict(
                Fixture._ramp.__globals__,
                {"monotonic": Mock(side_effect=[0, 0.7, 1.5, 2.3])},
            ):
                await light._ramp("up", run)
            await self.drain(light)
            self.assertEqual(
                self.sent, [("4/4/11", [round(x * 255 / 100)], False) for x in expected]
            )

    async def test_release_during_step_waits_for_completed_level(self):
        light = self.make_light()

        async def command(action, level, *, run):
            light._dispatch("stop")
            light._level = 68
            light._schedule_feedback()

        light._command = command
        run = light._dimmer = object()
        await light._ramp("up", run)
        await self.drain(light)
        self.assertEqual(self.sent, [("4/4/11", [173], False)])
        self.assertIsNone(light._feedback)

    async def test_state_and_reads_do_not_interrupt_final_level(self):
        light = self.make_light()
        light._dimmer = object()
        light._last["state"] = 0
        light._level = 60
        light._schedule_feedback()
        await self.drain(light)
        for address in ["4/4/11", "4/1/11", "9/1/2"]:
            light._telegram(
                None,
                {
                    "direction": "Incoming",
                    "telegramtype": "GroupValueRead",
                    "destination": address,
                },
            )
            await self.drain(light)
        light._stop()
        light._schedule_feedback(final=True)
        await self.drain(light)
        self.assertEqual(
            self.sent,
            [
                ("4/1/11", 1, False),
                ("4/4/11", [153], True),
                ("4/1/11", 1, True),
                ("4/4/11", [153], False),
            ],
        )

    async def test_app_settles_and_off_cancels_stale_brightness(self):
        light = self.make_light()
        light.hass.loop = asyncio.get_running_loop()
        for level in [50, 70, 80]:
            light._level = level
            light._schedule_feedback()
            await asyncio.sleep(0.02)
        self.assertEqual(self.sent, [])
        await asyncio.sleep(0.55)
        self.assertEqual(self.sent, [("4/4/11", [204], False)])
        light._level = 90
        light._schedule_feedback()
        pending = light._feedback
        light._attr_is_on = False
        light._schedule_feedback()
        await self.drain(light)
        self.assertTrue(pending.cancelled())
        self.assertEqual(self.sent[1:], [("4/1/11", 0, False), ("4/4/11", [0], False)])

    async def test_inversion_and_duplicates(self):
        light = self.make_light()
        run = light._dimmer = object()

        async def reverse(action, level, *, run):
            light._level = 70
            light._dimmer = object()

        light._command = reverse
        await light._ramp("up", run)
        await self.drain(light)
        self.assertFalse(self.sent)
        light._stop()
        light._level = 20
        light._schedule_feedback(final=True)
        light._schedule_feedback(final=True)
        await self.drain(light)
        self.assertEqual(self.sent, [("4/4/11", [51], False)])

    async def test_brightness_only_never_takes_over_binary_feedback(self):
        light = self.make_light("always")
        del light._knx["state"]
        light._attr_is_on = False
        light._schedule_feedback()
        await self.drain(light)
        light._telegram(
            None,
            {
                "direction": "Incoming",
                "telegramtype": "GroupValueRead",
                "destination": "4/1/11",
            },
        )
        await self.drain(light)
        self.assertEqual(self.sent, [("4/4/11", [0], False)])

    async def test_unload_cancels_pending_feedback(self):
        light = self.make_light()
        light.hass.loop = asyncio.get_running_loop()
        light._level = 70
        light._schedule_feedback()
        pending = light._feedback
        await light.async_will_remove_from_hass()
        self.assertTrue(pending.cancelled())
        self.assertFalse(self.sent)
