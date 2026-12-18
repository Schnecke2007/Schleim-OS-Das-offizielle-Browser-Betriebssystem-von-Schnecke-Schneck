#!/usr/bin/env python3
"""Static safety checks for the native Windows portable launcher."""
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
SCRIPT = ROOT / "portable-launcher.nsi"


class PortableLauncherTest(unittest.TestCase):
    def test_self_extractor_has_a_build_marker_and_adjacent_profile(self):
        source = SCRIPT.read_text(encoding="utf-8")
        self.assertIn('InstallDir "$EXEDIR\\Schleim-Browser-Portable"', source)
        self.assertIn('File /r "${BROWSER_DIR}\\*.*"', source)
        self.assertIn('ReadINIStr $R0 "$INSTDIR\\portable.ini" "Build" "ID"', source)
        self.assertIn('WriteINIStr "$INSTDIR\\portable.ini" "Build" "ID" "${PORTABLE_BUILD_ID}"', source)
        self.assertIn('CreateDirectory "$INSTDIR\\profile"', source)
        self.assertIn('-profile "$INSTDIR\\profile"', source)

    def test_release_build_requires_the_official_agb_license_page(self):
        source = SCRIPT.read_text(encoding="utf-8")
        self.assertIn('!include "MUI2.nsh"', source)
        self.assertIn('!insertmacro MUI_PAGE_LICENSE "${AGB_FILE}"', source)
        self.assertIn('Eine stille Ausführung ist deaktiviert.', source)

    def test_ci_can_extract_without_starting_the_browser(self):
        source = SCRIPT.read_text(encoding="utf-8")
        self.assertIn('"/extract-only"', source)
        self.assertIn('StrCmp $LaunchBrowser "0" extraction_complete', source)
        self.assertIn('Exec ', source)
        self.assertIn('!ifdef PORTABLE_TESTMODE', source)

    def test_compressor_is_configured_before_any_header_mutating_page_macro(self):
        source = SCRIPT.read_text(encoding="utf-8")
        compressor = source.index("SetCompressor /SOLID lzma")
        first_page_macro = source.index("!insertmacro MUI_PAGE_LICENSE")
        self.assertLess(compressor, first_page_macro)
        self.assertLess(compressor, source.index("!insertmacro MUI_PAGE_INSTFILES"))
        self.assertLess(compressor, source.index("SilentInstall silent"))

    def test_build_script_does_not_pass_msys_rewritten_slash_verbosity_switch(self):
        build_script = (ROOT / "build-windows.sh").read_text(encoding="utf-8")
        expected = '"$MAKENSIS" ' + chr(92) + '\n  "-DBROWSER_DIR='
        self.assertIn(expected, build_script)
        for define in ("BROWSER_DIR", "OUTPUT_FILE", "PORTABLE_BUILD_ID", "AGB_FILE"):
            self.assertIn(f'"-D{define}=', build_script)
        self.assertNotIn('"/D', build_script)
        self.assertNotIn('"$MAKENSIS" /V2', build_script)

    def test_profile_is_not_deleted_when_the_binary_is_updated(self):
        source = SCRIPT.read_text(encoding="utf-8")
        self.assertNotIn('RMDir /r "$INSTDIR"', source)
        self.assertNotIn('Delete "$INSTDIR\\profile', source)

    def test_agb_acceptance_page_precedes_extraction_page(self):
        source = SCRIPT.read_text(encoding="utf-8")
        license_page = source.index('!insertmacro MUI_PAGE_LICENSE "${AGB_FILE}"')
        extraction_page = source.index('!insertmacro MUI_PAGE_INSTFILES')
        self.assertLess(license_page, extraction_page)


if __name__ == "__main__":
    unittest.main()
