"""Native Safari onboarding and UI regression checks."""
import json
import unittest
from pathlib import Path
SITE = Path(__file__).resolve().parent.parent / "site"

class HomeScreenTests(unittest.TestCase):
    def test_native_onboarding(self):
        html = (SITE / "index.html").read_text()
        self.assertIn('id="quiet-app" hidden', html)
        self.assertIn("Add to Home Screen", html)
        self.assertIn("Open as Web App", html)
        self.assertNotIn("Quiet-Web-Clip.mobileconfig", html)
        self.assertFalse((SITE / "profiles/Quiet-Web-Clip.mobileconfig").exists())
        self.assertLess(html.index('src="launch.js"'), html.index('src="app.js"'))
        gate = (SITE / "launch.js").read_text()
        self.assertIn("navigator.standalone === true", gate)
        self.assertIn("(display-mode: standalone)", gate)
        self.assertIn("QuietLaunch.isStandalone()", (SITE / "app.js").read_text())
        self.assertEqual(json.loads((SITE / "manifest.webmanifest").read_text())["display"], "standalone")

    def test_dark_default_and_wave(self):
        self.assertIn('readPref(THEME_KEY, "dark")', (SITE / "app.js").read_text())
        self.assertTrue((SITE / "icons/quiet.svg").exists())
