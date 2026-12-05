#!/usr/bin/env python3
"""Generate the Firefox fork's icon family from the repository's Schleim logo."""

from __future__ import annotations

import argparse
from pathlib import Path
import sys

try:
    from PIL import Image
except ImportError as exc:
    raise SystemExit("Pillow is required. Install it with: python -m pip install Pillow") from exc


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--source", required=True, type=Path)
    parser.add_argument("--destination", required=True, type=Path)
    args = parser.parse_args()

    source = args.source.resolve()
    destination = args.destination.resolve()
    if not source.is_file():
        raise SystemExit(f"Schleim logo not found: {source}")

    destination.mkdir(parents=True, exist_ok=True)
    with Image.open(source) as image:
        logo = image.convert("RGBA")
        for size in (16, 22, 24, 32, 48, 64, 128, 256):
            rendered = logo.resize((size, size), Image.Resampling.LANCZOS)
            rendered.save(destination / f"default{size}.png", format="PNG")

        logo.resize((70, 70), Image.Resampling.LANCZOS).save(
            destination / "VisualElements_70.png", format="PNG"
        )
        logo.resize((150, 150), Image.Resampling.LANCZOS).save(
            destination / "VisualElements_150.png", format="PNG"
        )

        icon_sizes = [(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)]
        logo.save(destination / "firefox.ico", format="ICO", sizes=icon_sizes)
        logo.save(destination / "firefox64.ico", format="ICO", sizes=icon_sizes)

    return 0


if __name__ == "__main__":
    sys.exit(main())
