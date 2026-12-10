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
        self.assertIn('File /r "\${BROWSER_DIR}\\*.*"', source)
        self.assertIn('ReadINIStr $R0 "$INSTDIR\\portable.ini" "Build" "ID"', source)
        self.assertIn('WriteINIStr "$INSTDIR\\portable.ini" "Build" "ID" "\${PORTABLE_BUILD_ID}"', source)
        self.assertIn('CreateDirectory "$INSTDIR\\profile"', source)
        self.assertIn('-profile "$INSTDIR\\profile"', source)

    def test_ci_can_extract_without_starting_the_browser(self):
        source = SCRIPT.read_text(encoding="utf-8")
        self.assertIn('"/extract-only"', source)
        self.assertIn('StrCpy $LaunchBrowser "0"', source)
        self.assertIn('Exec ', source)

    def test_profile_is_not_deleted_when_the_binary_is_updated(self):
        source = SCRIPT.read_text(encoding="utf-8")
        self.assertNotIn('RMDir /r "$INSTDIR"', source)
        self.assertNotIn('Delete "$INSTDIR\\profile', source)


if __name__ == "__main__":
    unittest.main()
