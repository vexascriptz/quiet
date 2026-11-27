"""Visual onboarding and simplified dashboard regression checks."""
import re
import unittest
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent / "site"

class VisualSetupTests(unittest.TestCase):
    def test_webclip_gate_and_visual_steps(self):
        html = (SITE / "index.html").read_text()
        self.assertIn('id="quiet-app" hidden', html)
        self.assertIn('href="profiles/Quiet-Web-Clip.mobileconfig"', html)
        self.assertEqual(html.count('class="visual-step"'), 6)
        self.assertEqual(html.count('class="step-art"'), 6)
        self.assertIn("Illustrations, not captured screenshots", html)
        self.assertIn("https://support.apple.com/en-us/102400", html)
        self.assertIn('class="advanced-menu group"', html)
        ids = re.findall(r'\bid="([^"]+)"', html)
        self.assertEqual(len(ids), len(set(ids)))

    def test_advanced_defaults_and_download_gate(self):
        js = (SITE / "app.js").read_text()
        self.assertIn('readPref(KEYS_KEY, "0")', js)
        self.assertIn("QuietLaunch.isStandalone()", js)
        self.assertIn("QuietCore.profileXML(s, 1)", js)
