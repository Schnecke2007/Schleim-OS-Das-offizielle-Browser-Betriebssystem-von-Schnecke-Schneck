# Schleim Browser for Windows

**Version 0.2.0 – Firefox edition**

Schleim Browser for Windows manages isolated profiles and launches the installed Mozilla Firefox desktop browser with a dedicated Firefox profile. Web pages are rendered by the native Firefox process; Electron is used only for profile management and the separate Schleim Account window. Firefox must be installed separately from https://www.mozilla.org/firefox/new/.

## Features
- Up to twelve isolated Firefox profiles and a temporary guest session
- Tabs, navigation, address/search bar, saved tabs, bookmarks and history
- Bookmark bar below navigation; browser tools are grouped in the menu beside the profile button
- Per-profile password manager encrypted with Windows DPAPI through Electron `safeStorage`
- Downloads, Windows file dialogs, context menus, print, PDF export, find-in-page, zoom and full-screen
- Native Firefox WebExtensions and add-ons installed through the Mozilla Add-ons catalog
- Separate Schleim Account window for GitHub Device Flow, Firefox profile backup/restore and WireGuard VPN backup/restore
- Active tab selection is saved on tab switch and immediately before cloud backups
- Separate encrypted WireGuard profile synchronization
- Settings for desktop/mobile site mode, Windows default-app settings, test notification and update check
- Uninstaller maintenance prompt: open repair installer, check for updates or uninstall
- Android browser icon reused for the app window, installer and portable edition

## Cloud backup and restore
The Windows Firefox edition stores its full encrypted Firefox profile separately at `schleim-browser/firefox-profile-v1.enc`. The existing Android/legacy file `schleim-browser/profile-v1.enc` is not overwritten.

Firefox profile backups include Firefox settings, bookmarks, history, cookies, site storage, saved logins and installed add-ons, except caches and temporary data. Firefox must be fully closed before backup or restore. WireGuard profiles are stored separately as encrypted files under `schleim-browser/VPN/Server/*.conf.enc`.

The new Firefox backup does not overwrite the legacy Android browser backup or the separate Schleim OS extension/start-page settings file `schleim-os-backup.json`. The Firefox profile archive is limited to 44 MiB of profile data.

## Firefox add-ons
Open **Mozilla Add-ons** from the manager to visit https://addons.mozilla.org/firefox/ in Firefox. Install and manage add-ons through Firefox's native interface. The existing Chromium Schleim OS extension is not automatically installed in Firefox; it requires a separate Firefox port.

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
