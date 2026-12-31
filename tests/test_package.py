"""Check the archives users actually install."""

import json
import os
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch
from zipfile import ZipFile

from package import COMPONENT, ROOT, package, version as release_version


class PackageTests(unittest.TestCase):
    def test_metadata(self):
        manifest = json.loads((COMPONENT / "manifest.json").read_text())
        hacs = json.loads((ROOT / "hacs.json").read_text())
        self.assertEqual(manifest["domain"], COMPONENT.name)
        self.assertEqual(manifest["name"], hacs["name"])
        self.assertEqual(hacs["filename"], "smart_lights.zip")
        self.assertTrue(hacs["zip_release"])
        self.assertTrue(manifest["codeowners"])
        self.assertTrue(manifest["config_flow"])
        self.assertEqual(
            manifest["issue_tracker"], manifest["documentation"] + "/issues"
        )
        self.assertRegex(manifest["version"], r"^\d+\.\d+\.\d+(?:(?:b|rc)\d+)?$")

    def test_installs(self):
        with TemporaryDirectory() as tmp:
            market, manual = package(Path(tmp))
            with ZipFile(market) as a, ZipFile(manual) as b:
                prefix = "custom_components/smart_lights/"
                self.assertIsNone(a.testzip())
                self.assertIsNone(b.testzip())
                self.assertEqual(b.namelist(), [prefix + n for n in a.namelist()])
                version = json.loads(a.read("manifest.json"))["version"]
                self.assertEqual(version, release_version())
                self.assertEqual(manual.name, f"smart-lights-{version}.zip")
                for name in a.namelist():
                    self.assertEqual(a.read(name), b.read(prefix + name))
                    self.assertNotIn("..", name)
                    self.assertFalse(name.endswith((".yaml", ".yml", ".pyc", ".zip")))
                    source = (
                        ROOT / "LICENSE" if name == "LICENSE.txt" else COMPONENT / name
                    )
                    if name == "manifest.json":
                        expected = json.loads(source.read_text())
                        expected["version"] = version
                        self.assertEqual(json.loads(a.read(name)), expected)
                    else:
                        self.assertEqual(a.read(name), source.read_bytes())
                for required in (
                    "__init__.py",
                    "config_flow.py",
                    "config.py",
                    "files.py",
                    "light.py",
                    "logic.py",
                    "registry.py",
                    "switch.py",
                    "frontend/panel.js",
                    "frontend/YAML-LICENSE.txt",
                    "LICENSE.txt",
                    "strings.json",
                    "translations/en.json",
                    "translations/it.json",
                ):
                    self.assertIn(required, a.namelist())
                for suffix, size in (("", 256), ("@2x", 512)):
                    icon = a.read(f"brand/icon{suffix}.png")
                    self.assertTrue(icon.startswith(b"\x89PNG\r\n\x1a\n"))
                    self.assertEqual(icon[16:24], size.to_bytes(4, "big") * 2)

    def test_tag_changes_both_zips_without_modifying_sources(self):
        source = COMPONENT / "manifest.json"
        original = source.read_bytes()
        for tag in ("1.0.0", "1.1.0b1", "1.1.0rc2", "2.0.0"):
            with (
                patch.dict(os.environ, SMART_LIGHTS_VERSION=tag),
                TemporaryDirectory() as tmp,
            ):
                market, manual = package(Path(tmp))
                self.assertEqual(manual.name, f"smart-lights-{tag}.zip")
                with ZipFile(market) as a, ZipFile(manual) as b:
                    self.assertEqual(
                        json.loads(a.read("manifest.json"))["version"], tag
                    )
                    self.assertEqual(
                        a.read("manifest.json"),
                        b.read("custom_components/smart_lights/manifest.json"),
                    )
                self.assertEqual(source.read_bytes(), original)

    def test_invalid_version_is_rejected_before_writing(self):
        for tag in (
            "",
            "0.0.0",
            "v1.0.0",
            "01.2.3",
            "1.0.0b0",
            "1.0.0rc01",
            "1.0.0/path",
        ):
            with (
                patch.dict(os.environ, SMART_LIGHTS_VERSION=tag),
                self.assertRaises(ValueError),
            ):
                release_version()

    def test_rebuild(self):
        with TemporaryDirectory() as tmp:
            before = [p.read_bytes() for p in package(Path(tmp))]
            self.assertEqual(before, [p.read_bytes() for p in package(Path(tmp))])

    def test_shipped_translations_match_their_sources(self):
        sources = ROOT / "translations"
        runtime = COMPONENT / "translations"
        self.assertEqual(
            {p.name for p in sources.glob("*.json")},
            {p.name for p in runtime.glob("*.json")},
        )
        self.assertEqual(
            (COMPONENT / "strings.json").read_bytes(),
            (runtime / "en.json").read_bytes(),
        )
        for path in sources.glob("*.json"):
            original = json.loads(path.read_text())
            original.pop("panel")
            self.assertEqual(json.loads((runtime / path.name).read_text()), original)
