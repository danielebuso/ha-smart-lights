"""Independent hardware power control for a KNX supply."""

from homeassistant.components.switch import SwitchEntity


async def async_setup_entry(hass, entry, async_add_entities):
    entry.runtime_data.add_switches = async_add_entities


class PowerRelay(SwitchEntity):
    _attr_should_poll = False
    _attr_has_entity_name = True
    _attr_translation_key = "power"
    _attr_icon = "mdi:power-plug"

    def __init__(self, slug, fixture):
        self._fixture = fixture
        self._attr_unique_id = slug + "_power"
        self._attr_translation_placeholders = {"fixture": fixture.cfg["name"]}

    async def async_added_to_hass(self):
        self._fixture.notify_relay = self.async_write_ha_state

    async def async_will_remove_from_hass(self):
        self._fixture.notify_relay = None

    @property
    def is_on(self):
        return self._fixture.relay_state

    async def async_turn_on(self, **kwargs):
        await self._fixture.set_relay(True)

    async def async_turn_off(self, **kwargs):
        await self._fixture.set_relay(False)
