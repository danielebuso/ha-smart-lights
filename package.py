"""Build the Marketplace and manual installation archives from one payload."""

import json
import os
import re
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parent
COMPONENT = ROOT / "custom_components" / "smart_lights"
DIST = ROOT / "dist"


def version():
    """A release build uses its tag without editing the source tree."""
    value = os.environ.get("SMART_LIGHTS_VERSION")
    if value is None:
        value = json.loads((COMPONENT / "manifest.json").read_text())["version"]
    number = r"(?:0|[1-9][0-9]*)"
    if not re.fullmatch(
        rf"{number}\.{number}\.{number}(?:(?:b|rc)[1-9][0-9]*)?", value
    ):
        raise ValueError(f"Invalid release version: {value!r}")
    if value.startswith("0."):
        raise ValueError("Smart Lights releases start at 1.0.0")
    return value


def payload():
    """Only distribute integration code and runtime resources."""
    files = {"LICENSE.txt": (ROOT / "LICENSE").read_bytes()}
    for pattern in (
        "*.py",
        "manifest.json",
        "strings.json",
        "translations/*.json",
        "brand/*.png",
        "frontend/panel.js",
        "frontend/YAML-LICENSE.txt",
    ):
        for path in COMPONENT.glob(pattern):
            if path.is_symlink() or not path.is_file():
                raise ValueError(f"Unexpected component file: {path}")
            files[path.relative_to(COMPONENT).as_posix()] = path.read_bytes()
    if b"smart-lights-panel" not in files.get("frontend/panel.js", b""):
        raise ValueError("Missing or invalid panel. Run npm run build.")
    manifest = json.loads(files["manifest.json"])
    release = version()
    if manifest["version"] != release:
        manifest["version"] = release
        files["manifest.json"] = (json.dumps(manifest, indent=2) + "\n").encode()
    return files


def write_zip(path, files, prefix=""):
    with ZipFile(path, "w") as archive:
        for name, data in sorted(files.items()):
            # Fixed timestamps and permissions make rebuilds reproducible.
            entry = ZipInfo(prefix + name)
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            archive.writestr(entry, data, compress_type=ZIP_DEFLATED)


def package(output=DIST):
    files = payload()
    manifest = json.loads(files["manifest.json"])
    hacs = json.loads((ROOT / "hacs.json").read_text())
    if not hacs["zip_release"] or hacs["filename"] != COMPONENT.name + ".zip":
        raise ValueError("hacs.json must name the integration ZIP")
    output.mkdir(exist_ok=True, parents=True)
    marketplace = output / hacs["filename"]
    manual = output / f"smart-lights-{manifest['version']}.zip"
    write_zip(marketplace, files)
    prefix = COMPONENT.relative_to(ROOT).as_posix() + "/"
    write_zip(manual, files, prefix)
    with ZipFile(marketplace) as a, ZipFile(manual) as b:
        if a.namelist() != sorted(files) or b.namelist() != [
            prefix + n for n in a.namelist()
        ]:
            raise ValueError("Unexpected ZIP layout")
        for name, data in files.items():
            if a.read(name) != data or b.read(prefix + name) != data:
                raise ValueError(f"Unexpected ZIP entry: {name}")
    return marketplace, manual


if __name__ == "__main__":
    for archive in package():
        print(archive)
