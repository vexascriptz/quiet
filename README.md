# Quiet DNS

Quiet DNS sends your DNS lookups over an encrypted connection to AdGuard DNS, with the filtering you choose. It makes iPhone and Mac profiles that set this up, and it can point a WireGuard config at the same DNS.

## What's in the project

| Path | What it is |
|---|---|
| `site/` | The website: `index.html` (markup), `site.css` (design), `core.js` (profile builder), `app.js` (screens and settings). |
| `site/manifest.webmanifest`, `site/icons/` | Home-screen metadata and icons, so the site can be added to an iPhone's home screen. |
| `scripts/make_icons.py` | Regenerates the home-screen icons. |
| `quiet/` | The Python package and command line that build profiles and WireGuard configs. |
| `tests/` | Automated tests, including a check that the website and the command line build identical profiles. |
| `dist/` | Built profiles. Generated, not committed. |
| `docs/` | Guides: iPhone install, settings, WireGuard, security, and the audit report. |
| `CHANGELOG.md` | What changed in each version. |

## Quick start

Run these from the project folder. The code is tested with Python 3.13 and needs no packages beyond the standard library. The signing command also needs `openssl`.

```
python3 -m unittest discover -s tests          # run the tests
python3 -m quiet presets                       # build the four preset profiles into dist/
python3 -m quiet profile -o my.mobileconfig --adult --tls
python3 -m quiet wg my-tunnel.conf -o ~/Desktop/quiet-tunnel.conf
```

Open the public GitHub Pages site in Safari on iPhone or iPad. Use Share → Add to Home Screen, enable Open as Web App if shown, tap Add, then launch Quiet from the Home Screen. No separate configuration profile is required for the website.

## One entry on iPhone

Every Quiet DNS profile has the same name, identifier and UUID. Apple profile format version is always 1. Stable identifiers are used for replacement. A new download is meant to replace the entry already on the iPhone, so changing a setting, pausing and resuming all work on one entry. Removing it turns Quiet DNS off. This is the intended design. It hasn't been confirmed on a device yet.

## Status

**Checked here:**
- Automated tests cover: settings, profile structure, the pause rule, WireGuard rewriting, the command line, signing, the browser builder, and the home-screen assets.
- The browser builder matches the Python builder for all 64 combinations of settings.
- The previous release reported a headless Chromium run at phone and desktop widths: every screen fits, tiles and links navigate with focus moved to each screen's title, every toggle works, and the downloaded profiles (including the paused one) match the Python output.

**Not checked yet:**
- Installing on a real iPhone or Mac. Start with [docs/install-iphone.md](docs/install-iphone.md).
- Whether a new download updates the existing entry instead of adding one.
- Pausing. The paused profile is experimental.
- Signing with a real certificate. Only a throwaway test certificate was used.
- Importing the WireGuard output into the WireGuard app.
- How iOS combines a WireGuard tunnel's DNS with an installed DNS profile.

## Limits to know about

- **There is no one-tap switch in iPhone Settings.** Quiet DNS is on while its profile is installed. Pausing uses a paused profile, and removing the profile turns Quiet DNS off completely. A real switch needs an iOS app built with Apple's DNS Settings extension, which is not part of this project.
- **Artifact previews can't deliver the profile.** The artifact allowlist for downloads does not include `.mobileconfig`, so the profile has to come from a normal web host.
- **Local network names may stop resolving** while Quiet DNS is on, because the encrypted resolver can't see your network. See [docs/settings.md](docs/settings.md).

Quiet is not affiliated with AdGuard or Proton.

## Guided setup and verification

The Install screen links to a three-step installation checklist. Select iPhone/iPad or Mac, review and download the configuration, confirm installation in Settings, then check AdGuard's official DNS diagnostics. The checklist records manual confirmations only, in session storage; it is not an operating-system status indicator. Switching device or editing the configuration clears the checklist.

The download health check validates the hosted Standard profile's basic XML structure, endpoint and MIME type. It never claims to verify active system DNS. The troubleshooting section covers expired downloads, conflicting DNS configurations, filtering limits and service availability. Official instructions: https://support.apple.com/en-us/102400 and https://support.apple.com/guide/mac-help/mh35561/mac .

Real Apple-device installation, replacement and signed distribution still need verification.


## Home Screen onboarding
Quiet uses Safari's built-in Add to Home Screen flow, not a separate Web Clip profile. DNS is installed separately. Browser tabs see onboarding; standalone mode displays the dashboard. This is a UX gate, not OS-level enforcement. The default palette is black and forest green. The Safari visual is an illustration, not a captured screenshot. Physical device installation and download behavior remain unverified.
