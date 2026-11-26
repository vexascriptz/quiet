"""Web Clip installer must remain separate from the DNS configuration."""
import plistlib
import unittest
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent / "site"

class WebClipTests(unittest.TestCase):
    def test_clip_is_removable_and_only_adds_icon(self):
        p = plistlib.loads((SITE / "profiles/Quiet-Web-Clip.mobileconfig").read_bytes())
        self.assertEqual(p["PayloadType"], "Configuration")
        self.assertEqual(p["PayloadVersion"], 1)
        self.assertFalse(p["PayloadRemovalDisallowed"])
        self.assertEqual(len(p["PayloadContent"]), 1)
        clip = p["PayloadContent"][0]
        self.assertEqual(clip["PayloadType"], "com.apple.webClip.managed")
        self.assertEqual(clip["PayloadVersion"], 1)
        self.assertTrue(clip["FullScreen"])
        self.assertTrue(clip["IsRemovable"])
        self.assertEqual(clip["URL"], "https://vexascriptz.github.io/quiet/site/")
        self.assertEqual(clip["Icon"], (SITE / "icons/apple-touch-icon.png").read_bytes())
        dns = plistlib.loads((SITE / "profiles/Quiet-DNS-Standard.mobileconfig").read_bytes())
        self.assertNotEqual(p["PayloadIdentifier"], dns["PayloadIdentifier"])
        self.assertNotEqual(p["PayloadUUID"], dns["PayloadUUID"])

    def test_default_page_exposes_installer_and_hides_dashboard(self):
        html = (SITE / "index.html").read_text()
        self.assertIn('id="clip-landing"', html)
        self.assertIn('id="quiet-app" hidden', html)
        self.assertIn('href="profiles/Quiet-Web-Clip.mobileconfig"', html)
        self.assertLess(html.index('src="webclip.js"'), html.index('src="app.js"'))
        gate = (SITE / "webclip.js").read_text()
        self.assertIn("navigator.standalone === true", gate)
        self.assertIn("(display-mode: standalone)", gate)
