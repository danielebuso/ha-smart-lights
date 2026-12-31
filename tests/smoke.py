"""Boot HA inside an ephemeral Docker container with --network none."""

import asyncio
import json
import secrets
import shutil
import sys
import tempfile
from pathlib import Path
from zipfile import ZipFile

import aiohttp

ROOT = Path(__file__).resolve().parents[1]
URL = "http://127.0.0.1:8123"
CFG = """# test
name: Lab Fixture
enabled: true
lights: [light.lab_bulb]
controls:
  - {name: Switch, address: 4/0/11, action: on_off, dim: 4/2/11}
  - {name: Button, entity: event.test, event: single, action: toggle}
knx: {state: 4/1/11, brightness_state: 4/4/11}
power:
  - {entity: switch.lab_power, keep_on: true}
"""


async def check(client, path):
    for _ in range(160):
        try:
            async with client.get(URL + "/api/onboarding") as res:
                if res.status == 200:
                    break
        except aiohttp.ClientError:
            pass
        await asyncio.sleep(0.5)
    else:
        raise TimeoutError("HA boot")

    async def req(url, data=None):
        async with client.request(
            "GET" if data is None else "POST", URL + url, json=data
        ) as res:
            if res.status >= 400:
                raise RuntimeError(url, res.status, (await res.text())[:300])
            return await res.json()

    user = await req(
        "/api/onboarding/users",
        {
            "client_id": URL + "/",
            "username": "lab",
            "name": "Lab",
            "language": "en",
            "password": secrets.token_urlsafe(27),
        },
    )
    auth = await client.post(
        URL + "/auth/token",
        data={
            "code": user["auth_code"],
            "client_id": URL + "/",
            "grant_type": "authorization_code",
        },
    )
    token = (await auth.json())["access_token"]
    client.headers["Authorization"] = "Bearer " + token
    config = "/api/config/config_entries"
    start = await req(config + "/flow", {"handler": "smart_lights"})
    assert start["type"] == "form", start
    result = await req(config + "/flow/" + start["flow_id"], {})
    assert result["type"] == "create_entry", result
    for _ in range(40):
        items = await req(config + "/entry?domain=smart_lights")
        if items and items[0]["state"] == "loaded":
            break
        await asyncio.sleep(0.2)
    assert items[0]["state"] == "loaded", items
    print("config flow + startup OK", flush=True)
    async with client.ws_connect(URL + "/api/websocket") as ws:
        await ws.receive_json()
        await ws.send_json({"type": "auth", "access_token": token})
        assert (await ws.receive_json())["type"] == "auth_ok"
        num = 0

        async def rpc(expect=True, **args):
            nonlocal num
            num += 1
            await ws.send_json({"id": num, "type": "smart_lights/config", **args})
            response = await ws.receive_json(timeout=10)
            assert response["success"] == expect, response
            return response.get("result")

        panel = (await rpc(type="get_panels"))["smart-lights"]
        assert panel["require_admin"]
        async with client.get(URL + "/smart_lights/panel.js") as js:
            assert js.status == 200 and "smart-lights-panel" in await js.text()
        assert not (await rpc())["files"]

        async def save(text, rev="", ok=True):
            result = await rpc(ok, op="save", slug="fixture", revision=rev, text=text)
            if ok:
                return result["files"]["fixture"]["revision"]

        rev = await save(CFG)

        async def wait(entity, value):
            for _ in range(45):
                async with client.get(URL + "/api/states/" + entity) as res:
                    result = await res.json()
                    if result.get("state") == value:
                        return result
                await asyncio.sleep(0.1)
            raise AssertionError((entity, value, result))

        async def service(name, **args):
            return await req("/api/services/" + name, args)

        await wait("light.lab_fixture", "off")
        await save(CFG, "conflict", False)
        await save(CFG.replace("4/0/11", "4/1/11"), rev, False)
        assert not (await rpc())["error"]
        print("WS + atomic write + stale revision + validation OK", flush=True)

        async def telegram(val, ga="4/0/11", **kwargs):
            await service("smart_test/inject", destination=ga, payload=val, **kwargs)

        await telegram(1)
        await wait("light.lab_bulb", "on")
        await wait("sensor.knx_4_1_11", "1")
        await telegram(0, direction="Outgoing")
        await telegram(0, telegramtype="GroupValueResponse")
        await asyncio.sleep(0.25)
        await wait("light.lab_fixture", "on")
        await telegram(1, "4/2/11")
        await asyncio.sleep(0.55)
        await telegram(0, "4/2/11")
        brightness = (await wait("light.lab_bulb", "on"))["attributes"]["brightness"]
        assert 0 < brightness < 250, brightness
        await telegram(0)
        await wait("light.lab_fixture", "off")
        await wait("switch.lab_power", "on")
        print("Incoming KNX, feedback, hold/stop, power OK", flush=True)

        async def event(value):
            await req(
                "/api/states/event.test",
                {"state": value, "attributes": {"event_type": "single"}},
            )

        await event("unknown")
        await event("2026-03-01T10:00:00+00:00")
        await wait("light.lab_bulb", "on")
        await event("unavailable")
        await event("2026-03-01T10:00:00+00:00")
        await asyncio.sleep(0.25)
        await wait("light.lab_bulb", "on")
        await service("light/turn_off", entity_id="light.lab_fixture")
        await wait("light.lab_bulb", "off")
        file = path / "smart_lights/fixture.yaml"
        file.write_text("invalid: [")
        assert (await rpc())["error"]
        await telegram(1)
        await wait("light.lab_bulb", "on")
        file.write_text(CFG.replace("keep_on: true", "keep_on: false"))
        fresh = await rpc()
        assert not fresh["error"], fresh
        await wait("light.lab_fixture", "on")
        await telegram(0)
        await wait("switch.lab_power", "off")
        await telegram(1)
        await wait("switch.lab_power", "on")
        await wait("light.lab_bulb", "on")
        rev = await save(
            CFG.replace("entity: switch.lab_power", "switch: 6/0/8, state: 6/1/8"),
            fresh["files"]["fixture"]["revision"],
        )
        relay = "switch.power_supply_lab_fixture"
        await wait("sensor.knx_relay_reads", "1")
        await wait(relay, "on")
        async with client.get(URL + "/api/states/sensor.knx_6_0_8") as res:
            assert res.status == 404, "Reading the relay must not switch it"
        await wait("light.lab_fixture", "on")
        await telegram(0, "6/1/8")
        await wait("light.lab_fixture", "off")
        await telegram(1)
        await wait("sensor.knx_6_0_8", "1")
        await wait(relay, "on")
        await service("switch/turn_off", entity_id=relay)
        await wait("sensor.knx_6_0_8", "0")
        await wait("light.lab_fixture", "off")
        await service("switch/turn_on", entity_id=relay)
        await wait("sensor.knx_6_0_8", "1")
        await wait(relay, "on")
        print(
            "Event, HA service, reload, invalid external YAML, KNX relay OK", flush=True
        )
        rev = await save(CFG, rev)
        await wait("light.lab_fixture", "on")
        assert relay not in (await rpc())["virtual"]
        await save(
            CFG.replace("entity: switch.lab_power", "switch: 6/0/8, state: 6/1/8"), rev
        )
        await wait("sensor.knx_relay_reads", "2")
        await wait("light.lab_fixture", "on")
        await wait(relay, "on")
        await req(config + "/entry/" + items[0]["entry_id"] + "/reload", {})
        await wait("sensor.knx_relay_reads", "3")
        await wait(relay, "on")
        await wait("light.lab_fixture", "on")
        file.write_text(CFG.replace("enabled: true", "enabled: false"))
        await asyncio.sleep(10.6)
        async with client.get(URL + "/api/states/light.lab_fixture") as res:
            assert res.status == 404 or (await res.json())["state"] == "unavailable"
        disabled = await rpc()
        assert (
            "light.lab_fixture" in disabled["virtual"] and relay in disabled["virtual"]
        )
        rev = disabled["files"]["fixture"]["revision"]
        await telegram(0)
        await asyncio.sleep(0.2)
        await wait("light.lab_bulb", "on")
        print("Entry reload, automatic file reload and disable OK", flush=True)
        await rpc(op="delete", slug="fixture", revision=rev)
        assert not file.exists()
        removed = await rpc()
        assert not removed["files"]
        assert "light.lab_fixture" not in removed["virtual"], removed
        assert relay not in removed["virtual"], removed
        print("Removal OK", flush=True)


async def main():
    assert Path("/.dockerenv").exists()
    with tempfile.TemporaryDirectory() as directory:
        path = Path(directory)
        if len(sys.argv) > 1:
            with ZipFile(sys.argv[1]) as archive:
                for name in archive.namelist():
                    assert (
                        name.startswith("custom_components/smart_lights/")
                        and ".." not in name
                    )
                archive.extractall(path)
        else:
            shutil.copytree(ROOT / "custom_components", path / "custom_components")
        shutil.copy(ROOT / "tests/lab.yaml", path / "configuration.yaml")
        fake = path / "custom_components/smart_test"
        fake.mkdir()
        (fake / "manifest.json").write_text(
            json.dumps(
                {
                    "domain": "smart_test",
                    "name": "Lab",
                    "version": "1.0.0",
                    "requirements": [],
                    "codeowners": [],
                }
            )
        )
        shutil.copy(ROOT / "tests/lab.py", fake / "__init__.py")
        # CI mounts the same coverage.py used by the unit tests, read-only.
        measure = []
        if "--coverage" in sys.argv[2:]:
            measure = [
                "-m",
                "coverage",
                "run",
                "--branch",
                "--parallel-mode",
                f"--source={path / 'custom_components/smart_lights'}",
                "--data-file=/metrics/.coverage",
            ]
        proc = await asyncio.create_subprocess_exec(
            sys.executable,
            *measure,
            "-m",
            "homeassistant",
            "--config",
            directory,
            "--skip-pip",
            "--log-no-color",
            cwd=directory,
        )
        try:
            async with aiohttp.ClientSession() as client:
                await check(client, path)
        finally:
            if proc.returncode is None:
                proc.terminate()
            status = await proc.wait()
        if status != 0:
            raise RuntimeError(f"Home Assistant exited with status {status}")


asyncio.run(main())
