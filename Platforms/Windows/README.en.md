# Schleim Browser for Windows

**Version 0.1.6 – current Windows release**

Schleim Browser is the Windows desktop edition of Schleim OS. It uses Electron and Chromium and loads the shared Schleim OS extension from the repository's `extension/` directory.

## Features
- Up to twelve isolated browser profiles and a temporary guest session
- Tabs, navigation, address/search bar, saved tabs, bookmarks and history
- Bookmark bar below navigation; browser tools are grouped in the menu beside the profile button
- Per-profile password manager encrypted with Windows DPAPI through Electron `safeStorage`
- Downloads, Windows file dialogs, context menus, print, PDF export, find-in-page, zoom and full-screen
- Install, enable, disable and remove compatible unpacked Chromium extensions per profile
- Encrypted Schleim Cloud backup and restore using the Android-compatible `schleim-browser-profile` format
- Active tab selection is saved on tab switch and immediately before cloud backups
- Separate encrypted WireGuard profile synchronization
- Settings for desktop/mobile site mode, Windows default-app settings, test notification and update check
- Uninstaller maintenance prompt: open repair installer, check for updates or uninstall
- Android browser icon reused for the app window, installer and portable edition

## Cloud backup and restore
Windows uses the same cloud file as Android: `schleim-browser/profile-v1.enc`.

The archive contains `profile.json` with Android-compatible fields for bookmarks, history, saved tabs, active tab, desktop mode and password-manager entries. The encryption envelope uses the shared AES-256-GCM/PBKDF2 format. WireGuard profiles sync separately under `schleim-browser/VPN/Server/*.conf.enc`.

Windows extensions are stored in an additional Windows-specific archive section. Android cannot install Chromium extensions as GeckoView XPI add-ons; when restoring a Windows backup, existing Android XPI add-ons are preserved.

## Extensions
Open **Extensions** from the browser menu and select a folder containing an unpacked compatible Chromium extension and `manifest.json`. Electron supports only the extension APIs it implements. Direct Chrome Web Store or `.crx` installation is not provided.

## Windows downloads
| Architecture | Installer | Portable |
|---|---|---|
| x64 | [Installer 0.1.6](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.6-x64-Installer.exe) | [Portable 0.1.6](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.6-x64-Portable.exe) |
| ARM64 | [Installer 0.1.6](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.6-arm64-Installer.exe) | [Portable 0.1.6](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.6-arm64-Portable.exe) |

Packages will be published through the shared GitHub release after validation. The portable edition does not require installation. Unsigned packages may trigger Windows SmartScreen.

## Build from source
From the repository root:

```powershell
cd Platforms/Windows
npm install
npm test
npm run dist:win
```

Installer and portable EXEs are written to `dist/`. The release workflow builds x64 and ARM64 separately.

## Documentation
- [Windows browser guide](../../docs/Englisch/WINDOWS-BROWSER.md)
- [German guide](../../docs/Deutsch/WINDOWS-BROWSER.md)
- [Dutch guide](../../docs/Niederländisch/WINDOWS-BROWSER.md)
- [Windows browser template](../../Templates/Windows/README.md)
