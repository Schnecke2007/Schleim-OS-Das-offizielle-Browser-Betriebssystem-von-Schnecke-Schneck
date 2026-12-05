# Schleim Browser for Windows

**Version 0.2.2 – shared backup and Windows integration**

Schleim Browser for Windows manages isolated profiles and launches the installed Mozilla Firefox desktop browser with a dedicated Firefox profile. Web pages are rendered by the native Firefox process; Electron is used only for profile management and the separate Schleim Account window. Firefox must be installed separately from https://www.mozilla.org/firefox/new/.

## Features
- Up to twelve isolated Firefox profiles and a temporary guest session
- Tabs, navigation, address/search bar, saved tabs, bookmarks and history
- Bookmark bar below navigation; browser tools are grouped in the menu beside the profile button
- Per-profile password manager encrypted with Windows DPAPI through Electron `safeStorage`
- Downloads, Windows file dialogs, context menus, print, PDF export, find-in-page, zoom and full-screen
- Native Firefox WebExtensions and add-ons installed through the Mozilla Add-ons catalog
- Separate Schleim Account window for GitHub Device Flow, Android-compatible shared browser backup/restore and WireGuard VPN backup/restore
- Active tab selection is saved on tab switch and immediately before cloud backups
- Separate encrypted WireGuard profile synchronization
- Settings include a Windows test notification and registration as the HTTP/HTTPS default-browser candidate
- Incoming web links are passed to Firefox in the standard Schleim profile
- Windows 10/11 requires the user to confirm the final default-app selection in Settings
- Uninstaller maintenance prompt: open repair installer, check for updates or uninstall
- Android browser icon reused for the app window, installer and portable edition

## Cloud backup and restore
The Windows account window now uses the exact Android cloud format and the same path, `schleim-browser/profile-v1.enc` (profile-specific profiles use the same per-profile path convention as Android). The ZIP contains Android-compatible `profile.json` data and is encrypted with AES-256-GCM using PBKDF2-HMAC-SHA256 (180,000 iterations, 16-byte salt, 12-byte IV). Shared data includes browser preferences, bookmarks, history, open tabs and saved Schleim password-vault entries.

Native Firefox profile databases, cookies and Firefox-internal add-on data are not Android's profile model and are therefore not placed in this shared archive. WireGuard profiles remain separate encrypted files under `schleim-browser/VPN/Server/*.conf.enc`. The old Firefox-only file `schleim-browser/firefox-profile-v1.enc` is no longer written; existing copies are left untouched. The separate Schleim OS extension/start-page backup `schleim-os-backup.json` also remains unchanged.

## Windows settings

The **Test notification** action sends a Windows notification through Electron. **Set as default browser** registers Schleim Browser for the HTTP and HTTPS protocols and opens Windows Default Apps. Select Schleim Browser for both protocols there; Windows controls this final choice and the application cannot silently override it. Incoming links are forwarded to Firefox using the first/default Schleim profile.

## Firefox add-ons
Open **Mozilla Add-ons** from the manager to visit https://addons.mozilla.org/firefox/ in Firefox. Install and manage add-ons through Firefox's native interface. The existing Chromium Schleim OS extension is not automatically installed in Firefox; it requires a separate Firefox port.

## Windows downloads
| Architecture | Installer | Portable |
|---|---|---|
| x64 | [Installer 0.2.2](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.2.2-x64-Installer.exe) | [Portable 0.2.2](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.2.2-x64-Portable.exe) |
| ARM64 | [Installer 0.2.2](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.2.2-arm64-Installer.exe) | [Portable 0.2.2](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.2.2-arm64-Portable.exe) |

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
