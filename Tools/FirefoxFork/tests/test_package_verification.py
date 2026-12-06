#!/usr/bin/env python3
"""Regression tests for the native Firefox package verifier."""
from __future__ import annotations

import io
import json
import sys
import tempfile
import unittest
import zipfile
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(SCRIPT_DIR))
from verify_package import verify_package

ADDON_ID = "schleim-os-firefox@schneckeschneck.de"


def make_omni() -> bytes:
    buffer = io.BytesIO()
    with zipfile.ZipFile(buffer, "w", zipfile.ZIP_DEFLATED) as archive:
        archive.writestr("builtin-addons/schleim/manifest.json", '{"manifest_version":2}')
        archive.writestr("builtin-addons/schleim/pages/newtab.html", "<!doctype html>")
        archive.writestr("builtin-addons/schleim/assets/icons/icon-128.png", b"fake-png")
        archive.writestr("builtin-addons/schleim/locales/official-terms.js", "window.SSOS_OFFICIAL_TERMS = {};")
        archive.writestr("builtin-addons/schleim/scripts/native-browser-maintenance.js", "/* maintenance */")
        archive.writestr("builtin-addons/schleim/browser-build-info.json", '{"build_number":1}')
        archive.writestr("builtin-addons/schleim/pages/account-shortcut.html", "<!doctype html>")
        archive.writestr("builtin-addons/schleim/scripts/account-shortcut.js", "/* account popup */")
        archive.writestr("builtin-addons/schleim/styles/account-shortcut.css", "body { background:#251205 }")
        archive.writestr("builtin-addons/schleim/scripts/native-firefox-startup.js", "/* startup routing */")
        archive.writestr("builtin-addons/schleim/experiments/schleimNative/schema.json", '[]')
        archive.writestr("builtin-addons/schleim/experiments/schleimNative/parent.js", "/* native Login Manager API */")
        archive.writestr(
            "built_in_addons.json",
            json.dumps({"builtins": [{"addon_id": ADDON_ID}]}),
        )
    return buffer.getvalue()


class PackageVerificationTest(unittest.TestCase):
    def test_reads_omni_archives_from_mach_distribution_zip(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp) / "dist-bin"
            root.mkdir()
            package = Path(temp) / "firefox-161.0.1.win64.zip"
            with zipfile.ZipFile(package, "w", zipfile.ZIP_DEFLATED) as archive:
                archive.writestr("firefox.exe", b"binary")
                archive.writestr("browser/omni.ja", make_omni())
            verify_package(root, package, ADDON_ID)

    def test_rejects_distribution_without_omni_archive(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp) / "dist-bin"
            root.mkdir()
            package = Path(temp) / "firefox.zip"
            with zipfile.ZipFile(package, "w") as archive:
                archive.writestr("firefox.exe", b"binary")
            with self.assertRaises(SystemExit) as error:
                verify_package(root, package, ADDON_ID)
            self.assertIn("No omni.ja resource archive", str(error.exception))

    def test_rejects_package_with_missing_schleim_resources(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp) / "dist-bin"
            root.mkdir()
            package = Path(temp) / "firefox.zip"
            payload = io.BytesIO()
            with zipfile.ZipFile(payload, "w") as archive:
                archive.writestr(
                    "built_in_addons.json",
                    json.dumps({"builtins": [{"addon_id": ADDON_ID}]}),
                )
            with zipfile.ZipFile(package, "w") as archive:
                archive.writestr("browser/omni.ja", payload.getvalue())
            with self.assertRaises(SystemExit) as error:
                verify_package(root, package, ADDON_ID)
            self.assertIn("manifest", str(error.exception))


if __name__ == "__main__":
    unittest.main()
