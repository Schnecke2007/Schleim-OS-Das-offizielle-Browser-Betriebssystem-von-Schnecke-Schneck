# Schleim Browser for Windows 0.1.4

**Version:** 0.1.4 · **Prepared for the next Windows release**

## New and improved
- Schleim Cloud backup and restore using the Android-compatible profile format
- Active tab and desktop/mobile site mode are preserved in backups
- Encrypted WireGuard profiles sync through the shared cloud folder
- Install and manage unpacked Chromium extensions per profile
- Browser tools grouped in a menu beside the profile button; separate bookmarks bar
- Settings for desktop/mobile site mode, Windows default-app settings, test notification and update check
- Guest menu with private tab and exit-guest action
- Repair and update check options in the uninstaller prompt
- Android browser icon reused for the Windows app and portable build
- Repository layout and build workflows updated for `Platforms/`, `Templates/` and `Tools/Updates/`

## Compatibility
- Android and Windows share encrypted bookmarks, history, tabs, desktop mode and password-manager data.
- Windows Chromium extensions are not installed as Android GeckoView XPI add-ons; existing Android XPI add-ons are preserved when restoring a Windows backup.
- Direct Chrome Web Store and `.crx` installation are not supported; compatible unpacked Chromium extensions can be installed.

## Packages
After CI validation, Windows x64 and ARM64 will each be provided as an installer and portable EXE through the shared GitHub release.
