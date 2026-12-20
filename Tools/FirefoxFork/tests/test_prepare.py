import importlib.util
import json
import os
import shutil
import tempfile
import unittest
from unittest.mock import patch
from pathlib import Path

SCRIPT = Path(__file__).resolve().parents[1] / "prepare-firefox-source.py"
spec = importlib.util.spec_from_file_location("prepare_firefox_source", SCRIPT)
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


class BrandingAssetsTest(unittest.TestCase):
    def test_icon_set_creates_valid_png_and_ico_files(self):
        from PIL import Image

        with tempfile.TemporaryDirectory() as temp:
            branding = Path(temp)
            for size in (16, 22, 24, 32, 48, 64, 128, 256):
                (branding / f"default{size}.png").write_bytes(b"placeholder")
            module.make_icon_set(module.ICON_SOURCE, branding)
            for name in (
                "default16.png", "default256.png", "VisualElements_70.png",
                "VisualElements_150.png", "PrivateBrowsing_70.png", "PrivateBrowsing_150.png",
            ):
                with Image.open(branding / name) as image:
                    image.verify()
            for name in ("firefox.ico", "firefox64.ico", "newtab.ico", "newwindow.ico", "pbmode.ico"):
                with Image.open(branding / name) as image:
                    self.assertEqual(image.format, "ICO")

    def test_about_dialog_uses_schleim_identity(self):
        from PIL import Image

        with tempfile.TemporaryDirectory() as temp:
            content = Path(temp)
            Image.new("RGBA", (96, 96), (255, 0, 0, 255)).save(content / "about-logo.png")
            Image.new("RGBA", (192, 192), (255, 0, 0, 255)).save(content / "about-logo@2x.png")
            (content / "about-logo.svg").write_text("<svg/>", encoding="utf-8")
            (content / "about-wordmark.svg").write_text("<svg/>", encoding="utf-8")
            (content / "firefox-wordmark.svg").write_text("<svg/>", encoding="utf-8")
            module.make_about_branding(module.ICON_SOURCE, content)
            with Image.open(content / "about-logo.png") as image:
                self.assertEqual(image.size, (96, 96))
                image.verify()
            self.assertIn("data:image/png;base64,", (content / "about-logo.svg").read_text(encoding="utf-8"))
            self.assertIn("Schleim Browser", (content / "about-wordmark.svg").read_text(encoding="utf-8"))
            self.assertIn("Schleim Browser", (content / "firefox-wordmark.svg").read_text(encoding="utf-8"))


class BrandingPreparationTest(unittest.TestCase):
    def test_branding_sets_quoted_display_name_and_company(self):
        from PIL import Image

        with tempfile.TemporaryDirectory() as temp:
            source = Path(temp)
            template = source / "template-source"
            (template / "locales/en-US").mkdir(parents=True)
            (template / "content").mkdir()
            (template / "configure.sh").write_text(
                "MOZ_APP_DISPLAYNAME=Nightly\nMOZ_MACBUNDLE_ID=nightlyunofficial\n", encoding="utf-8"
            )
            (template / "locales/en-US/brand.properties").write_text(
                "brandShorterName=Nightly\nbrandShortName=Nightly\nbrandFullName=Nightly\n", encoding="utf-8"
            )
            (template / "locales/en-US/brand.ftl").write_text(
                "-brand-shorter-name = Nightly\n-brand-short-name = Nightly\n"
                "-brand-shortcut-name = Nightly\n-brand-full-name = Nightly\n"
                "-brand-product-name = Firefox\n-vendor-short-name = Mozilla\n",
                encoding="utf-8"
            )
            (template / "pref").mkdir()
            (template / "pref/firefox-branding.js").write_text(
                'pref("app.update.url.manual", "https://nightly.mozilla.org");\n'
                'pref("app.update.url.details", "https://nightly.mozilla.org");\n',
                encoding="utf-8"
            )
            (template / "branding.nsi").write_text(
                '!define BrandFullNameInternal "Mozilla Developer Preview"\n'
                '!define BrandFullName "Mozilla Developer Preview"\n'
                '!define CompanyName "mozilla.org"\n'
                '!define URLInfoAbout "https://www.mozilla.org"\n'
                '!define HelpLink "https://support.mozilla.org"\n'
                '!define URLManualDownload "https://www.mozilla.org"\n', encoding="utf-8"
            )
            icon = source / "icon.png"
            Image.new("RGBA", (128, 128), (30, 20, 10, 255)).save(icon)

            original_template = module.BRANDING_TEMPLATE
            original_target = module.BRANDING_TARGET
            original_icon = module.ICON_SOURCE
            module.BRANDING_TEMPLATE = Path("template-source")
            module.BRANDING_TARGET = Path("branding-schleim")
            module.ICON_SOURCE = icon
            try:
                module.apply_schleim_branding(source)
            finally:
                module.BRANDING_TEMPLATE = original_template
                module.BRANDING_TARGET = original_target
                module.ICON_SOURCE = original_icon

            branding = source / "branding-schleim"
            configure = (branding / "configure.sh").read_text(encoding="utf-8")
            self.assertIn('MOZ_APP_DISPLAYNAME="Schleim Browser"', configure)
            self.assertIn("MOZ_MACBUNDLE_ID=de.schneckeschneck.schleimbrowser", configure)
            props = (branding / "locales/en-US/brand.properties").read_text(encoding="utf-8")
            self.assertIn("brandFullName=Schleim Browser", props)
            fluent = (branding / "locales/en-US/brand.ftl").read_text(encoding="utf-8")
            self.assertIn("-brand-shorter-name = Schleim", fluent)
            self.assertIn("-brand-short-name = Schleim Browser", fluent)
            self.assertIn("-brand-product-name = Schleim Browser", fluent)
            self.assertIn("-vendor-short-name = Schnecke Schneck", fluent)
            update_prefs = (branding / "pref/firefox-branding.js").read_text(encoding="utf-8")
            self.assertNotIn("nightly.mozilla.org", update_prefs)
            self.assertIn("releases/latest", update_prefs)
            nsi = (branding / "branding.nsi").read_text(encoding="utf-8")
            self.assertIn('!define CompanyName "Schnecke Schneck"', nsi)
            self.assertIn("releases/latest", nsi)


class BuiltinManifestTest(unittest.TestCase):
    def test_firefox_manifest_uses_supported_mv2_webextension_apis(self):
        manifest = module.build_gecko_manifest()
        self.assertEqual(manifest["manifest_version"], 2)
        self.assertEqual(manifest["browser_specific_settings"]["gecko"]["id"], module.ADDON_ID)
        self.assertEqual(manifest["browser_specific_settings"]["gecko"]["strict_min_version"], "161.0")
        self.assertEqual(manifest["chrome_url_overrides"]["newtab"], "pages/newtab.html")
        self.assertIn("storage", manifest["permissions"])
        self.assertIn("https://api.github.com/*", manifest["permissions"])
        self.assertIn("https://*/*", manifest["optional_permissions"])
        self.assertNotIn("offscreen", manifest["permissions"])
        self.assertNotIn("nativeMessaging", manifest["permissions"])
        self.assertNotIn("service_worker", manifest.get("background", {}))
        for permission in ("bookmarks", "history", "tabs", "downloads", "<all_urls>"):
            self.assertIn(permission, manifest["permissions"])
        self.assertEqual(manifest["background"]["scripts"], ["scripts/native-firefox-startup.js"])
        self.assertTrue(manifest["background"]["persistent"])
        experiment = manifest["experiment_apis"]["schleimNative"]
        self.assertEqual(experiment["schema"], "experiments/schleimNative/schema.json")
        self.assertEqual(experiment["parent"]["scopes"], ["addon_parent"])
        self.assertEqual(experiment["parent"]["paths"], [["schleimNative"]])
        self.assertEqual(experiment["parent"]["script"], "experiments/schleimNative/parent.js")
        self.assertEqual(manifest["browser_action"]["default_title"], "Schleim-Konto")
        self.assertEqual(manifest["browser_action"]["default_area"], "navbar")
        self.assertEqual(manifest["browser_action"]["default_popup"], "pages/account-shortcut.html")
        self.assertEqual(manifest["browser_action"]["default_icon"]["48"], "assets/icons/icon-48.png")


class NativeAccountAndThemeTest(unittest.TestCase):
    def test_firefox_accounts_and_mozilla_sync_are_disabled(self):
        self.assertIn('pref("identity.fxaccounts.enabled", false);', module.SCHLEIM_PREFS)
        self.assertIn('pref("services.sync.enabled", false);', module.SCHLEIM_PREFS)

    def test_native_brown_theme_is_applied_idempotently(self):
        with tempfile.TemporaryDirectory() as temp:
            source = Path(temp)
            stylesheet = source / "browser/themes/shared/browser-shared.css"
            stylesheet.parent.mkdir(parents=True)
            stylesheet.write_text("/* upstream Firefox theme */\n", encoding="utf-8")
            module.apply_schleim_chrome_theme(source)
            first = stylesheet.read_text(encoding="utf-8")
            self.assertIn(module.SCHLEIM_CHROME_THEME_MARKER, first)
            self.assertIn("#251205", first)
            self.assertIn("#f5e8d8", first)
            self.assertIn("#3b2414", first)
            module.apply_schleim_chrome_theme(source)
            second = stylesheet.read_text(encoding="utf-8")
            self.assertEqual(first, second)

    def test_native_browser_account_popup_files_are_available(self):
        self.assertTrue((module.EXTENSION_SOURCE / "pages/account-shortcut.html").is_file())
        self.assertTrue((module.EXTENSION_SOURCE / "scripts/account-shortcut.js").is_file())
        self.assertTrue((module.EXTENSION_SOURCE / "styles/account-shortcut.css").is_file())


class OfficialLegalAndMaintenanceTest(unittest.TestCase):
    def test_authoritative_agb_sources_exist_in_all_three_languages(self):
        expected_titles = {
            "de": "Allgemeine Geschäftsbedingungen",
            "en": "General Terms and Conditions",
            "nl": "Algemene voorwaarden",
        }
        for language, path in module.LEGAL_TERMS_SOURCES.items():
            document = module.parse_legal_markdown(path)
            self.assertTrue(document["title"].startswith(expected_titles[language]))
            self.assertTrue(document["intro"])
            self.assertEqual(len(document["sections"]), 8)
            self.assertIn("8.", document["sections"][-1][0])

    def test_generated_legal_script_contains_all_languages_and_sections(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            module.write_official_terms(root)
            output = (root / "locales/official-terms.js").read_text(encoding="utf-8")
            self.assertIn('"de":', output)
            self.assertIn('"en":', output)
            self.assertIn('"nl":', output)
            self.assertIn("WhatsApp-KI-Agent", output)
            self.assertIn("WhatsApp AI agent", output)
            self.assertIn("WhatsApp AI-agent", output)

    def test_browser_build_info_contains_ci_build_number_and_commit(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            with patch.dict(os.environ, {"GITHUB_RUN_NUMBER": "42", "GITHUB_SHA": "abc123"}):
                info = module.write_browser_build_info(root)
            self.assertEqual(info["build_number"], 42)
            self.assertEqual(info["build_commit"], "abc123")
            self.assertEqual(info["release_tag"], "schleim-browser-windows-x64-build-42")
            saved = json.loads((root / "browser-build-info.json").read_text(encoding="utf-8"))
            self.assertEqual(saved, info)

    def test_fork_uses_its_own_homepage_and_update_channel(self):
        self.assertIn('pref("browser.startup.homepage", "about:newtab");', module.SCHLEIM_PREFS)
        self.assertIn('pref("browser.startup.page", 1);', module.SCHLEIM_PREFS)
        self.assertIn('pref("browser.startup.homepage_override_url", "about:newtab");', module.SCHLEIM_PREFS)
        self.assertIn('pref("startup.homepage_welcome_url", "");', module.SCHLEIM_PREFS)
        self.assertIn('pref("extensions.experiments.enabled", true);', module.SCHLEIM_PREFS)
        self.assertIn('pref("app.update.enabled", false);', module.SCHLEIM_PREFS)
        self.assertIn("GitHub releases instead", module.SCHLEIM_PREFS)




class NativeWindowsPolicyAndInstallerTest(unittest.TestCase):
    def test_android_dns_is_locked_and_fails_closed(self):
        with tempfile.TemporaryDirectory() as temp:
            source = Path(temp)
            distribution = source / module.GECKO_DISTRIBUTION
            distribution.mkdir(parents=True)
            (distribution / "moz.build").write_text('DIST_SUBDIR = ""\n', encoding="utf-8")
            module.apply_schleim_dns_policy(source)
            policy = json.loads((distribution / "policies.json").read_text(encoding="utf-8"))
            dns = policy["policies"]["DNSOverHTTPS"]
            self.assertEqual(dns["ProviderURL"], "https://dns.nextdns.io/36e7f3/Schleim-Browser")
            self.assertTrue(dns["Enabled"])
            self.assertTrue(dns["Locked"])
            self.assertFalse(dns["Fallback"])
            build = (distribution / "moz.build").read_text(encoding="utf-8")
            self.assertIn('"policies.json"', build)
            module.apply_schleim_dns_policy(source)
            self.assertEqual(build, (distribution / "moz.build").read_text(encoding="utf-8"))

    def test_installer_requires_agb_acceptance_before_setup(self):
        with tempfile.TemporaryDirectory() as temp:
            source = Path(temp)
            nsis = source / module.GECKO_INSTALLER_NSIS
            nsis.mkdir(parents=True)
            installer = nsis / "installer.nsi"
            installer.write_text(
                '!insertmacro MUI_PAGE_WELCOME\n'
                'Page custom preOptions leaveOptions\n'
                'Function .onInit\n'
                '  StrCpy $LANGUAGE 0\n'
                'FunctionEnd\n',
                encoding="utf-8",
            )
            module.apply_schleim_installer_terms(source)
            content = installer.read_text(encoding="utf-8")
            terms = (nsis / "schleim-agb-de.txt").read_text(encoding="utf-8")
            self.assertLess(content.index('!insertmacro MUI_PAGE_LICENSE "schleim-agb-de.txt"'),
                            content.index("Page custom preOptions leaveOptions"))
            self.assertIn("SCHLEIM SILENT INSTALLS ARE BLOCKED WITHOUT AGB ACCEPTANCE", content)
            self.assertIn("SetErrorLevel 1", content)
            self.assertIn("Allgemeine Geschäftsbedingungen", terms)
            self.assertIn("WhatsApp-KI-Agent", terms)
            module.apply_schleim_installer_terms(source)
            self.assertEqual(1, content.count("MUI_PAGE_LICENSE"))


    def test_nsis_stager_includes_generated_agb_in_instgen_manifest(self):
        with tempfile.TemporaryDirectory() as temp:
            source = Path(temp)
            configure = source / module.GECKO_BROWSER_CONFIGURE
            configure.parent.mkdir(parents=True)
            configure.write_text(
                '@depends("--enable-maintenance-service", when=target_is_windows)\\n'
                '@imports(_from="mozbuild.nsis", _import="installer_files")\\n'
                'def nsis_installer_files(maintenance_service):\\n'
                '    return list(installer_files(maintenance_service=bool(maintenance_service)))\\n',
                encoding="utf-8",
            )
            module.apply_schleim_nsis_agb_staging(source)
            first = configure.read_text(encoding="utf-8")
            self.assertIn("NSIS_INSTALLER_FILES", first)
            self.assertIn('files.append("nsis/schleim-agb-de.txt")', first)
            self.assertIn("nsis_stage.py", first)
            module.apply_schleim_nsis_agb_staging(source)
            self.assertEqual(first, configure.read_text(encoding="utf-8"))

    def test_mozillabuild_bootstrap_step_has_bounded_download_and_install_time(self):
        workflow = (module.ROOT / ".github/workflows/native-firefox-build.yml").read_text(encoding="utf-8")
        install_step = workflow.split("- name: Install official MozillaBuild", 1)[1].split(
            "- name: Prepare large build directories", 1
        )[0]
        self.assertIn("timeout-minutes: 8", install_step)
        self.assertIn("-TimeoutSec 240", install_step)
        self.assertIn("WaitForExit(180000)", install_step)
        self.assertIn("MozillaBuild installer timed out after 3 minutes.", install_step)

    def test_build_verifies_mozilla_staged_the_agb_before_releasing(self):
        build_script = (module.ROOT / "Tools/FirefoxFork/build-windows.sh").read_text(encoding="utf-8")
        source_path = 'NSIS_AGB_SOURCE="$SOURCE_DIR/browser/installer/windows/nsis/schleim-agb-de.txt"'
        config_path = 'NSIS_CONFIG_DIR="$SOURCE_DIR/obj-schleim/browser/installer/windows/instgen"'
        package_line = "./mach package"
        self.assertIn(source_path, build_script)
        self.assertIn(config_path, build_script)
        self.assertIn('[[ -s "$NSIS_CONFIG_DIR/schleim-agb-de.txt" ]]', build_script)
        self.assertIn('cmp -s "$NSIS_AGB_SOURCE" "$NSIS_CONFIG_DIR/schleim-agb-de.txt"', build_script)
        self.assertLess(build_script.index(package_line), build_script.index('[[ -s "$NSIS_CONFIG_DIR/schleim-agb-de.txt" ]]'))
        self.assertNotIn('cp "$NSIS_AGB_SOURCE"', build_script)

class NativeGeckoIntegrationTest(unittest.TestCase):
    def test_registers_schleim_as_builtin_webextension(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            extension = root / "extension"
            source = root / "firefox"
            for directory in module.COPY_EXTENSION_DIRS:
                (extension / directory).mkdir(parents=True, exist_ok=True)
                (extension / directory / "sample.txt").write_text("asset", encoding="utf-8")
            (extension / "pages" / "newtab.html").write_text("<!doctype html><title>Schleim</title>\n", encoding="utf-8")
            (extension / "assets" / "icons").mkdir()
            (extension / "assets" / "icons" / "icon-128.png").write_bytes(b"png-placeholder")
            shutil.copy2(module.EXTENSION_SOURCE / "manifest.json", extension / "manifest.json")

            (source / "browser/extensions").mkdir(parents=True)
            (source / "browser/extensions/moz.build").write_text(
                'DIRS += [\n    "formautofill",\n    "newtab",\n]\n', encoding="utf-8"
            )
            (source / "browser/app/profile").mkdir(parents=True)
            (source / "browser/app/profile/firefox.js").write_text("// Firefox defaults\n", encoding="utf-8")

            previous = module.EXTENSION_SOURCE
            module.EXTENSION_SOURCE = extension
            try:
                copied = module.write_builtin_addon(source)
                second_pass_copied = module.write_builtin_addon(source)
            finally:
                module.EXTENSION_SOURCE = previous

            addon = source / module.GECKO_EXTENSION_TARGET
            manifest = json.loads((addon / "manifest.json").read_text(encoding="utf-8"))
            self.assertEqual(manifest["manifest_version"], 2)
            self.assertEqual(manifest["browser_specific_settings"]["gecko"]["id"], module.ADDON_ID)
            self.assertEqual(manifest["chrome_url_overrides"]["newtab"], "pages/newtab.html")
            self.assertEqual(manifest["background"]["scripts"], ["scripts/native-firefox-startup.js"])
            self.assertIn("schleimNative", manifest["experiment_apis"])
            self.assertTrue((addon / "experiments" / "sample.txt").is_file())
            self.assertTrue((addon / "assets/sample.txt").is_file())
            self.assertTrue((addon / "pages/newtab.html").is_file())
            self.assertTrue((addon / "moz.build").is_file())

            jar = (addon / "addon-jar.mn").read_text(encoding="utf-8")
            self.assertIn("builtin-addons/schleim/manifest.json", jar)
            self.assertIn("builtin-addons/schleim/assets/icons/icon-128.png (./assets/icons/icon-128.png)", jar)
            self.assertIn("builtin-addons/schleim/pages/newtab.html (./pages/newtab.html)", jar)
            self.assertIn("builtin-addons/schleim/experiments/sample.txt (./experiments/sample.txt)", jar)
            self.assertNotIn("assets/*", jar)

            parent_build = (source / module.GECKO_EXTENSION_PARENT).read_text(encoding="utf-8")
            self.assertEqual(parent_build.count('    "schleim",'), 1)
            prefs = (source / module.GECKO_DEFAULT_PREFS).read_text(encoding="utf-8")
            self.assertIn('pref("browser.startup.homepage", "about:newtab");', prefs)
            self.assertIn('pref("browser.startup.homepage_override_url", "about:newtab");', prefs)
            self.assertIn('pref("extensions.experiments.enabled", true);', prefs)
            self.assertIn('pref("browser.newtabpage.activity-stream.showSponsored", false);', prefs)
            self.assertEqual(prefs.count(module.PREF_MARKER), 1)
            self.assertTrue((addon / "assets/icons/icon-128.png").is_file())
            # Nine fixture resources from seven extension folders plus generated AGB and build-info files.
            self.assertEqual(copied, 11)
            self.assertEqual(second_pass_copied, copied)


    def test_native_firefox_homepage_uses_fixed_brown_theme(self):
        app = (module.EXTENSION_SOURCE / "scripts/app.js").read_text(encoding="utf-8")
        page = (module.EXTENSION_SOURCE / "pages/newtab.html").read_text(encoding="utf-8")
        theme = (module.EXTENSION_SOURCE / "styles/firefox-brown-only.css").read_text(encoding="utf-8")
        self.assertIn("schleim-os-firefox@schneckeschneck.de", app)
        self.assertIn("state.theme = 'dark'", app)
        self.assertIn("state.wallpaper = 'midnight'", app)
        self.assertIn("IS_NATIVE_FIREFOX_DESKTOP ? ''", app)
        self.assertIn("firefox-brown-only.css", page)
        self.assertIn('html[data-schleim-brown-only="true"]', theme)
        self.assertIn("#themeToggle", theme)
        self.assertIn(".wallpaper-card", theme)

    def test_native_firefox_cloud_and_startup_resources_exist(self):
        self.assertIn("experiments", module.COPY_EXTENSION_DIRS)
        self.assertTrue((module.EXTENSION_SOURCE / "experiments/schleimNative/schema.json").is_file())
        self.assertTrue((module.EXTENSION_SOURCE / "experiments/schleimNative/parent.js").is_file())
        self.assertTrue((module.EXTENSION_SOURCE / "scripts/native-firefox-startup.js").is_file())
        account = (module.EXTENSION_SOURCE / "scripts/schleim-account.js").read_text(encoding="utf-8")
        startup = (module.EXTENSION_SOURCE / "scripts/native-firefox-startup.js").read_text(encoding="utf-8")
        self.assertIn("browser.tabs.onCreated.addListener", startup)
        self.assertIn("browser.runtime.onStartup.addListener", startup)
        self.assertIn("schleim-browser/profile-v1.enc", account)
        self.assertIn("const NATIVE_KDF_ITERATIONS = 180000;", account)
        self.assertIn("nativeCreateAndroidProfileZip", account)
        self.assertIn("nativeReadAndroidProfileZip", account)
        self.assertIn("browser_bookmarks", account)
        self.assertIn("saved_open_tabs", account)
        self.assertIn("windowsExtensions:[]", account)
        self.assertNotIn("firefox-native-v1.enc", account)
        self.assertIn("data-ssos-native-save", account)
        self.assertIn("data-ssos-native-restore", account)
        self.assertIn("data-ssos-native-sync", account)
        # Desktop Firefox and Fenix use separate native transports behind
        # the same profile export/import contract.
        self.assertIn("async function nativeGetPasswords()", account)
        self.assertIn("typeof nativeApi?.getPasswords === 'function'", account)
        self.assertIn("browser.runtime.sendNativeMessage('browser', { action: 'passwords.get' })", account)
        self.assertIn("async function nativeMergePasswords(entries)", account)
        self.assertIn("action: 'passwords.merge'", account)
        self.assertNotIn("browser.cookies.getAllCookieStores()", account)
        self.assertIn("browser.bookmarks.getTree()", account)
        self.assertIn("browser.history.search", account)
        self.assertIn("browser.tabs.query", account)
        self.assertIn("nativeSyncWarning", account)
        self.assertNotIn("browser.cookies.getAllCookieStores()", account)
        native_api = (module.EXTENSION_SOURCE / "experiments/schleimNative/parent.js").read_text(encoding="utf-8")
        for method in ("getAllLoginsAsync", "addLoginAsync", "modifyLoginAsync"):
            self.assertIn(method, native_api)
        self.assertIn("nsILoginMetaInfo", native_api)
        self.assertIn("timePasswordChanged", native_api)

    def test_native_browser_maintenance_download_uses_firefox_download_manager(self):
        maintenance = (module.EXTENSION_SOURCE / "scripts/native-browser-maintenance.js").read_text(encoding="utf-8")
        self.assertIn("!release.prerelease", maintenance)
        self.assertIn("globalThis.browser?.downloads", maintenance)
        self.assertIn("downloads.download({", maintenance)
        self.assertIn("conflictAction: 'uniquify'", maintenance)
        self.assertIn("asset.content_type === 'application/octet-stream'", maintenance)
        self.assertIn("Schleim-Browser-Windows-x64-Installer.exe", maintenance)

    def test_firefox_media_upload_uses_direct_upload_path(self):
        source = (module.ROOT / "extension/scripts/schleim-photos-cloud.js").read_text(encoding="utf-8")
        self.assertIn("schleim-os-firefox@schneckeschneck.de", source)
        self.assertIn("addonId==='schleim-os-firefox@schneckeschneck.de'", source)
        self.assertIn("if (usesInlineUploadMode())", source)

    def test_firefox_profile_bootstrap_uses_desktop_backup_compatibility(self):
        bootstrap = (module.ROOT / "extension/scripts/profile-bootstrap.js").read_text(encoding="utf-8")
        self.assertIn("schleim-os-firefox@schneckeschneck.de", bootstrap)
        self.assertIn("managed: false, desktop: true, nativeFirefox: true", bootstrap)

    def test_firefox_vpn_action_does_not_show_android_only_message(self):
        app = (module.ROOT / "extension/scripts/app.js").read_text(encoding="utf-8")
        self.assertIn("Die Schleim-VPN-Steuerung ist in diesem nativen Firefox-Fork noch nicht integriert.", app)


class NativePreferencesPaneIntegrationTest(unittest.TestCase):
    def test_native_account_preferences_script_is_staged_and_referenced(self):
        with tempfile.TemporaryDirectory() as temp:
            source = Path(temp)
            preferences = source / "browser/components/preferences/preferences.xhtml"
            main_include = source / "browser/components/preferences/main.inc.xhtml"
            chrome_jar = source / "browser/components/preferences/jar.mn"
            fluent = source / "browser/locales/en-US/browser/preferences/preferences.ftl"

            for path in (preferences, main_include, chrome_jar, fluent):
                path.parent.mkdir(parents=True, exist_ok=True)

            preferences.write_text(
                '<meta content="default-src chrome:;">\\n'
                '      <html:hr class="nav-separator" id="nav-separator" role="presentation" />\\n',
                encoding="utf-8",
            )
            main_include.write_text(
                '<script src="chrome://browser/content/preferences/main.js"/>\\n',
                encoding="utf-8",
            )
            chrome_jar.write_text(
                '   content/browser/preferences/main.js\\n',
                encoding="utf-8",
            )
            fluent.write_text("preferences-test = Preferences\\n", encoding="utf-8")

            module.apply_schleim_preferences(source)

            staged_script = source / "browser/components/preferences/schleim-account.js"
            self.assertTrue(staged_script.is_file())
            self.assertEqual(
                staged_script.read_text(encoding="utf-8"),
                module.PREFERENCES_SCRIPT_SOURCE.read_text(encoding="utf-8"),
            )
            self.assertIn(
                '<script src="chrome://browser/content/preferences/schleim-account.js"/>',
                main_include.read_text(encoding="utf-8"),
            )
            self.assertIn(
                "content/browser/preferences/schleim-account.js",
                chrome_jar.read_text(encoding="utf-8"),
            )
            preferences_text = preferences.read_text(encoding="utf-8")
            self.assertIn('id="category-schleim-account"', preferences_text)
            self.assertIn("frame-src chrome: moz-extension:;", preferences_text)
            self.assertIn('id="schleimAccountFrameError"', main_include.read_text(encoding="utf-8"))
            self.assertIn("addonManager.getAddonByID", staged_script.read_text(encoding="utf-8"))
            self.assertIn("pages/account-preferences.html", staged_script.read_text(encoding="utf-8"))




class PortableWorkflowRegressionTest(unittest.TestCase):
    def test_powershell_nsis_smoke_test_uses_nsis_define_options(self):
        workflow = (module.ROOT / ".github/workflows/native-firefox-build.yml").read_text(encoding="utf-8")
        step = workflow.split("- name: Test portable EXE extraction and adjacent profile", 1)[1].split(
            "- name: Upload native Schleim Firefox package", 1
        )[0]
        invocation = step.split("& $compiler", 1)[1].split("if ($LASTEXITCODE", 1)[0]
        self.assertIn('"-DBROWSER_DIR=$payload"', invocation)
        self.assertIn('"-DOUTPUT_FILE=$portableExe"', invocation)
        self.assertIn("'-DPORTABLE_BUILD_ID=portable-smoke-test'", invocation)
        self.assertIn("'-DPORTABLE_TESTMODE=1'", invocation)
        self.assertNotIn("'/D", invocation)
        self.assertNotIn('"/D', invocation)
        self.assertNotIn("'/V2'", invocation)
        self.assertNotIn('" /V2 "', invocation)


if __name__ == "__main__":
    unittest.main()
