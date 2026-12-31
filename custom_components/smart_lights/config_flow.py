"""One admin panel for all fixtures."""

from homeassistant.config_entries import ConfigFlow


class SmartLightsFlow(ConfigFlow, domain="smart_lights"):
    VERSION = 1

    async def async_step_user(self, user_input=None):
        await self.async_set_unique_id("smart_lights")
        self._abort_if_unique_id_configured()
        if user_input is None:
            return self.async_show_form(step_id="user")
        return self.async_create_entry(title="Smart Lights", data={})
