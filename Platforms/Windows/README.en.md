# Schleim Browser for Windows

**Version 0.2.3 – bundled Mozilla Firefox runtime**

Schleim Browser for Windows uses the official Mozilla Firefox desktop runtime bundled directly in the installer and portable EXE. Firefox starts in a dedicated Schleim profile and opens its native browser window. The Firefox interface receives the Schleim color scheme and branding through `userChrome.css`. **You do not need to install Firefox separately.**

Windows uses the full Firefox desktop runtime. GeckoView remains the engine used by the Android app. The Windows edition supports Firefox WebExtensions and XPI add-ons through Firefox's native extension manager.

## Requirements

- Windows x64 or Windows ARM64
- No separate browser installation is required.
- Optional: WireGuard for Windows for VPN tunnel features.

## Features

- Dedicated Schleim profiles using the bundled Mozilla Firefox desktop runtime
- Up to twelve isolated user profiles and a temporary guest session
- Tabs, navigation, address/search bar, saved tabs, bookmarks, history and downloads
- Separate Firefox profile directories per user profile, including cookies and website data
- Password manager encrypted locally through Windows DPAPI / Electron safeStorage
- Native Firefox WebExtensions and XPI add-ons through Firefox's extension manager
- Separate Schleim Account window with GitHub Device Flow and private cloud backup
- Shared Android/Windows backup for preferences, bookmarks, history, tabs and saved Schleim passwords
- Encrypted WireGuard profile backup
- Windows test notification and HTTP/HTTPS default-browser registration
- Installer and portable EXE for x64 and ARM64

## Engine and extensions

The Windows build downloads Firefox directly from Mozilla. The download is checked for a valid Mozilla code signature, installed to a temporary build directory and verified against the target architecture. The unmodified Firefox runtime is then shipped with Schleim Browser. At runtime, the bundled `firefox.exe` starts with a dedicated Firefox profile.

The Windows edition uses Firefox Desktop and supports its native add-on manager. Install and manage Firefox extensions through the official [Mozilla Add-ons catalog](https://addons.mozilla.org/firefox/). GeckoView remains exclusive to the Android app. The existing Schleim OS Chromium extension is not automatically compatible with Firefox; its APIs and manifest must be reviewed and adapted separately.

## Profiles and guest mode

Each profile uses its own Firefox profile directory. Cookies, website data, add-ons and Firefox preferences are isolated. Guest mode starts a temporary private Firefox profile; its temporary data is deleted after the session ends or at the next app launch.

The last saved profile can also be deleted. A confirmation explains that the associated local profile data will be removed.

## Schleim Account and Cloud

Open **Schleim Account** from the browser menu. The separate account window supports:

1. Sign-in to the private `schleim-os-cloud` GitHub repository using the official GitHub Device Flow.
2. Setting a Schleim Cloud password (at least 12 characters). The password is protected locally through Windows DPAPI and is not sent to GitHub.
3. Backing up and restoring the shared Android/Windows browser profile.
4. Separately encrypting and restoring local WireGuard profiles.

Windows uses the shared Android backup format at `schleim-browser/profile-v1.enc`. It contains `profile.json` in a ZIP archive and is encrypted using AES-256-GCM and PBKDF2-HMAC-SHA256 (180,000 iterations). Native Firefox profile databases and Firefox cookies are not part of this shared data format.

## DNS note

Each Firefox profile receives the same encrypted DNS configuration as the Android app. Firefox uses `network.trr.mode = 3` and the fixed DNS-over-HTTPS endpoint. The provider name is not displayed in the browser UI. This setting applies only to Firefox and does not change Windows system DNS settings.

## Windows settings

Under **Settings**, you can send a Windows test notification. **Set as default browser** registers Schleim Browser for HTTP and HTTPS and opens Windows Default Apps. Select Schleim Browser for both protocols. Windows 10/11 requires this explicit confirmation.

## Windows packages

The release workflow creates installer and portable EXE packages for x64 and ARM64. The full Firefox desktop runtime is embedded as an application resource in both packages. Electron is used for profile selection, settings and the Schleim Account window; web pages are rendered by Firefox.

After a successful build, packages are attached to [GitHub Releases](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest).

## Build from source

```powershell
cd Platforms/Windows
.\scripts\prepare-firefox.ps1 -Architecture x64
npm install
npm test
npm run dist:win
```

Installer and portable EXEs are written to `dist/`. GitHub Actions builds x64 and ARM64 separately.
