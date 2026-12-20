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
    # native Fenix settings entry opens this packaged account page using the
    # runtime moz-extension base URL supplied by GeckoView.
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




def patch_native_fenix_features(app_root: Path) -> None:
    """Add the native Schleim Account entry and parked-only Automotive guard."""
    values = app_root / "src/main/res/values"
    preference_keys = values / "preference_keys.xml"
    strings = values / "strings.xml"
    preferences = app_root / "src/main/res/xml/preferences.xml"
    settings_fragment = app_root / "src/main/java/org/mozilla/fenix/settings/SettingsFragment.kt"
    core = app_root / "src/main/java/org/mozilla/fenix/components/Core.kt"
    home_activity = app_root / "src/main/java/org/mozilla/fenix/HomeActivity.kt"
    build_gradle = app_root / "build.gradle"
    state_file = app_root / "src/main/java/org/mozilla/fenix/SchleimExtensionState.kt"
    native_bridge = app_root / "src/main/java/org/mozilla/fenix/SchleimFenixNativeBridge.kt"
    parked_guard = app_root / "src/main/java/org/mozilla/fenix/SchleimParkedModeGuard.kt"

    for path in (preference_keys, strings, preferences, settings_fragment, core, home_activity, build_gradle):
        if not path.is_file():
            raise RuntimeError(f"Required Fenix settings or lifecycle source is missing: {path}")

    # Native Settings row. The target URL is read from WebExtension.metaData.baseUrl,
    # never synthesized from a guessed extension UUID.
    key_text = preference_keys.read_text(encoding="utf-8")
    key_line = '    <string name="pref_key_schleim_account" translatable="false">pref_key_schleim_account</string>\n'
    if "name=\"pref_key_schleim_account\"" not in key_text:
        anchor = '    <string name="pref_key_home_blocklist">pref_key_home_blocklist</string>\n'
        if anchor not in key_text:
            raise RuntimeError("Fenix preference-key insertion point was not found.")
        preference_keys.write_text(key_text.replace(anchor, key_line + anchor, 1), encoding="utf-8")

    string_text = strings.read_text(encoding="utf-8")
    if "name=\"preferences_category_schleim_account\"" not in string_text:
        resource_lines = (
            '    <string name="preferences_category_schleim_account">Schleim OS</string>\n'
            '    <string name="preferences_schleim_account">Schleim-Konto</string>\n'
            '    <string name="preferences_schleim_account_description">Anmeldung, Cloud-Sicherung und Browserprofil</string>\n'
            '    <string name="schleim_account_not_ready">Schleim-Konto wird noch vorbereitet. Bitte versuche es erneut.</string>\n'
        )
        root = '<resources xmlns:tools="http://schemas.android.com/tools">\n'
        if root not in string_text:
            raise RuntimeError("Fenix strings.xml root anchor was not found.")
        strings.write_text(string_text.replace(root, root + resource_lines, 1), encoding="utf-8")

    preference_text = preferences.read_text(encoding="utf-8")
    if "pref_key_schleim_account" not in preference_text:
        anchor = '    <androidx.preference.Preference\n        app:iconSpaceReserved="false"\n        android:key="@string/pref_key_sync_debug"'
        row = '''    <androidx.preference.PreferenceCategory
        android:title="@string/preferences_category_schleim_account"
        android:layout="@layout/preference_category_no_icon_style">
        <androidx.preference.Preference
            app:iconSpaceReserved="false"
            android:key="@string/pref_key_schleim_account"
            android:title="@string/preferences_schleim_account"
            android:summary="@string/preferences_schleim_account_description" />
    </androidx.preference.PreferenceCategory>

'''
        if anchor not in preference_text:
            raise RuntimeError("Fenix preferences.xml insertion point was not found.")
        preferences.write_text(preference_text.replace(anchor, row + anchor, 1), encoding="utf-8")

    settings_text = settings_fragment.read_text(encoding="utf-8")
    state_import = "import org.mozilla.fenix.SchleimExtensionState\n"
    if state_import not in settings_text:
        anchor = "import org.mozilla.fenix.HomeActivity\n"
        if anchor not in settings_text:
            raise RuntimeError("Fenix SettingsFragment import anchor was not found.")
        settings_text = settings_text.replace(anchor, anchor + state_import, 1)
    account_case = '''                resources.getString(R.string.pref_key_schleim_account) -> {
                    val accountUrl = SchleimExtensionState.accountPageUrl
                    if (accountUrl.isNullOrBlank()) {
                        Toast.makeText(
                            requireContext(),
                            R.string.schleim_account_not_ready,
                            Toast.LENGTH_SHORT,
                        ).show()
                    } else {
                        openInNewTab(accountUrl)
                    }
                    null
                }

'''
    if "pref_key_schleim_account" not in settings_text:
        anchor = "                // General preferences\n"
        if anchor not in settings_text:
            raise RuntimeError("Fenix SettingsFragment preference dispatch anchor was not found.")
        settings_text = settings_text.replace(anchor, account_case + anchor, 1)
    settings_fragment.write_text(settings_text, encoding="utf-8")

    core_text = core.read_text(encoding="utf-8")
    core_imports = (
        "import mozilla.components.browser.engine.gecko.webextension.GeckoWebExtension\\n"
        "import org.mozilla.fenix.SchleimExtensionState\\n"
        "import org.mozilla.fenix.SchleimFenixNativeBridge\\n"
    )
    if "import org.mozilla.fenix.SchleimExtensionState\\n" not in core_text:
        anchor = "import org.mozilla.fenix.Config\\n"
        if anchor not in core_text:
            raise RuntimeError("Fenix Core.kt import anchor was not found.")
        core_text = core_text.replace(anchor, anchor + core_imports, 1)
    elif "import org.mozilla.fenix.SchleimFenixNativeBridge\\n" not in core_text:
        core_text = core_text.replace(
            "import org.mozilla.fenix.SchleimExtensionState\\n",
            core_imports,
            1,
        )
    old_success = '''                        onSuccess = {
                            android.util.Log.i("SchleimBrowser", "Built-in Schleim extension installed.")
                        },'''
    new_success = '''                        onSuccess = { extension ->
                            SchleimFenixNativeBridge.register(extension)
                            val extensionBaseUrl =
                                (extension as? GeckoWebExtension)?.nativeExtension?.metaData?.baseUrl
                            if (!extensionBaseUrl.isNullOrBlank()) {
                                SchleimExtensionState.accountPageUrl =
                                    extensionBaseUrl + "pages/account-preferences.html"
                            }
                            android.util.Log.i("SchleimBrowser", "Built-in Schleim extension installed.")
                        },'''
    if new_success not in core_text:
        if old_success not in core_text:
            raise RuntimeError("Fenix built-in extension installation callback was not found.")
        core_text = core_text.replace(old_success, new_success, 1)
    core.write_text(core_text, encoding="utf-8")

    state_file.parent.mkdir(parents=True, exist_ok=True)
    state_file.write_text('''/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

package org.mozilla.fenix

/** Runtime URL of the built-in Schleim WebExtension account page. */
object SchleimExtensionState {
    @Volatile
    var accountPageUrl: String? = null
}
''', encoding="utf-8")


    native_bridge.write_text('''/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

package org.mozilla.fenix

import mozilla.components.concept.engine.EngineSession
import mozilla.components.concept.engine.webextension.MessageHandler
import mozilla.components.concept.engine.webextension.WebExtension
import org.json.JSONObject

/**
 * Minimal native messaging adapter for the shared Schleim profile bootstrap.
 * Fenix owns a single browser profile in this build. The native Firefox password/profile
 * adapter is not exposed until its data migration and encrypted storage path are verified.
 */
object SchleimFenixNativeBridge {
    fun register(extension: WebExtension) {
        extension.registerBackgroundMessageHandler("browser", object : MessageHandler {
            override fun onMessage(message: Any, source: EngineSession?): Any? {
                val payload = when (message) {
                    is JSONObject -> message
                    is Map<*, *> -> JSONObject(message.entries.associate { it.key.toString() to it.value })
                    else -> JSONObject()
                }
                return when (payload.optString("action")) {
                    "profile.current" -> JSONObject()
                        .put("ok", true)
                        .put("profileId", "fenix-default")
                        .put("profileName", "Standard")
                        .put("guest", false)
                    else -> JSONObject()
                        .put("ok", false)
                        .put("error", "Diese native Schleim-Aktion ist in Fenix noch nicht verfügbar.")
                }
            }
        })
    }
}
''', encoding="utf-8")


    # Browser category is supported for parked Android Automotive OS apps.
    # The app must not be marked distractionOptimized; the system blocks it while driving.
    gradle_text = build_gradle.read_text(encoding="utf-8")
    if "useLibrary 'android.car'" not in gradle_text and 'useLibrary("android.car")' not in gradle_text:
        if "android {" not in gradle_text:
            raise RuntimeError("Fenix Gradle android{} block was not found.")
        gradle_text = gradle_text.replace("android {", "android {\n    useLibrary 'android.car'", 1)
        build_gradle.write_text(gradle_text, encoding="utf-8")

    manifest = app_root / "src/main/AndroidManifest.xml"
    manifest_text = manifest.read_text(encoding="utf-8")
    if 'android:name="android.hardware.type.automotive"' not in manifest_text:
        raise RuntimeError("Fenix Automotive feature declaration is missing.")
    if 'android:distractionOptimized="true"' in manifest_text:
        raise RuntimeError("Never mark the Schleim Browser as distractionOptimized.")

    guard_content = '''/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

package org.mozilla.fenix

import android.app.Activity
import android.car.Car
import android.car.drivingstate.CarUxRestrictions
import android.car.drivingstate.CarUxRestrictionsManager
import android.content.pm.PackageManager
import android.graphics.Color
import android.view.Gravity
import android.view.ViewGroup
import android.widget.TextView
import java.util.WeakHashMap

/**
 * Blocks the browser surface whenever Automotive UX restrictions require distraction
 * optimization. Unknown/unavailable car state fails closed. No gear or speed sensor is used.
 */
object SchleimParkedModeGuard {
    private data class ActivityState(
        var car: Car? = null,
        var manager: CarUxRestrictionsManager? = null,
        var overlay: TextView? = null,
    )

    private val states = WeakHashMap<Activity, ActivityState>()

    @Synchronized
    fun onResume(activity: Activity) {
        if (!activity.packageManager.hasSystemFeature(PackageManager.FEATURE_AUTOMOTIVE)) return
        val state = states.getOrPut(activity) { ActivityState() }
        val existingManager = state.manager
        if (existingManager != null) {
            val restricted = runCatching {
                existingManager.currentCarUxRestrictions.isRequiresDistractionOptimization
            }.getOrDefault(true)
            setBlocked(activity, state, restricted)
            return
        }

        try {
            val car = Car.createCar(activity)
                ?: throw IllegalStateException("Android Automotive car service is unavailable.")
            state.car = car
            val manager = car.getCarManager(Car.CAR_UX_RESTRICTION_SERVICE) as? CarUxRestrictionsManager
                ?: throw IllegalStateException("Car UX Restrictions service is unavailable.")
            state.manager = manager
            manager.registerListener { restrictions: CarUxRestrictions ->
                activity.runOnUiThread {
                    setBlocked(activity, state, restrictions.isRequiresDistractionOptimization)
                }
            }
            setBlocked(
                activity,
                state,
                manager.currentCarUxRestrictions.isRequiresDistractionOptimization,
            )
        } catch (_: Exception) {
            releaseCar(state)
            setBlocked(activity, state, true)
        }
    }

    @Synchronized
    fun onPause(activity: Activity) {
        val state = states[activity] ?: return
        releaseCar(state)
    }

    private fun releaseCar(state: ActivityState) {
        runCatching { state.manager?.unregisterListener() }
        runCatching { state.car?.disconnect() }
        state.manager = null
        state.car = null
    }

    private fun setBlocked(activity: Activity, state: ActivityState, blocked: Boolean) {
        val content = activity.findViewById<ViewGroup>(android.R.id.content) ?: return
        if (!blocked) {
            state.overlay?.let { overlay ->
                (overlay.parent as? ViewGroup)?.removeView(overlay)
            }
            state.overlay = null
            return
        }

        if (state.overlay?.parent === content) return
        state.overlay?.let { (it.parent as? ViewGroup)?.removeView(it) }
        val overlay = TextView(activity).apply {
            text = "Schleim Browser ist nur im geparkten Fahrzeug verfügbar. Android Automotive hat die Nutzung aktuell eingeschränkt."
            setTextColor(Color.WHITE)
            textSize = 20f
            gravity = Gravity.CENTER
            setPadding(48, 48, 48, 48)
            setBackgroundColor(Color.rgb(37, 18, 5))
            isClickable = true
            isFocusable = true
            importantForAccessibility = android.view.View.IMPORTANT_FOR_ACCESSIBILITY_YES
            elevation = 10000f
            layoutParams = ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT,
            )
        }
        content.addView(overlay)
        state.overlay = overlay
    }
}
'''
    guard_content = guard_content.replace(
        'import android.content.pm.PackageManager\n',
        'import android.content.pm.PackageManager\nimport android.view.View\n'
    ).replace(
        'importantForAccessibility = android.view.View.IMPORTANT_FOR_ACCESSIBILITY_YES',
        'importantForAccessibility = View.IMPORTANT_FOR_ACCESSIBILITY_YES'
    )
    parked_guard.write_text(guard_content, encoding="utf-8")

    home_text = home_activity.read_text(encoding="utf-8")
    resume_anchor = "    override fun onResume() {\n        super.onResume()\n"
    if "SchleimParkedModeGuard.onResume(this)" not in home_text:
        if resume_anchor not in home_text:
            raise RuntimeError("HomeActivity.onResume() anchor was not found.")
        home_text = home_text.replace(
            resume_anchor,
            resume_anchor + "\n        SchleimParkedModeGuard.onResume(this)\n",
            1,
        )
    pause_anchor = "        super.onPause()\n\n        // Diagnostic breadcrumb"
    if "SchleimParkedModeGuard.onPause(this)" not in home_text:
        if pause_anchor not in home_text:
            raise RuntimeError("HomeActivity.onPause() anchor was not found.")
        home_text = home_text.replace(
            pause_anchor,
            "        SchleimParkedModeGuard.onPause(this)\n        super.onPause()\n\n        // Diagnostic breadcrumb",
            1,
        )
    home_activity.write_text(home_text, encoding="utf-8")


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
                        onSuccess = { extension ->
                            SchleimExtensionState.accountPageUrl =
                                extension.metaData.baseUrl + "pages/account-preferences.html"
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

    patch_native_fenix_features(app_root)
    prepare_extension(repo_root, source)

    if 'android:distractionOptimized="true"' in manifest.read_text(encoding="utf-8"):
        raise RuntimeError("Do not mark the browser as distraction optimized on Android Automotive OS.")

    print(f"Prepared Schleim-branded Fenix source at Mozilla revision {actual_revision}.")
    print("Applied: Schleim branding, brown theme, built-in extension, native Schleim-Konto settings entry, fixed DNS and Automotive parked-mode guard.")
    print("Development build only: native password/profile parity and vehicle-emulator validation still require dedicated integration tests.")


if __name__ == "__main__":
    main()
