# Schleim Browser for Windows

**Development status – the Firefox fork, installer and portable packages are built through GitHub Actions.**

The Windows edition uses a native .NET 10 launcher and an independently branded Firefox source build. Pages, tabs, add-ons and browser chrome run in Firefox/Gecko. The active Windows runtime does not use Electron, Chromium or WebView2.

## Architecture

- **Windows:** Firefox Desktop built from Mozilla source with custom Schleim branding and the Gecko engine
- **Native UI:** .NET profile manager; Firefox provides tabs, address bar, add-on manager and browser chrome
- **Native Messaging:** separate Windows process for GitHub account, cloud, password vault and WireGuard
- **Android:** the existing Android app remains on GeckoView and is built/updated independently
- **Engine version:** read from `firefox-runtime.json` and displayed separately from the Schleim Extension version

## Implemented features

- Up to twelve local browser profiles with isolated Firefox profile directories
- Temporary private guest launch
- First-run consent; declining closes the browser. No automatic self-uninstall occurs.
- Independent product branding and a Schleim theme compiled into Firefox
- Native Firefox WebExtensions/XPI add-ons; the Schleim WebExtension is bundled under `distribution/extensions`
- GitHub device authorization and access to the private Schleim Cloud repository
- Shared cross-platform profile backup using PBKDF2-HMAC-SHA256 and AES-256-GCM
- Bookmark, history and tab backup; Firefox bookmarks are exported in an Android-compatible format
- DPAPI-protected local password manager with explicit save/fill actions on websites
- WireGuard configuration import, encrypted storage, connect, disconnect, remove, backup and restore
- Registration as a Windows default-browser option; the final selection is made in Windows Settings
- Windows test notification through the notification-area icon
- Portable data directory under `Data`

## Security and privacy

GitHub credentials, the cloud passphrase, local passwords and WireGuard configurations are encrypted by the Windows Native Host using DPAPI. Cross-device backups are additionally encrypted with the shared cloud passphrase. Use the same passphrase on all devices.

The local DPAPI store is bound to the Windows user account. Use the encrypted cloud backup when moving to another device. Cookies, active website sessions and operating-system secrets are not synchronized.

## Firefox source and build

- Upstream: https://github.com/mozilla-firefox/firefox
- Pinned Firefox version: **161.0.1**
- Source revision: see `firefox-fork/source-revision.txt`
- License notices and third-party notices are included in the staged runtime
- MozillaBuild: 4.2.1
- Windows x64 and ARM64 are separate targets built from a Windows x64 host

Local build on Windows 10/11 x64:

```powershell
# Check out the source, apply Schleim branding and configure mozconfig:
.\Platforms\Windows\firefox-fork\prepare-source.ps1 -Architecture x64

# Run MozillaBuild bootstrap, the matching Rust/Windows App SDK toolchain,
# the Firefox source build and package staging:
.\Platforms\Windows\firefox-fork\build-on-mozillabuild.ps1 -Architecture x64
```

For ARM64, run both commands with `-Architecture arm64`. The build script starts MozillaBuild itself, runs the non-interactive Firefox bootstrap and downloads the Windows App SDK toolchain matching the target architecture. No separate interactive bootstrap step is required.

The GitHub Actions pipeline creates for each architecture:
- a per-user Windows installer (EXE)
- a portable ZIP containing Firefox, the Schleim XPI, Native Host and launcher

A full Firefox source build requires much more disk space and build time than a normal .NET compile. The release is published only after both x64 and ARM64 builds and smoke tests succeed.

## CI validation

The fast Windows CI compiles the Native Host and launcher for x64 and ARM64 and checks Firefox extension JavaScript syntax. The full release pipeline also builds Firefox itself, verifies XPI loading in a headless test and tests the Native Messaging protocol.

## Not yet proven as a release

- complete Firefox source builds for both architectures
- installer and portable startup on real x64 and ARM64 devices
- end-to-end profile restore between a real Android app and the Windows fork
- WireGuard tunnel operation with an actual Windows WireGuard installation
- Firefox add-on behavior on common websites and all existing Schleim OS web apps

Automatic in-app updates for the Firefox engine are not active yet. The engine version is displayed separately; new engine builds are published as dedicated Firefox fork releases. The previous Electron implementation remains in the repository as inactive legacy code and is not included in the new Windows distribution.
