# Schleim Browser for Windows

**Schleim Browser for Windows 0.2.3** displays websites in its own Schleim Browser window. The web view uses the Chromium engine bundled with Electron. Firefox or Chrome does not need to be installed separately.

GeckoView is an embedding of Gecko for Android apps and is not used as the Windows engine. Firefox-only extensions are not automatically compatible with Chromium/Electron.

## Requirements

- Windows x64 or Windows ARM64
- No separate browser installation required
- Optional: WireGuard for Windows for VPN features

## Windows packages

The GitHub Release workflow builds an installer and portable EXE for both architectures:

| Architecture | Installer | Portable edition |
|---|---|---|
| Windows x64 | Installer 0.2.3 | Portable EXE 0.2.3 |
| Windows ARM64 | Installer 0.2.3 | Portable EXE 0.2.3 |

After a successful build, packages are attached to [GitHub Releases](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest).

## Install and launch

Install Schleim Browser or run the portable EXE. On first launch, the profile picker appears. Selecting a profile opens the Schleim Browser window. No external Firefox window is launched.

The Chromium engine is included in the Electron package. No additional browser installation is required.

## Engine and extensions

The Windows edition uses Electron with its bundled Chromium web engine. Mozilla GeckoView is Android-specific and is not used here. Firefox-only XPI add-ons cannot be loaded unchanged. The app supports Chromium-compatible extensions using Manifest V2/V3 to the extent their APIs are supported by Electron.

The built-in Schleim OS extension is loaded from the packaged resources folder. If an Electron version does not fully support the extension, the regular browser window remains available and uses the hosted Schleim OS start page.

## Profiles

Each Schleim profile receives its own persistent Electron session. Cookies, website data and local browser data are isolated. Guest mode uses a non-persistent session that is removed when the window closes.

The last saved profile can also be deleted. Deleting a profile removes the local data associated with it.

## Schleim Account and Cloud

Open **Schleim Account** from the browser menu. The separate account window supports GitHub Device Flow for the private `schleim-os-cloud` repository, a cloud password protected locally with Windows DPAPI, and shared Android/Windows backups.

The shared backup is stored at `schleim-browser/profile-v1.enc`. It contains `profile.json` with browser preferences, bookmarks, history, open tabs and saved Schleim passwords. Encryption uses AES-256-GCM and PBKDF2-HMAC-SHA256 with 180,000 iterations. Native Firefox profile databases, cookies and Firefox-only add-on data are not part of this format. WireGuard profiles are encrypted separately.

## DNS note

The previous Firefox-specific DNS preferences are not used by the Chromium engine. The Windows edition does not set a system-wide DNS policy and currently uses the DNS resolver configured by Windows. An isolated NextDNS DoH integration for the Chromium engine needs to be built and tested separately.

## Windows settings

A test notification can be triggered from the browser menu. Default-browser registration opens Windows Default Apps; select Schleim Browser for HTTP and HTTPS there. Windows explicitly requires this confirmation.

## Security

- Use only a private GitHub repository owned by the signed-in account.
- Keep the Schleim Cloud password safe.
- Windows packages may not be signed with a public code-signing certificate and can trigger a SmartScreen warning.

## Build from source

~~~powershell
cd Platforms/Windows
npm install
npm test
npm run dist:win
~~~
