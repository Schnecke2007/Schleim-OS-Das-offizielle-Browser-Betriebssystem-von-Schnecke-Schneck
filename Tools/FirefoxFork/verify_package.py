#!/usr/bin/env python3
"""Verify Schleim's built-in WebExtension in a Firefox distribution package."""
from __future__ import annotations

import argparse
import io
import json
import zipfile
from pathlib import Path, PurePosixPath


def _has_addon_registration(data: bytes, addon_id: str) -> bool:
    try:
        payload = json.loads(data.decode("utf-8-sig"))
    except (UnicodeDecodeError, json.JSONDecodeError):
        return False
    builtins = payload.get("builtins", []) if isinstance(payload, dict) else []
    return any(
        isinstance(item, dict) and item.get("addon_id") == addon_id
        for item in builtins
    )


def verify_package(package_root: Path, distribution_zip: Path, addon_id: str) -> None:
    """Verify the unpacked tree and the authoritative ZIP created by mach package."""
    if not distribution_zip.is_file() or distribution_zip.stat().st_size == 0:
        raise SystemExit(f"Firefox distribution ZIP is missing or empty: {distribution_zip}")

    omni_archives: list[tuple[str, bytes]] = []
    registry_found = False

    # Some build configurations leave the resource archives unpacked on disk.
    if package_root.exists():
        for path in package_root.rglob("*"):
            if not path.is_file():
                continue
            if path.name.casefold() == "omni.ja":
                try:
                    omni_archives.append((str(path), path.read_bytes()))
                except OSError as exc:
                    raise SystemExit(f"Could not read Firefox resource archive {path}: {exc}")
            elif path.name.casefold() == "built_in_addons.json":
                try:
                    registry_found |= _has_addon_registration(path.read_bytes(), addon_id)
                except OSError:
                    pass

    # mach package is the authoritative distributable. Its omni.ja files can
    # exist in the ZIP even when the intermediate dist/bin tree has none.
    try:
        with zipfile.ZipFile(distribution_zip) as package:
            for name in package.namelist():
                normalized = name.replace("\\", "/")
                basename = PurePosixPath(normalized).name.casefold()
                if basename == "omni.ja":
                    omni_archives.append((f"{distribution_zip}!/{name}", package.read(name)))
                elif basename == "built_in_addons.json":
                    registry_found |= _has_addon_registration(package.read(name), addon_id)
    except (OSError, zipfile.BadZipFile) as exc:
        raise SystemExit(f"Firefox distribution is not a readable ZIP archive: {distribution_zip}: {exc}")

    if not omni_archives:
        raise SystemExit(
            "No omni.ja resource archive was found in the unpacked Firefox tree "
            f"({package_root}) or the mach-package ZIP ({distribution_zip})."
        )

    found_manifest = False
    found_newtab = False
    found_icon = False
    found_official_terms = False
    found_maintenance = False
    found_build_info = False
    found_account_popup = False
    found_account_popup_script = False
    found_account_popup_style = False
    found_native_startup = False
    found_native_experiment_schema = False
    found_native_experiment_parent = False
    inspected: list[str] = []

    for label, data in omni_archives:
        try:
            with zipfile.ZipFile(io.BytesIO(data)) as archive:
                names = [name.replace("\\", "/").casefold() for name in archive.namelist()]
                inspected.append(label)
                found_manifest |= any(
                    name.endswith("builtin-addons/schleim/manifest.json") for name in names
                )
                found_newtab |= any(
                    name.endswith("builtin-addons/schleim/pages/newtab.html") for name in names
                )
                found_icon |= any(
                    name.endswith("builtin-addons/schleim/assets/icons/icon-128.png") for name in names
                )
                found_official_terms |= any(
                    name.endswith("builtin-addons/schleim/locales/official-terms.js") for name in names
                )
                found_maintenance |= any(
                    name.endswith("builtin-addons/schleim/scripts/native-browser-maintenance.js") for name in names
                )
                found_build_info |= any(
                    name.endswith("builtin-addons/schleim/browser-build-info.json") for name in names
                )
                found_account_popup |= any(
                    name.endswith("builtin-addons/schleim/pages/account-shortcut.html") for name in names
                )
                found_account_popup_script |= any(
                    name.endswith("builtin-addons/schleim/scripts/account-shortcut.js") for name in names
                )
                found_account_popup_style |= any(
                    name.endswith("builtin-addons/schleim/styles/account-shortcut.css") for name in names
                )
                found_native_startup |= any(
                    name.endswith("builtin-addons/schleim/scripts/native-firefox-startup.js") for name in names
                )
                found_native_experiment_schema |= any(
                    name.endswith("builtin-addons/schleim/experiments/schleimNative/schema.json") for name in names
                )
                found_native_experiment_parent |= any(
                    name.endswith("builtin-addons/schleim/experiments/schleimNative/parent.js") for name in names
                )

                for name in archive.namelist():
                    if PurePosixPath(name.replace("\\", "/")).name.casefold() != "built_in_addons.json":
                        continue
                    registry_found |= _has_addon_registration(archive.read(name), addon_id)
        except (OSError, zipfile.BadZipFile):
            # Keep examining the other archive; a corrupt candidate must not
            # hide a valid browser/omni.ja or toolkit/omni.ja.
            continue

    if not found_manifest:
        raise SystemExit("The packaged browser does not contain the Schleim built-in add-on manifest in omni.ja.")
    if not found_newtab:
        raise SystemExit("The packaged browser does not contain Schleim's new-tab page in omni.ja.")
    if not found_icon:
        raise SystemExit("The packaged browser does not contain Schleim's 128px icon in omni.ja.")
    if not registry_found:
        raise SystemExit("AddonManager's built_in_addons.json does not register the Schleim Firefox add-on.")
    if not found_official_terms:
        raise SystemExit("The package does not contain the bundled German, English and Dutch official AGB text.")
    if not found_maintenance:
        raise SystemExit("The package does not contain Schleim Browser's native maintenance panel.")
    if not found_build_info:
        raise SystemExit("The package does not contain the native browser build metadata required for update checks.")
    if not (found_account_popup and found_account_popup_script and found_account_popup_style):
        raise SystemExit("The package does not contain the complete Schleim account toolbar popup (HTML, script, and brown stylesheet).")
    if not found_native_startup:
        raise SystemExit("The package does not contain the native Firefox startup router for the Schleim OS start page.")
    if not (found_native_experiment_schema and found_native_experiment_parent):
        raise SystemExit("The package does not contain the native Schleim Firefox Login Manager experiment API.")

    print(
        "Verified native Gecko package: "
        f"{len(inspected)} readable omni.ja archive(s), Schleim manifest, new-tab UI, "
        "account toolbar popup, native startup router, Login Manager experiment API, "
        "icon assets, official AGB translations, maintenance panel, build metadata, and AddonManager registration."
    )


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("package_root", type=Path, help="Unpacked Firefox application directory")
    parser.add_argument("distribution_zip", type=Path, help="ZIP produced by ./mach package")
    parser.add_argument("addon_id", help="Stable Firefox add-on ID")
    args = parser.parse_args()
    verify_package(args.package_root, args.distribution_zip, args.addon_id)


if __name__ == "__main__":
    main()
