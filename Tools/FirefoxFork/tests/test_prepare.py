import importlib.util
import tempfile
import unittest
from pathlib import Path

SCRIPT = Path(__file__).resolve().parents[1] / "prepare-firefox-source.py"
spec = importlib.util.spec_from_file_location("prepare_firefox_source", SCRIPT)
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


class BrandingAssetsTest(unittest.TestCase):
    def test_icon_set_creates_valid_png_and_ico_files(self):
        from PIL import Image

        source_icon = module.ICON_SOURCE
        with tempfile.TemporaryDirectory() as temp:
            branding = Path(temp)
            for size in (16, 22, 24, 32, 48, 64, 128, 256):
                (branding / f"default{size}.png").write_bytes(b"placeholder")
            module.make_icon_set(source_icon, branding)
            for name in ("default16.png", "default256.png", "VisualElements_70.png", "VisualElements_150.png", "PrivateBrowsing_70.png", "PrivateBrowsing_150.png"):
                with Image.open(branding / name) as image:
                    image.verify()
            for name in ("firefox.ico", "firefox64.ico", "newtab.ico", "newwindow.ico", "pbmode.ico"):
                with Image.open(branding / name) as image:
                    self.assertEqual(image.format, "ICO")


if __name__ == "__main__":
    unittest.main()
