# Schleim OS 3.22.6 – Release Notes

**Published:** 18 December 2026 · **Stable release** · not a prerelease  
**Native Windows browser source:** `4188a89a7024b8e2a55160b3c1131fe1a504e6a2`

## Native Windows edition

Schleim Browser for Windows is based on **Mozilla Firefox/Gecko 161.0.1**. The published native edition supports Windows x64 and includes the browser engine; a separate Firefox installation is not required.

- [Windows x64 installer (EXE)](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/download/v3.22.6/Schleim-Browser-Windows-x64-Installer.exe)
- [Windows x64 portable (EXE)](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/download/v3.22.6/Schleim-Browser-Windows-x64-Portable.exe)

Both launch paths display Schnecke Schneck's terms and require acceptance before installation or extraction.

### Portable edition

The portable EXE extracts the browser beside itself into `Schleim-Browser-Portable`. The Firefox profile is stored in its `profile` subfolder. Move the EXE and browser folder together. A separate Firefox installation is not required.

### Included features

- Schleim OS as the startup page and new-tab page.
- Brown browser theme.
- Fixed NextDNS-over-HTTPS policy.
- Built-in Schleim Account using GitHub Device Flow.
- Mozilla Accounts and Firefox Sync are disabled.
- Encrypted profile backup in the shared Android-compatible format. Backup and restore are started manually; there is no real-time synchronization.

The shared Windows/Android profile format supports bookmarks, history, saved passwords, regular open HTTP(S) tabs and supported profile settings. Cookies, active website sessions, private windows and complete Android XPI extension packages are not part of the shared backup.

## Components carried over unchanged

The Android app **0.1.0-alpha34**, browser extension and project templates were carried forward from the previous stable release. This release does not contain a new Android APK.

## CI verification

GitHub Actions successfully ran Firefox source integration, native script validation, the Windows x64 build, packaging and package verification. The portable EXE extraction and adjacent profile-folder test also passed, as did the application startup and version check. Release assets, the update manifest and SHA-256 checksums were generated and verified.

CI checks do not replace a full visual hands-on test on a normal Windows desktop.

## Known limitations

- No native ARM64 package is included in this release.
- Cloud reconciliation is manual, not real-time.
- Cookies, active website sessions and private windows are not transferred.
- The Chromium extension is not automatically installed in Firefox.
- Android Auto and Android Automotive OS are not supported yet. There is no in-car browser or Android Auto audio integration.

## Installation

1. Download the installer or portable EXE from the [GitHub release page](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/tag/v3.22.6).
2. Optionally verify the file using the [SHA-256 checksums](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/download/v3.22.6/Schleim-OS-SHA256SUMS.txt).
3. Read and accept the displayed terms.
4. For the portable edition, keep the EXE and `Schleim-Browser-Portable` folder together.

[Windows guide](WINDOWS-BROWSER.md) · [Android guide](ANDROID-BROWSER.md) · [Car integration status](CAR-INTEGRATION.md)