#!/usr/bin/env python3
"""Apply Schleim's independent branding to a pinned Mozilla Firefox checkout."""
from __future__ import annotations

import argparse
import json
import re
import shutil
import subprocess
from pathlib import Path

try:
    from PIL import Image, ImageOps
except ImportError as exc:
    raise SystemExit("Pillow is required. Install it with: python3 -m pip install -r Tools/FirefoxFork/requirements.txt") from exc

ROOT = Path(__file__).resolve().parents[2]
PIN_FILE = Path(__file__).with_name("UPSTREAM_REVISION")
MOZCONFIG = Path(__file__).with_name("mozconfig")
BRANDING_TEMPLATE = Path("browser/branding/unofficial")
BRANDING_TARGET = Path("browser/branding/schleim")
ICON_SOURCE = ROOT / "Platforms/Windows/assets/icon.png"


def run_git(source: Path, *args: str) -> str:
    return subprocess.check_output(["git", "-C", str(source), *args], text=True).strip()


def make_icon_set(source_icon: Path, branding: Path) -> None:
    image = Image.open(source_icon).convert("RGBA")
    for size in (16, 22, 24, 32, 48, 64, 70, 128, 150, 256):
        target = branding / f"default{size}.png"
        if target.exists():
            ImageOps.fit(image, (size, size), method=Image.Resampling.LANCZOS).save(target, "PNG")
    for name, size in {
        "VisualElements_70.png": 70,
        "VisualElements_150.png": 150,
        "PrivateBrowsing_70.png": 70,
        "PrivateBrowsing_150.png": 150,
    }.items():
        ImageOps.fit(image, (size, size), method=Image.Resampling.LANCZOS).save(branding / name, "PNG")

    ico_sizes = [(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)]
    for name in ("firefox.ico", "firefox64.ico", "newtab.ico", "newwindow.ico", "pbmode.ico"):
        image.save(branding / name, format="ICO", sizes=ico_sizes)


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--source", required=True, type=Path, help="Pinned Mozilla Firefox source checkout")
    args = parser.parse_args()
    source = args.source.resolve()
    expected = PIN_FILE.read_text(encoding="utf-8").strip()
    if not (source / "mach").is_file() or not (source / ".git").exists():
        raise SystemExit(f"Not a Firefox Git checkout: {source}")
    actual = run_git(source, "rev-parse", "HEAD")
    if actual != expected:
        raise SystemExit(f"Wrong Mozilla revision: expected {expected}, found {actual}. Refusing an unpinned build.")

    template = source / BRANDING_TEMPLATE
    target = source / BRANDING_TARGET
    if not template.is_dir():
        raise SystemExit(f"Mozilla branding template missing: {template}")
    if target.exists():
        shutil.rmtree(target)
    shutil.copytree(template, target)

    configure = target / "configure.sh"
    text = configure.read_text(encoding="utf-8")
    text = re.sub(r"(?m)^MOZ_APP_DISPLAYNAME=.*$", 'MOZ_APP_DISPLAYNAME="Schleim Browser"', text)
    text = re.sub(r"(?m)^MOZ_MACBUNDLE_ID=.*$", "MOZ_MACBUNDLE_ID=de.schneckeschneck.schleimfirefox", text)
    configure.write_text(text, encoding="utf-8", newline="\n")

    for properties in target.rglob("brand.properties"):
        text = properties.read_text(encoding="utf-8")
        text = re.sub(r"(?m)^brandShorterName=.*$", "brandShorterName=Schleim", text)
        text = re.sub(r"(?m)^brandShortName=.*$", "brandShortName=Schleim Browser", text)
        text = re.sub(r"(?m)^brandFullName=.*$", "brandFullName=Schleim Browser", text)
        properties.write_text(text, encoding="utf-8", newline="\n")

    installer_branding = target / "branding.nsi"
    if installer_branding.exists():
        text = installer_branding.read_text(encoding="utf-8")
        text = text.replace('!define BrandFullNameInternal "Mozilla Developer Preview"', '!define BrandFullNameInternal "Schleim Browser"')
        text = text.replace('!define BrandFullName         "Mozilla Developer Preview"', '!define BrandFullName         "Schleim Browser"')
        text = text.replace('!define CompanyName           "mozilla.org"', '!define CompanyName           "Schnecke Schneck"')
        installer_branding.write_text(text, encoding="utf-8", newline="\n")

    make_icon_set(ICON_SOURCE, target)
    shutil.copy2(MOZCONFIG, source / "mozconfig")

    report = {
        "product": "Schleim Browser",
        "engine": "Mozilla Gecko / Firefox",
        "upstream_repository": "https://github.com/mozilla-firefox/firefox",
        "upstream_revision": actual,
        "build_mode": "artifact",
        "target": "Windows x64",
        "branding": "browser/branding/schleim",
        "source_icon": "Platforms/Windows/assets/icon.png",
    }
    (source / "schleim-build-info.json").write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(report, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
