"""Fake telegram source for the networkless HA test container only."""

from homeassistant.helpers.dispatcher import async_dispatcher_send


async def async_setup(hass, config):
    relay_reads = 0

    async def read(call):
        nonlocal relay_reads
        if call.data["address"] != "6/1/8":
            return
        relay_reads += 1
        hass.states.async_set("sensor.knx_relay_reads", str(relay_reads))
        async_dispatcher_send(
            hass,
            "knx_telegram",
            None,
            {
                "direction": "Incoming",
                "telegramtype": "GroupValueResponse",
                "destination": "6/1/8",
                "payload": 1,
            },
        )

    async def inject(call):
        async_dispatcher_send(
            hass,
            "knx_telegram",
            None,
            {"direction": "Incoming", "telegramtype": "GroupValueWrite", **call.data},
        )

    async def record(call):
        hass.states.async_set(
            "sensor.last_knx", call.data["address"].replace("/", "_"), dict(call.data)
        )
        hass.states.async_set(
            "sensor.knx_" + call.data["address"].replace("/", "_"),
            str(call.data["payload"]),
        )

    hass.services.async_register("knx", "read", read)
    hass.services.async_register("knx", "send", record)
    hass.services.async_register("smart_test", "inject", inject)
    return True
