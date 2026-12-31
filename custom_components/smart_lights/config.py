"""Configuration format and validation. No Home Assistant dependency."""

import re

import yaml

KNX_ADDRESSES = ("state", "brightness_state")


class ConfigError(ValueError):
    """Keep validation independent of the UI language and Home Assistant."""

    def __init__(self, error_key, **values):
        super().__init__(error_key)
        self.key = error_key
        self.values = {k: str(v) for k, v in values.items()}
        self.filename = None


class Loader(yaml.SafeLoader):
    """Use the same scalar rules as the panel (YAML 1.2 Core)."""

    yaml_implicit_resolvers = {}

    def compose_node(self, parent, index):
        if self.check_event(yaml.AliasEvent):
            raise ConfigError("aliases")
        return super().compose_node(parent, index)

    def construct_mapping(self, node, deep=False):
        result = {}
        for key_node, value_node in node.value:
            key = self.construct_object(key_node)
            if not isinstance(key, str) or key in result:
                raise ConfigError("invalid_key", line=key_node.start_mark.line + 1)
            result[key] = self.construct_object(value_node, deep=deep)
        return result


def _integer(loader, node):
    value = loader.construct_scalar(node)
    return int(value, 0 if value.startswith(("0x", "0o")) else 10)


def _number(loader, node):
    value = loader.construct_yaml_float(node)
    # The editor uses Number.isInteger, including for e.g. 4.0.
    return int(value) if value.is_integer() else value


for kind, pattern in {
    "bool": r"true|True|TRUE|false|False|FALSE",
    "null": r"null|Null|NULL|~|",
    "int": r"[-+]?[0-9]+|0o[0-7]+|0x[0-9a-fA-F]+",
    "float": r"[-+]?(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)(?:[eE][-+]?[0-9]+)?|[-+]?\.(?:inf|Inf|INF)|\.(?:nan|NaN|NAN)",
}.items():
    Loader.add_implicit_resolver(
        "tag:yaml.org,2002:" + kind, re.compile(f"^(?:{pattern})$"), None
    )
Loader.add_constructor("tag:yaml.org,2002:int", _integer)
Loader.add_constructor("tag:yaml.org,2002:float", _number)


def require(condition, error_key, **values):
    if not condition:
        raise ConfigError(error_key, **values)


def fields(obj, required, optional=""):
    require(isinstance(obj, dict), "mapping")
    for key in required.split():
        require(key in obj, "missing_key", key=key)
    for key in obj:
        require(key in required.split() + optional.split(), "unknown_key", key=key)


def name(value):
    require(
        isinstance(value, str) and value.strip() and len(value) <= 48,
        "invalid_name",
    )


def signal(value):
    require(
        isinstance(value, str) and re.fullmatch(r"[a-zA-Z0-9_.-]+", value),
        "invalid_event",
    )


def entity(value, domains):
    require(
        isinstance(value, str) and re.fullmatch(rf"({domains})\.[a-z0-9_]+", value),
        "invalid_entity",
        domains=domains,
        value=value,
    )


def address(value):
    require(
        isinstance(value, str)
        and re.fullmatch(r"(?:0|[1-9]\d?)/[0-7]/(?:0|[1-9]\d{0,2})", value),
        "invalid_address",
        value=value,
    )
    main, _, sub = map(int, value.split("/"))
    require(
        main <= 31 and sub <= 255 and value != "0/0/0",
        "address_range",
        value=value,
    )


def bindings(config):
    yield from config["lights"]
    for cmd in config["controls"]:
        if "address" in cmd:
            yield cmd["address"]
            if "dim" in cmd:
                yield cmd["dim"]
        else:
            for event in [cmd["event"], *cmd.get("hold", {}).values()]:
                yield f"{cmd['entity']} · {event}"
    knx = config.get("knx", {})
    for key in KNX_ADDRESSES:
        if key in knx:
            yield knx[key]
    for supply in config["power"]:
        for key in ("entity", "switch", "state"):
            if key in supply:
                yield supply[key]


def validate_group(configs, virtual=()):
    """Avoid loops and ambiguous ownership, even across files."""
    used = {}
    for slug, config in configs.items():
        local = set()
        for value in bindings(config):
            require(value not in virtual, "virtual_binding", slug=slug, value=value)
            require(value not in local, "duplicate_binding", slug=slug, value=value)
            local.add(value)
            if config["enabled"]:
                if value in used:
                    raise ConfigError(
                        "binding_in_use", slug=slug, value=value, owner=used[value]
                    )
                used[value] = slug


def parse(text):
    require(
        isinstance(text, str) and len(text.encode("utf-8")) <= 32768,
        "size",
    )
    try:
        cfg = yaml.load(text, Loader=Loader)
    except ConfigError:
        raise
    except (
        yaml.YAMLError,
        RecursionError,
        TypeError,
        ValueError,
        OverflowError,
    ) as err:
        mark = getattr(err, "problem_mark", None)
        if mark:
            raise ConfigError("invalid_yaml_line", line=mark.line + 1) from err
        raise ConfigError("invalid_yaml") from err
    fields(cfg, "name lights controls", "enabled brightness power knx")
    name(cfg["name"])
    require(type(cfg.setdefault("enabled", False)) is bool, "enabled")
    lights = cfg["lights"]
    require(isinstance(lights, list) and lights, "lights")
    for item in lights:
        entity(item, "light")
    require(isinstance(cfg["controls"], list), "controls")
    for cmd in cfg["controls"]:
        if isinstance(cmd, dict) and "entity" in cmd:
            fields(cmd, "name entity event action", "hold")
            entity(cmd["entity"], "event")
            signal(cmd["event"])
            if "hold" in cmd:
                fields(cmd["hold"], "up down stop")
                for event in cmd["hold"].values():
                    signal(event)
            require(cmd["action"] != "on_off", "on_off")
        else:
            fields(cmd, "name address action", "dim")
            address(cmd["address"])
            if "dim" in cmd:
                address(cmd["dim"])
        name(cmd["name"])
        require(cmd["action"] in ("on", "off", "toggle", "on_off"), "action")
    knx = cfg.get("knx", {})
    fields(knx, "", "state brightness_state brightness_feedback")
    for key in KNX_ADDRESSES:
        if key in knx:
            address(knx[key])
    if "brightness_feedback" in knx:
        require("brightness_state" in knx, "feedback_address")
        require(
            knx["brightness_feedback"] in ("final", "always"),
            "feedback_mode",
        )
    power = cfg.setdefault("power", [])
    require(isinstance(power, list), "power_list")
    require(
        len(power) <= 1 or not cfg["enabled"],
        "power_count",
    )
    for supply in power:
        if isinstance(supply, dict) and "entity" in supply:
            fields(supply, "entity keep_on")
            entity(supply["entity"], "switch|light")
        else:
            fields(supply, "switch keep_on", "state")
            address(supply["switch"])
            if "state" in supply:
                address(supply["state"])
        require(type(supply["keep_on"]) is bool, "keep_on")
    settings = cfg.get("brightness", {})
    fields(settings, "", "restore offsets travel_seconds")
    require(type(settings.get("restore", True)) is bool, "restore")
    seconds = settings.get("travel_seconds", 4)
    require(type(seconds) is int and 1 <= seconds <= 12, "duration")
    offsets = settings.get("offsets", {})
    require(isinstance(offsets, dict), "offsets")
    for key, value in offsets.items():
        require(
            key in lights and type(value) is int and -100 <= value <= 100,
            "offset",
            key=key,
        )
    return cfg
