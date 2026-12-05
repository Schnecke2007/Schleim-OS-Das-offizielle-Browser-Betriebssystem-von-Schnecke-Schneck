# Schleim Browser for Windows

**Version 0.2.3 – standalone browser window with bundled web engine**

Schleim Browser for Windows opens websites in its own branded window, with the brown browser UI, tabs, address bar, bookmarks bar and profile management. Web content uses the Chromium engine shipped with Electron in the Windows packages. **You do not need to install Firefox or Chrome separately.**

GeckoView is the Android embedding of Gecko and is not used as the Windows engine. Firefox extensions that depend on Firefox-only APIs are therefore not automatically compatible.

## Requirements

- Windows x64 or Windows ARM64
- No separate browser installation is required.
- Optional: WireGuard for Windows for VPN tunnel features.

## Features

- Standalone Schleim Browser window with the bundled Chromium web engine
- Up to twelve isolated user profiles and a temporary guest session
- Tabs, navigation, address/search bar, saved tabs, bookmarks, history and downloads
- Separate Chromium sessions per profile, including cookies and website data
- Password manager encrypted locally through Windows DPAPI / Electron safeStorage
- Chromium-compatible extensions (Manifest V2/V3), imported as an extension folder or compatible package
- Separate Schleim Account window with GitHub Device Flow and private cloud backup
- Shared Android/Windows backup for preferences, bookmarks, history, tabs and saved Schleim passwords
- Encrypted WireGuard profile backup
- Windows test notification and HTTP/HTTPS default-browser registration
- Installer and portable EXE for x64 and ARM64

## Engine and extensions

The Windows app uses the Chromium web engine bundled with Electron. Web pages are rendered directly inside the Schleim Browser window; the app no longer launches an external Firefox process.

The Windows edition does not use GeckoView. Mozilla GeckoView is designed for Android apps. Firefox-only XPI extensions cannot be used unchanged as Windows browser extensions. Install only extensions compatible with Chromium and Electron. The existing Schleim OS Chromium extension can be loaded as a bundled extension where its APIs are supported by the Electron version.

## Profiles and guest mode

Each profile uses its own persistent Electron session and local data directory. Cookies, website data and browser data are isolated between profiles. Guest mode uses a non-persistent session and is removed when its window closes.

The last saved profile can also be deleted. A confirmation explains that the associated local profile data will be removed.

## Schleim Account and Cloud

Open **Schleim Account** from the browser menu. The separate account window supports:

1. Sign-in to the private `schleim-os-cloud` GitHub repository using the official GitHub Device Flow.
2. Setting a Schleim Cloud password (at least 12 characters). The password is protected locally through Windows DPAPI and is not sent to GitHub.
3. Backing up and restoring the shared Android/Windows browser profile.
4. Separately encrypting and restoring local WireGuard profiles.

Windows uses the shared Android backup format at `schleim-browser/profile-v1.enc`. It contains `profile.json` in a ZIP archive and is encrypted using AES-256-GCM and PBKDF2-HMAC-SHA256 (180,000 iterations). Native Firefox profile databases and Firefox cookies are not part of this shared data format.

## DNS note

The former Firefox-specific DNS preferences are not used by the Chromium engine. This Windows edition does not apply a system-wide DNS policy. The web engine currently uses the DNS resolution provided by Windows. An app-isolated NextDNS DoH integration needs to be implemented and tested separately.

## Windows settings

Under **Settings**, you can send a Windows test notification. **Set as default browser** registers Schleim Browser for HTTP and HTTPS and opens Windows Default Apps. Select Schleim Browser for both protocols. Windows 10/11 requires this explicit confirmation.

## Windows packages

The release workflow creates installer and portable EXE packages for x64 and ARM64. The web engine is included with the Electron app; no additional browser installation is needed.

After a successful build, packages are attached to [GitHub Releases](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest).

## Build from source

```powershell
cd Platforms/Windows
npm install
npm test
npm run dist:win
```

Installer and portable EXEs are written to `dist/`. GitHub Actions builds x64 and ARM64 separately.
