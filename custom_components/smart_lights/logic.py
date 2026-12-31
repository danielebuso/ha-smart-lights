"""Mapping shared by all sources and target bulbs."""


def levels(percent, config):
    shifts = config.get("brightness", {}).get("offsets", {})
    offsets = {entity: shifts.get(entity, 0) for entity in config["lights"]}
    low, high = min(offsets.values()), max(offsets.values())
    base = (percent * (100 + high - low) + 50) // 100 - high
    return {
        entity: max(0, min(100, base + offset)) for entity, offset in offsets.items()
    }


def estimate(readings, config, previous=None):
    # Invert the same curves, including clipping at 0 and 100.
    if not any(readings.values()):
        return 0

    def error(percent):
        values = levels(percent, config)
        distance = sum((values[key] - v) ** 2 for key, v in readings.items())
        # Clipped curves can represent several levels with the same readings.
        return distance, abs(percent - (previous or 0))

    return min(range(1, 101), key=error)


def from_knx(controls, ga, payload):
    if type(payload) is not int:
        return None
    for cmd in controls:
        if ga == cmd.get("address") and payload in (0, 1):
            if cmd["action"] == "on_off":
                return "on" if payload else "off"
            return cmd["action"]
        if ga == cmd.get("dim") and 0 <= payload <= 15:
            # DPT 3.007 uses bit 3 for direction. Both zero-step codes stop.
            if not payload & 7:
                return "stop"
            return "up" if payload & 8 else "down"
    return None


def from_event(controls, entity, event):
    for cmd in controls:
        if cmd.get("entity") != entity:
            continue
        if cmd["event"] == event:
            return cmd["action"]
        for key, value in cmd.get("hold", {}).items():
            if event == value:
                return key
    return None
