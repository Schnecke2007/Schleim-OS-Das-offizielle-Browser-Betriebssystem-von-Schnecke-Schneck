# Schleim Browser for Windows 0.1.2

**Version:** 0.1.2  
**Platform:** Windows x64 and Windows ARM64

Schleim Browser 0.1.2 is the installable desktop edition of Schleim OS for Windows. A portable EXE is also available for both architectures.

## Downloads

| Architecture | Installer | Portable edition |
|---|---|---|
| Windows x64 | [Installer](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.2-x64-Installer.exe) | [Portable EXE](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.2-x64-Portable.exe) |
| Windows ARM64 | [Installer](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.2-arm64-Installer.exe) | [Portable EXE](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.2-arm64-Portable.exe) |

## Included features

- Electron/Chromium desktop browser using the shared Schleim OS extension.
- Up to twelve separate local profiles and a temporary guest mode.
- Tabs, address bar, bookmarks, history, saved tabs and downloads.
- Context menus, printing, PDF export, find-in-page, zoom and full-screen mode.
- Profile-scoped password vault using Electron `safeStorage` and Windows DPAPI. Entries are saved, revealed, copied and deleted manually.
- Encrypted WireGuard profile management for the installed WireGuard for Windows service.
- Windows x64 and ARM64 support.

## Installation and portable use

For a standard installation, run the installer EXE for your architecture and follow the setup wizard. The portable EXE can be run without installation. Make sure not to choose the package for a different processor architecture.

## Platform notes and known limitations

Windows uses Electron/Chromium; Android uses Mozilla GeckoView. Android Keystore biometrics, GeckoView autofill and app-scoped Android `VpnService` features do not have identical Windows equivalents. The Windows WireGuard tunnel is system-wide and routes according to `AllowedIPs`; administrator privileges may be required.

The Windows packages are not currently signed with a public code-signing certificate. Windows SmartScreen may therefore display a warning on first launch. Before running a file, verify that it came from the official GitHub Release.

## Documentation

[Windows guide](WINDOWS-BROWSER.md) · [Windows source code](../../Platforms/Windows/README.md) · [Windows template](../../Templates/Windows/README.md)
