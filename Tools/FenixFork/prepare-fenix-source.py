#!/usr/bin/env python3
"""Apply the Schleim Browser branding and shared extension to the pinned Mozilla Fenix source tree."""

from __future__ import annotations

import argparse
import json
import re
import shutil
import subprocess
from pathlib import Path


EXTENSION_ID = "schleim-os-android@schneckeschneck.de"
EXTENSION_ASSET_DIR = Path("mobile/android/fenix/app/src/main/assets/schleim-extension")


def replace_once(path: Path, old: str, new: str, label: str) -> None:
    content = path.read_text(encoding="utf-8")
    if new in content:
        return
    count = content.count(old)
    if count != 1:
        raise RuntimeError(f"{label}: expected exactly one source anchor in {path}, found {count}")
    path.write_text(content.replace(old, new, 1), encoding="utf-8")


def replace_all(path: Path, old: str, new: str, label: str) -> None:
    content = path.read_text(encoding="utf-8")
    count = content.count(old)
    if count:
        path.write_text(content.replace(old, new), encoding="utf-8")
        return
    if new not in content:
        raise RuntimeError(f"{label}: no source anchor or already-applied replacement found in {path}")


def patch_theme(path: Path) -> None:
    content = path.read_text(encoding="utf-8")
    if "Color(0xFF251205)" in content and "Schleim Browser uses one fixed brown palette" in content:
        return

    start = content.find("@Composable\nfun FirefoxTheme(")
    end_marker = "\n}\n\n@Composable\nprivate fun ProvideFirefoxTokens"
    end = content.find(end_marker, start)
    if start < 0 or end < 0:
        raise RuntimeError(f"FirefoxTheme composable source anchor not found in {path}")

    replacement = """@Composable
@Suppress("UNUSED_PARAMETER")
fun FirefoxTheme(
    theme: Theme = getThemeProvider().provideTheme(),
    content: @Composable () -> Unit,
) {
    // Schleim Browser uses one fixed brown palette across all browser surfaces.
    val colors: AcornColors = darkColorPalette
    val colorScheme: ColorScheme = darkColorScheme(
        primary = Color(0xFFC69B72),
        onPrimary = Color(0xFF251205),
        primaryContainer = Color(0xFF4A2A13),
        onPrimaryContainer = Color(0xFFF9F2EA),
        secondary = Color(0xFF9A6B43),
        onSecondary = Color.White,
        secondaryContainer = Color(0xFF3B200F),
        onSecondaryContainer = Color(0xFFF3E8D8),
        tertiary = Color(0xFFB88A5A),
        onTertiary = Color(0xFF251205),
        background = Color(0xFF251205),
        onBackground = Color.White,
        surface = Color(0xFF251205),
        onSurface = Color.White,
        surfaceVariant = Color(0xFF3B200F),
        onSurfaceVariant = Color(0xFFE7D8C6),
        outline = Color(0xFF8A6A4D),
    )
    val gradients: AcornGradientScheme = darkAcornGradientScheme
    val tabGroupColors: TabGroupColorPalette = TabGroupColorPalette.darkPalette

    ProvideFirefoxTokens(tabGroupColors = tabGroupColors) {
        AcornTheme(
            colors = colors,
            colorScheme = colorScheme,
            gradients = gradients,
            content = content,
        )
    }
}"""

    content = content[:start] + replacement + content[end + 2:]
    imports_to_remove = [
        "import mozilla.components.compose.base.theme.acornLightColorScheme\n",
        "import mozilla.components.compose.base.theme.acornOledColorScheme\n",
        "import mozilla.components.compose.base.theme.acornPrivateColorScheme\n",
        "import mozilla.components.compose.base.theme.acornDarkColorScheme\n",
        "import mozilla.components.compose.base.theme.lightAcornGradientScheme\n",
        "import mozilla.components.compose.base.theme.lightColorPalette\n",
        "import mozilla.components.compose.base.theme.oledAcornGradientScheme\n",
        "import mozilla.components.compose.base.theme.oledColorPalette\n",
        "import mozilla.components.compose.base.theme.privateAcornGradientScheme\n",
        "import mozilla.components.compose.base.theme.privateColorPalette\n",
    ]
    for item in imports_to_remove:
        content = content.replace(item, "")

    if "import androidx.compose.material3.darkColorScheme\n" not in content:
        content = content.replace(
            "import androidx.compose.material3.ColorScheme\n",
            "import androidx.compose.material3.ColorScheme\nimport androidx.compose.material3.darkColorScheme\n",
        )
    if "import androidx.compose.ui.graphics.Color\n" not in content:
        content = content.replace(
            "import androidx.compose.runtime.ReadOnlyComposable\n",
            "import androidx.compose.runtime.ReadOnlyComposable\nimport androidx.compose.ui.graphics.Color\n",
        )

    path.write_text(content, encoding="utf-8")


def prepare_extension(repo_root: Path, source_root: Path) -> None:
    source_extension = repo_root / "extension"
    target = source_root / EXTENSION_ASSET_DIR
    if not (source_extension / "manifest.json").is_file():
        raise RuntimeError(f"Shared extension manifest not found: {source_extension / 'manifest.json'}")

    if target.exists():
        shutil.rmtree(target)
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copytree(source_extension, target)

    manifest_path = target / "manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    manifest["browser_specific_settings"] = {
        "gecko": {"id": EXTENSION_ID}
    }
    # Firefox Desktop Experiment APIs are not supported by GeckoView. The
    # Android account is provided by native Fenix settings and the native-message
    # bridge, so keep only standard WebExtension APIs in this packaged copy.
    manifest.pop("experiment_apis", None)
    manifest["permissions"] = list(dict.fromkeys(
        manifest.get("permissions", []) + ["geckoViewAddons", "nativeMessaging"]
    ))

    background = manifest.get("background") or {}
    service_worker = background.pop("service_worker", None)
    if service_worker:
        background["scripts"] = [service_worker]
    if background:
        manifest["background"] = background

    manifest["permissions"] = [
        permission for permission in manifest.get("permissions", [])
        if permission not in {"offscreen", "experiments"}
    ]
    manifest.pop("minimum_chrome_version", None)
    experiments_dir = target / "experiments"
    if experiments_dir.exists():
        shutil.rmtree(experiments_dir)

    if manifest.get("manifest_version") != 3:
        raise RuntimeError("The Schleim extension must remain Manifest V3.")
    if manifest.get("chrome_url_overrides", {}).get("newtab") != "pages/newtab.html":
        raise RuntimeError("The Schleim new-tab override is missing or has changed.")
    if "nativeMessaging" not in manifest.get("permissions", []):
        raise RuntimeError("The Schleim native messaging permission is required.")

    manifest_path.write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    required = [
        "pages/newtab.html",
        "scripts/schleim-account.js",
        "scripts/app.js",
        "scripts/profile-bootstrap.js",
        "scripts/profile-manager.js",
        "scripts/media-upload-worker.js",
    ]
    for relative in required:
        if not (target / relative).is_file():
            raise RuntimeError(f"Required Schleim extension file is missing: {relative}")
        if relative.endswith(".js"):
            subprocess.run(["node", "--check", str(target / relative)], check=True)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--source", required=True, type=Path)
    parser.add_argument("--repo-root", required=True, type=Path)
    args = parser.parse_args()

    source = args.source.resolve()
    repo_root = args.repo_root.resolve()
    expected_revision = (repo_root / "Tools/FenixFork/UPSTREAM_REVISION").read_text(encoding="utf-8").strip()
    actual_revision = subprocess.check_output(
        ["git", "-C", str(source), "rev-parse", "HEAD"], text=True
    ).strip()
    if actual_revision != expected_revision:
        raise RuntimeError(
            f"Mozilla source revision mismatch: expected {expected_revision}, found {actual_revision}"
        )

    app_root = source / "mobile/android/fenix/app"
    build_gradle = app_root / "build.gradle"
    manifest = app_root / "src/main/AndroidManifest.xml"
    theme = app_root / "src/main/java/org/mozilla/fenix/theme/FirefoxTheme.kt"
    settings = app_root / "src/main/java/org/mozilla/fenix/utils/Settings.kt"
    core = app_root / "src/main/java/org/mozilla/fenix/components/Core.kt"
    gecko_provider = app_root / "src/main/java/org/mozilla/fenix/gecko/GeckoProvider.kt"

    for required in (build_gradle, manifest, theme, settings, core, gecko_provider):
        if not required.is_file():
            raise RuntimeError(f"Required pinned Fenix source file is missing: {required}")

    replace_once(build_gradle, 'applicationId "org.mozilla"', 'applicationId "de.schneckeschneck.schleimbrowser"', "Android package ID")
    replace_once(build_gradle, 'applicationIdSuffix ".fenix.debug"', 'applicationIdSuffix ".debug"', "Debug package suffix")
    replace_once(build_gradle, 'applicationIdSuffix ".firefox_beta"', 'applicationIdSuffix ".beta"', "Beta package suffix")
    replace_once(build_gradle, 'applicationIdSuffix ".firefox"', 'applicationIdSuffix ""', "Stable package suffix")
    replace_all(manifest, 'android:label="@string/app_name"', 'android:label="Schleim Browser"', "Launcher label")
    manifest_content = manifest.read_text(encoding="utf-8")
    for attribute in ("icon", "roundIcon"):
        pattern = re.compile(rf'android:{attribute}="@mipmap/ic_launcher[^"]*"')
        manifest_content, replacements = pattern.subn(
            f'android:{attribute}="@drawable/schleim_icon"',
            manifest_content,
        )
        if replacements == 0 and f'android:{attribute}="@drawable/schleim_icon"' not in manifest_content:
            raise RuntimeError(f"Launcher {attribute} source anchors not found in {manifest}")
    manifest.write_text(manifest_content, encoding="utf-8")

    source_icon = repo_root / "extension/assets/icons/icon-512.png"
    if not source_icon.is_file():
        raise RuntimeError(f"Schleim launcher icon is missing: {source_icon}")
    icon_dir = app_root / "src/main/res/drawable-nodpi"
    icon_dir.mkdir(parents=True, exist_ok=True)
    shutil.copy2(source_icon, icon_dir / "schleim_icon.png")

    # Keep every branded channel label consistent with the Android package.
    for strings_file in (app_root / "src").glob("*/res/values/static_strings.xml"):
        xml = strings_file.read_text(encoding="utf-8")
        updated = re.sub(
            r'(<string\s+name="app_name"[^>]*>).*?(</string>)',
            r'\1Schleim Browser\2',
            xml,
            flags=re.DOTALL,
        )
        if updated != xml:
            strings_file.write_text(updated, encoding="utf-8")

    patch_theme(theme)

    settings_text = settings.read_text(encoding="utf-8")
    old_flag = "default = { FxNimbus.features.listenToPage.value().enabled },"
    if old_flag in settings_text:
        replace_once(settings, old_flag, "default = { true },", "Enable native Listen to Page")
    else:
        flag_start = settings_text.find("var listenToPageFeatureFlagEnabled by")
        flag_block = settings_text[flag_start:flag_start + 400] if flag_start >= 0 else ""
        if "default = { true }," not in flag_block:
            raise RuntimeError("Listen to Page setting source anchor not found or not enabled.")

    provider_text = gecko_provider.read_text(encoding="utf-8")
    dns_mode = ".trustedRecursiveResolverMode(GeckoRuntimeSettings.TRR_MODE_ONLY)"
    dns_uri = '.trustedRecursiveResolverUri("https://dns.nextdns.io/36e7f3/Schleim-Browser")'
    if dns_mode not in provider_text or dns_uri not in provider_text:
        replace_once(
            gecko_provider,
            ".extensionsWebAPIEnabled(true)",
            ".extensionsWebAPIEnabled(true)\n                " + dns_mode + "\n                " + dns_uri,
            "Apply the fixed Schleim DNS resolver",
        )

    core_text = core.read_text(encoding="utf-8")
    extension_call = """engine.installBuiltInWebExtension(
                        id = "schleim-os-android@schneckeschneck.de",
                        url = "resource://android/assets/schleim-extension/",
                        onSuccess = {
                            android.util.Log.i("SchleimBrowser", "Built-in Schleim extension installed.")
                        },
                        onError = { error ->
                            android.util.Log.e("SchleimBrowser", "Built-in Schleim extension installation failed.", error)
                        },
                    )"""
    if "schleim-os-android@schneckeschneck.de" not in core_text:
        anchor = "searchTelemetry.install(engine, this@apply, providerList)"
        replace_once(
            core,
            anchor,
            anchor + "\n\n                    " + extension_call,
            "Install built-in Schleim WebExtension",
        )

    prepare_extension(repo_root, source)

    if 'android:distractionOptimized="true"' in manifest.read_text(encoding="utf-8"):
        raise RuntimeError("Do not mark the browser as distraction optimized on Android Automotive OS.")

    print(f"Prepared Schleim-branded Fenix source at Mozilla revision {actual_revision}.")
    print("Applied: Schleim package/label/icon, brown theme, built-in new-tab extension, Listen to Page enabled, fixed DNS resolver.")
    print("Not yet a release: native account/cloud/profile migration and vehicle media queue still require implementation.")


if __name__ == "__main__":
    main()
