# Schleim Browser for Windows

**Schleim Browser for Windows 0.1.6** is the installable desktop edition of Schleim OS. It is built with Electron and Chromium and loads the shared original extension from the `extension/` directory. The interface is designed for mouse, keyboard and desktop displays.

## Windows downloads

Choose the package that matches your PC's processor architecture. x64 is intended for most Intel and AMD PCs; ARM64 is for Windows devices with an ARM processor.

| Architecture | Installer | Portable edition |
|---|---|---|
| Windows x64 | [Download installer](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.6-x64-Installer.exe) | [Download portable EXE](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.6-x64-Portable.exe) |
| Windows ARM64 | [Download installer](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.6-arm64-Installer.exe) | [Download portable EXE](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.6-arm64-Portable.exe) |

All four files are part of the Windows publication in [GitHub Releases](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest). Installer files end in `-Installer.exe`; the versions that run without installation end in `-Portable.exe`.

## Install and launch

**Installer:** Download the installer for x64 or ARM64 and run the EXE. Follow the setup wizard and choose a different installation directory if needed. You can then launch Schleim Browser from the Start menu or desktop shortcut.

**Portable edition:** Download the portable EXE for your architecture and run it directly. No installation is required. Make sure to use the file matching your Windows device's architecture.

The packages are currently not signed with a public code-signing certificate. Windows SmartScreen may therefore display a warning on first launch. Before running the file, verify that it came from the official Schleim OS GitHub Release.

## Browser features

At startup and about every six hours afterward, the app checks the shared update catalog. If a newer Windows version is available, it opens the matching x64 or ARM64 installer on the GitHub Releases page. You confirm the download and installation; updates are never installed silently.

- Up to twelve separate local browser profiles and a guest mode with a temporary session.
- A separate Chromium session for each profile, with isolated cookies, website data and extension storage.
- Tabs, address and search bar, back, forward, reload and home.
- Per-profile bookmarks, history and saved tabs.
- Downloads with the Windows save dialog and an option to open the download location.
- Context menus for links, images and selected text.
- Printing through the Windows print dialog, PDF export, find-in-page, zoom and full-screen mode.
- Shared Schleim OS extension with home screen, Store, personalization, Schleim Account and photo/video cloud, where Electron supports the required extension APIs.

![Windows browser UI preview](../screenshots/windows-browser-overview.svg)

![Browser menu and cloud backup UI preview](../screenshots/windows-browser-menu-cloud.svg)

## Browser menu, bookmarks and extensions

The top browser bar contains the address field, navigation, profile and a shared browser menu. The second bar is reserved for bookmarks. Downloads, history, password manager, WireGuard VPN, extensions, cloud, find-in-page, printing, PDF export and update checks are grouped in the menu beside the profile button.

Under **Extensions**, choose a folder containing an unpacked Chromium extension and `manifest.json`. You can install, enable, disable or remove extensions. They are stored separately per browser profile. Electron does not support direct installation from the Chrome Web Store or `.crx` files. Not every Chrome extension or Chrome API is supported by Electron.

## Profiles, account and cloud

Each saved profile has its own Chromium storage area. Guest data is discarded when the guest window closes. Open **Browser menu → Schleim Cloud**, connect your GitHub account and use the same profile name and Schleim Cloud passphrase as on Android. The `schleim-os-cloud` repository must be private and owned by your account.

**Browser backup:** The user-triggered backup includes bookmarks, history, saved tabs and password-manager entries. It is encrypted with AES-256-GCM and PBKDF2-HMAC-SHA256 and stored at `schleim-browser/profile-v1.enc`. This is the same profile format used by the Android app. Windows-specific extensions are included as additional files in the encrypted backup; Android does not install these Chromium extensions and preserves existing Android XPI add-ons when restoring a Windows backup.

**VPN synchronization:** WireGuard profiles are encrypted and synchronized separately under `schleim-browser/VPN/Server/*.conf.enc`. Local profiles with the same name but different contents are not overwritten automatically; the sync reports a conflict.

The active tab is saved on each tab switch and immediately before a cloud backup. Synchronization is started manually and is not live synchronization of every website change. Cookies and active website sign-in sessions are not included in this backup.


## Settings and maintenance

Under **Browser menu → Settings**, you can switch desktop/mobile site mode, test a Windows notification, open Windows default-app settings and manually check for updates. Windows uses Windows network and app settings; Android-specific DNS-over-HTTPS and default-browser-role behavior are not identical.

When uninstalling, the uninstaller offers a maintenance prompt: **Yes** opens the repair installer, **No** checks for updates, and **Cancel** continues full removal. Repair and update check preserve local browser profiles and open the official installer.

## Password manager and WireGuard

The password manager stores entries separately per profile using Electron `safeStorage` and Windows DPAPI. Saving, revealing, copying and deleting entries are manual actions. GeckoView autofill and automatic saving from the Android app are not Windows features.

The WireGuard profile manager stores imported configuration profiles encrypted and can sync them with Android from the cloud panel. To connect, [WireGuard for Windows](https://www.wireguard.com/install/) must be installed. The Windows tunnel works system-wide according to `AllowedIPs`; it is not restricted to the browser. Administrator privileges may be required. This differs from Android's app-scoped `VpnService`.

## System requirements and platform differences

- Windows 10 or later.
- x64 or ARM64 processor; use the matching package.
- Android uses Mozilla GeckoView; Windows uses Electron and Chromium.
- Android Keystore biometrics, GeckoView autofill and app-scoped Android VPN routing are not one-to-one Windows features.
- Electron does not expose every Chrome extension API. Some extension capabilities may therefore behave differently across platforms.

## Development and local builds

Requirements: Windows 10 or later, Node.js 24 and npm.

```powershell
cd Platforms/Windows
npm install
npm test
npm start
```

Build installers and portable EXEs for both architectures:

```powershell
npm run dist:win
```

Build each package type separately:

```powershell
npm run dist:win:installer
npm run dist:win:portable
```

The generated files are written to `Platforms/Windows/dist/`. GitHub Actions checks syntax and unit tests, builds x64 and ARM64, and publishes the verified packages to GitHub Releases.

## Source code and template

- [Windows application and source code](../../Platforms/Windows/README.md)
- [Neutral Windows browser template for your own projects](../../Templates/Windows/README.md)
- [Main project](../../README.en.md)
- [Android app](ANDROID-BROWSER.md)
