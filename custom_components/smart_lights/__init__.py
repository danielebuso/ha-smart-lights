"""Smart Lights. Panel registration and config entry lifecycle."""

import asyncio
import logging
from datetime import timedelta
from pathlib import Path

import probatio as vol
from homeassistant.components import frontend, panel_custom
from homeassistant.components import websocket_api as ws
from homeassistant.components.http import StaticPathConfig
from homeassistant.const import Platform
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.event import async_track_time_interval
from homeassistant.helpers.translation import async_get_exception_message
from homeassistant.loader import async_get_integration

from .config import ConfigError
from .files import Files
from .registry import remove_owned

DOMAIN = "smart_lights"
PLATFORMS = [Platform.LIGHT, Platform.SWITCH]
PANEL = "smart-lights"
URL = "/smart_lights/panel.js"
CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)
_LOGGER = logging.getLogger(__name__)


def error_details(error):
    """Give older clients an English message and the panel a translatable error."""
    if not isinstance(error, ConfigError):
        _LOGGER.debug("Smart Lights configuration error: %s", error)
        error = ConfigError(
            "invalid_request" if isinstance(error, KeyError) else "file_error"
        )
    message = async_get_exception_message(DOMAIN, error.key, error.values)
    placeholders = dict(error.values)
    if error.filename:
        placeholders["filename"] = error.filename
        message = f"{error.filename} · {message}"
    return {
        "message": message,
        "translation_domain": DOMAIN,
        "translation_key": error.key,
        "translation_placeholders": placeholders,
    }


class Manager:
    def __init__(self, hass, entry_id):
        self.hass = hass
        self.entry_id = entry_id
        self.files = Files(hass.config.path(DOMAIN))
        self.lock = asyncio.Lock()
        self.docs = None
        self.applied = None
        self.error = None
        self.entities = {}
        self.add = None
        self.add_switches = None
        self.relays = {}
        self.closed = False

    def virtual_ids(self):
        registry = er.async_get(self.hass)
        return {
            entry.entity_id
            for entry in registry.entities.values()
            if entry.platform == DOMAIN
        }

    async def apply(self, docs, configs):
        from .light import Fixture
        from .switch import PowerRelay

        active = {key: cfg for key, cfg in configs.items() if cfg["enabled"]}
        for key, entity in list(self.entities.items()):
            if active.get(key) == entity.cfg:
                continue
            for item in (self.relays.pop(key, None), entity):
                if item and item.hass and item.entity_id and item.registry_entry:
                    await item.async_remove()
            del self.entities[key]
        for key, config in active.items():
            if key not in self.entities:
                fixture = Fixture(key, config)
                self.entities[key] = fixture
                self.add([fixture])
                if any("switch" in source for source in config["power"]):
                    relay = self.relays[key] = PowerRelay(key, fixture)
                    self.add_switches([relay])
        # A valid, enabled conversion to an HA plug retires the KNX switch.
        # Missing files on a directory refresh may be a temporary Git checkout.
        for key in active:
            if key not in self.relays:
                remove_owned(er.async_get(self.hass), self.entry_id, key)
        self.docs = docs
        self.applied = docs
        self.error = None

    async def refresh(self, now=None):
        async with self.lock:
            if self.closed:
                return
            try:
                docs = await self.hass.async_add_executor_job(self.files.read)
                self.docs = docs
                if docs != self.applied:
                    configs = await self.hass.async_add_executor_job(
                        self.files.validate, docs, self.virtual_ids()
                    )
                    await self.apply(docs, configs)
                else:
                    self.error = None
            except (OSError, ValueError) as err:
                details = error_details(err)
                if details != self.error:
                    _LOGGER.error(
                        "Keeping the last valid Smart Lights configuration. %s",
                        details["message"],
                        exc_info=not isinstance(err, ConfigError),
                    )
                self.error = details

    async def change(self, slug, expected, text):
        async with self.lock:
            if self.closed:
                raise ConfigError("unavailable")
            docs, configs = await self.hass.async_add_executor_job(
                self.files.change, slug, expected, text, self.virtual_ids()
            )
            if configs is None:
                # The repaired document was saved but another file still needs fixing.
                self.docs = docs
                try:
                    configs = await self.hass.async_add_executor_job(
                        self.files.validate, docs, self.virtual_ids()
                    )
                except ConfigError as error:
                    self.error = error_details(error)
                    return
            await self.apply(docs, configs)
            if text is None:
                remove_owned(er.async_get(self.hass), self.entry_id, slug, fixture=True)

    def snapshot(self):
        return {
            "files": self.docs or {},
            "error": self.error["message"] if self.error else "",
            "error_details": self.error,
            "virtual": sorted(self.virtual_ids()),
        }


@ws.require_admin
@ws.websocket_command(
    {
        vol.Required("type"): "smart_lights/config",
        vol.Optional("op", default="list"): vol.In(["list", "save", "delete"]),
        vol.Optional("slug"): str,
        vol.Optional("revision"): str,
        vol.Optional("text"): str,
    }
)
@ws.async_response
async def handle_config(hass, connection, msg):
    manager = hass.data.get(DOMAIN)
    if not manager:
        connection.send_error(
            msg["id"], "not_loaded", **error_details(ConfigError("unavailable"))
        )
        return
    try:
        if msg["op"] == "list":
            await manager.refresh()
        else:
            text = msg["text"] if msg["op"] == "save" else None
            await manager.change(msg["slug"], msg["revision"], text)
        connection.send_result(msg["id"], manager.snapshot())
    except (ValueError, OSError, KeyError) as err:
        connection.send_error(msg["id"], "invalid_config", **error_details(err))


async def async_setup(hass, config):
    path = Path(__file__).parent / "frontend" / "panel.js"
    await hass.http.async_register_static_paths(
        [StaticPathConfig(URL, str(path), False)]
    )
    ws.async_register_command(hass, handle_config)
    return True


async def async_setup_entry(hass, entry):
    manager = entry.runtime_data = Manager(hass, entry.entry_id)
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    await manager.refresh()
    version = (await async_get_integration(hass, DOMAIN)).version
    await panel_custom.async_register_panel(
        hass,
        PANEL,
        "smart-lights-panel",
        sidebar_title="Smart Lights",
        sidebar_icon="mdi:lightbulb-group-outline",
        module_url=f"{URL}?v={version}",
        require_admin=True,
        config_panel_domain=DOMAIN,
    )
    hass.data[DOMAIN] = manager
    entry.async_on_unload(
        async_track_time_interval(hass, manager.refresh, timedelta(seconds=10))
    )


async def async_unload_entry(hass, entry):
    manager = entry.runtime_data
    async with manager.lock:
        await hass.config_entries.async_unload_platforms_or_raise(entry, PLATFORMS)
        manager.closed = True
        hass.data.pop(DOMAIN, None)
        frontend.async_remove_panel(hass, PANEL)
