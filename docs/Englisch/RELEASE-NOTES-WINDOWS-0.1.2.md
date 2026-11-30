# Schleim Browser for Windows 0.1.2

**Version:** 0.1.2  
**Build date:** 30 November 2026  
**Verified Windows build:** [GitHub Actions #133](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/actions/runs/46446585501)  
**Build status:** Successful for x64 and ARM64

## Installers

| Windows architecture | Installer |
|---|---|
| x64 | `Schleim-Browser-Windows-0.1.2-x64-Installer.exe` |
| ARM64 | `Schleim-Browser-Windows-0.1.2-arm64-Installer.exe` |

Both architecture jobs successfully completed syntax validation, unit tests, installer packaging, EXE verification and artifact upload. The CI artifacts from build #133 are available until 30 December 2026. After this PR is merged into `main`, the Windows release workflow publishes the installers as permanent assets of the current GitHub Release.

## Features

- Electron/Chromium desktop browser using the shared Schleim OS extension.
- Separate local profiles and guest mode.
- Tabs, address bar, bookmarks, history, downloads, context menus, printing and PDF export.
- Profile-scoped password vault using Electron `safeStorage` and Windows DPAPI.
- Encrypted WireGuard profile management and connection through the installed WireGuard for Windows service.
- Windows x64 and ARM64 support.

## Platform notes and limitations

The Windows edition uses Electron/Chromium; Android uses Mozilla GeckoView. Android Keystore biometrics, GeckoView autofill and app-scoped Android `VpnService` features do not have identical Windows equivalents. The Windows WireGuard tunnel is system-wide and routes according to `AllowedIPs`; administrator privileges may be required.

The installers are not currently signed with a public code-signing certificate. Windows SmartScreen may therefore display a warning on first launch. Verify the file's origin and download it only from the official GitHub Release.

## Installation

Download the installer for your architecture, run the EXE and choose the installation directory. Schleim Browser will then be available from the Start menu and, if selected, the desktop.
