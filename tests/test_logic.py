import json
import sys
import tempfile
import types
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
# Exercise the exact runtime modules without importing Home Assistant.
stub = types.ModuleType("sl")
stub.__path__ = [str(ROOT / "custom_components/smart_lights")]
sys.modules["sl"] = stub
from sl.config import ConfigError, parse, validate_group
from sl.files import Files
from sl.registry import remove_owned
from sl.logic import estimate, from_event, from_knx, levels


def example(name):
    return (ROOT / "examples" / (name + ".yaml")).read_text()


class Logic(unittest.TestCase):
    def setUp(self):
        self.text = example("pendant")
        self.cfg = parse(self.text)

    def test_examples_start_disabled(self):
        examples = {
            f.stem: parse(f.read_text()) for f in (ROOT / "examples").glob("*.yaml")
        }
        self.assertEqual(len(examples), 3)
        validate_group(examples)
        self.assertFalse(any(c["enabled"] for c in examples.values()))

    def test_switch(self):
        c = self.cfg["controls"]
        self.assertEqual(from_knx(c, "4/0/11", 1), "on")
        self.assertEqual(from_knx(c, "4/0/11", 0), "off")
        self.assertIsNone(from_knx(c, "4/1/11", 1))
        self.assertIsNone(from_knx(c, "4/0/11", 2))
        self.assertIsNone(from_knx(c, "4/0/11", [1]))
        self.assertEqual(
            from_knx(parse(example("desk"))["controls"], "5/0/9", 0),
            "toggle",
        )

    def test_dim_all_codes(self):
        c = self.cfg["controls"]
        for code in range(16):
            expected = "stop" if code in [0, 8] else "up" if code > 8 else "down"
            self.assertEqual(from_knx(c, "4/2/11", code), expected)

    def test_event(self):
        c = parse(example("event_button"))["controls"]
        for event, action in (
            ("single", "toggle"),
            ("hold_down", "down"),
            ("hold_up", "up"),
            ("release", "stop"),
            ("other", None),
        ):
            self.assertEqual(from_event(c, "event.reading_remote", event), action)

    def test_negative_positive_offsets(self):
        self.assertEqual(list(levels(65, self.cfg).values()), [78, 58])
        self.cfg["lights"].append("light.third")
        self.cfg["brightness"]["offsets"]["light.third"] = 25
        for n in range(101):
            self.assertEqual(estimate(levels(n, self.cfg), self.cfg), n)
        for n in (0, 100):
            self.assertTrue(all(v == n for v in levels(n, self.cfg).values()))

    def test_clipped_curve_preserves_nearest_level(self):
        a, b = self.cfg["lights"]
        self.cfg["brightness"]["offsets"] = {a: -100, b: 100}
        readings = levels(65, self.cfg)
        self.assertEqual(estimate(readings, self.cfg, 65), 65)
        self.assertEqual(estimate(readings, self.cfg, 5), 34)

    def test_yaml_scalars_match_the_panel(self):
        for case in json.loads((ROOT / "tests/scalars.json").read_text()):
            with self.subTest(case=case):
                text = (
                    "name: 2026-12-31\nlights: [light.a]\ncontrols: []\nbrightness: {travel_seconds: "
                    + case["token"]
                    + "}"
                )
                if case["expected"] is None:
                    with self.assertRaises(ConfigError):
                        parse(text)
                    continue
                cfg = parse(text)
                self.assertEqual(cfg["name"], "2026-12-31")
                self.assertEqual(cfg["brightness"]["travel_seconds"], case["expected"])

    def test_repair_multiple_invalid_files(self):
        with tempfile.TemporaryDirectory() as tmp:
            store = Files(tmp)
            for slug in ("desk", "kitchen"):
                (Path(tmp) / (slug + ".yaml")).write_text("name: [")
            docs = store.read()
            with self.assertRaises(ConfigError) as error:
                store.validate(docs, [])
            self.assertEqual(error.exception.values["files"], "desk.yaml, kitchen.yaml")
            with self.assertRaises(ConfigError):
                store.change("desk", docs["desk"]["revision"], "name: [", [])
            docs, cfgs = store.change(
                "desk", docs["desk"]["revision"], example("desk"), []
            )
            self.assertIsNone(cfgs)
            with self.assertRaises(ConfigError):
                store.change("desk", docs["desk"]["revision"], example("pendant"), [])
            docs, cfgs = store.change(
                "kitchen", docs["kitchen"]["revision"], example("pendant"), []
            )
            self.assertEqual(set(cfgs), {"desk", "kitchen"})
            self.assertEqual(docs, store.read())

    def test_remove_owned_only(self):
        keys = {
            ("light", "smart_lights", "desk"): "light.renamed",
            ("switch", "smart_lights", "desk_power"): "switch.relay",
            ("light", "smart_lights", "other"): "light.other",
            ("light", "hue", "desk"): "light.desk",
        }
        removed = []
        registry = types.SimpleNamespace(
            async_get_entity_id=lambda *key: keys.get(key),
            async_get=lambda entity: types.SimpleNamespace(
                config_entry_id="other" if entity == "light.other" else "my_entry"
            ),
            async_remove=removed.append,
        )
        remove_owned(registry, "my_entry", "desk")
        self.assertEqual(removed, ["switch.relay"])
        removed.clear()
        remove_owned(registry, "my_entry", "desk", fixture=True)
        remove_owned(registry, "my_entry", "other", fixture=True)
        self.assertEqual(removed, ["switch.relay", "light.renamed"])

    def test_invalid(self):
        for bad in (
            self.text + "name: More\n",
            self.text + "other: []\n",
            self.text.replace("4/0/11", "32/1/0"),
            self.text.replace("4/0/11", "1/8/1"),
            self.text.replace("-20", "150"),
            self.text.replace("false", "1"),
            "foo: &a [1, *a]",
        ):
            with self.assertRaises(ValueError):
                parse(bad)

    def test_reserved_and_duplicate(self):
        cfg = parse(self.text.replace("false", "true"))
        with self.assertRaises(ValueError):
            validate_group({"one": cfg, "two": cfg})
        with self.assertRaises(ValueError):
            validate_group({"one": cfg}, ["light.pendant_right"])
        cfg["power"][0]["switch"] = "4/0/11"
        with self.assertRaises(ValueError):
            validate_group({"one": cfg})

    def test_files(self):
        with tempfile.TemporaryDirectory() as tmp:
            store = Files(tmp)
            docs, _ = store.change("one", "", self.text, [])
            path = Path(tmp) / "one.yaml"
            rev = docs["one"]["revision"]
            self.assertEqual(path.read_text(), self.text)
            for name, expected, text in [
                ("one", "", self.text),
                ("one", rev, "foo: ["),
                ("../a", "", self.text),
            ]:
                with self.assertRaises(ValueError):
                    store.change(name, expected, text, [])
            path.write_text("# external\n" + self.text)
            with self.assertRaises(ValueError):
                store.change("one", rev, self.text, [])
            self.assertTrue(path.read_text().startswith("# external"))
            store.change("one", store.read()["one"]["revision"], None, [])
            self.assertFalse(path.exists())

    def test_symlink(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp)
            (path / "copy.yaml").symlink_to(path / "original")
            with self.assertRaises(ValueError):
                Files(tmp).read()


class LocalizedErrors(unittest.TestCase):
    def test_external_error_retains_filename_and_parameters(self):
        with self.assertRaises(ConfigError) as error:
            Files.validate({"desk": {"text": "name: Desk\nlights: [light.desk]"}}, [])
        self.assertEqual(error.exception.key, "missing_key")
        self.assertEqual(error.exception.filename, "desk.yaml")
        self.assertEqual(error.exception.values, {"key": "controls"})

    def test_conflict_and_yaml_line(self):
        with tempfile.TemporaryDirectory() as tmp:
            with self.assertRaises(ConfigError) as conflict:
                Files(tmp).change("desk", "stale", example("desk"), [])
            self.assertEqual(conflict.exception.key, "conflict")
        with self.assertRaises(ConfigError) as duplicate:
            parse("name: One\nname: Two")
        self.assertEqual(duplicate.exception.key, "invalid_key")
        self.assertEqual(duplicate.exception.values, {"line": "2"})
