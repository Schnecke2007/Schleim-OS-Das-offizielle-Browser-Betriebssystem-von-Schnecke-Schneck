# Schleim Browser for Windows

**Development status – the new Firefox fork and download packages are being built and validated.**

Schleim Browser for Windows uses an independently branded Firefox source build. Its startup and profile interface is a native .NET 10 application. Firefox/Gecko renders all browser pages and chrome. Electron, Chromium and WebView2 are not part of the new active browser runtime.

## Features

- Local profiles, private guest launch and first-run consent
- Native Firefox WebExtensions and XPI add-ons; the Schleim extension is integrated into the Firefox source build
- GitHub device authorization and encrypted SchleimCloud profile backup
- Shared backup format with the Android app based on GeckoView
- Bookmark, history, tab and password backup
- Local password manager protected by Windows DPAPI, with explicit save/fill actions
- Import, connect, disconnect, remove, back up and restore WireGuard configurations
- Windows default-browser registration option and test notification
- Separate Firefox engine version display; Android continues to use GeckoView independently

## Security

The GitHub session, cloud passphrase, local password vault and WireGuard configurations are protected by the Native Host using DPAPI. Cross-device backups additionally use PBKDF2-HMAC-SHA256 and AES-256-GCM. Cookies and active website sessions are not synchronized.

**Migrating from Windows 0.2.x:** Local Electron profiles are not automatically copied into Firefox profiles. Create an encrypted cloud backup in the old version before switching, then restore it in the Firefox fork. Cookies and active sessions are not included.

Local DPAPI encryption is bound to the Windows user account. Use the encrypted cloud backup when moving to another device.

## Build and downloads

The Firefox source is pinned to version **161.0.1**. GitHub Actions builds Windows x64 and ARM64 packages from the same source revision. Each architecture produces an installer (EXE) and a portable ZIP.

The release is published only after the engine builds, Native Host and XPI smoke tests succeed. The previous Windows 0.2.x edition remains a separate Electron/Chromium legacy build and is not the new Firefox fork.

## Still open

- full source build and installer/portable validation on real x64 and ARM64 devices
- end-to-end cloud restore with the Android app
- real WireGuard tunnel tests
- automatic in-app Firefox engine updates; new engine builds are published separately for now

Android remains on GeckoView. The old Electron implementation remains only as inactive legacy source in the repository.
