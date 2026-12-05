# Schleim Browser for Windows

**Schleim Browser for Windows 0.2.2** uses the installed **Mozilla Firefox** as its actual browser engine. Electron is used only for profile management and the separate Schleim Account windows. Web pages are rendered by a native Firefox process, not Chromium or an Electron WebView.

## Requirements

- Windows x64 or Windows ARM64
- Mozilla Firefox for Windows installed separately. Firefox is not bundled with the Schleim Browser installer.
- Optional: WireGuard for Windows for VPN features.

Download Firefox: https://www.mozilla.org/firefox/new/

## Windows packages

The GitHub Release workflow builds an installer and portable EXE for both architectures:

| Architecture | Installer | Portable edition |
|---|---|---|
| Windows x64 | Installer 0.2.2 | Portable EXE 0.2.2 |
| Windows ARM64 | Installer 0.2.2 | Portable EXE 0.2.2 |

After a successful build, packages are attached to [GitHub Releases](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest). Firefox must already be installed.

## Install and launch

Install Firefox from Mozilla, then start Schleim Browser. The manager locates Firefox and creates a dedicated profile directory for the selected Schleim profile. Select **Open Firefox** to launch the native Firefox process.

If Firefox is not found, the **Install Firefox** button opens Mozilla's official download page.

## Firefox and add-ons

Schleim Browser launches the actual Firefox desktop browser. Firefox's user interface, web platform and supported WebExtensions are therefore provided by Firefox itself.

The **Mozilla Add-ons** button opens https://addons.mozilla.org/firefox/ in Firefox. Install and manage add-ons there using Firefox's native flow. There is no Chromium XPI loader.

The existing Chromium Schleim OS extension is not automatically installed in Firefox. It uses Manifest V3 service workers and Chromium-specific APIs; a Firefox edition must be adapted, tested and published separately.

## Profiles

Each Schleim profile receives its own Firefox profile directory under the local application data. Firefox stores its own cookies, website data, bookmarks, history, saved logins, add-ons and settings there. Schleim Browser profiles stay isolated from each other.

Guest mode uses a temporary Firefox profile. It is removed after the Firefox process exits and its profile lock is released.

## Separate Schleim Account window

Choose **Schleim Account & Backup** in the manager. This is a separate desktop window, not the Cloud page embedded in the Schleim OS extension.

Sign in to the private schleim-os-cloud repository using GitHub Device Flow. Then set a Schleim Cloud password of at least 12 characters. The password is protected locally using Windows DPAPI and is never sent to GitHub.

### Shared Android/Windows browser backup

Windows now uses the exact same backup file and data format as Android: `schleim-browser/profile-v1.enc`. The ZIP contains `profile.json` with shared browser preferences, bookmarks, history, open tabs and saved Schleim password-vault entries. Encryption is identical: AES-256-GCM with PBKDF2-HMAC-SHA256, 180,000 iterations, a 16-byte salt and a 12-byte IV. Native Firefox profile databases, cookies and Firefox-internal add-on data are not part of Android's data model and are not included. WireGuard profiles remain separate under `schleim-browser/VPN/Server/*.conf.enc`. The old Firefox-only backup `schleim-browser/firefox-profile-v1.enc` is no longer written; existing copies remain untouched.

### VPN backup

WireGuard profiles are backed up separately as encrypted files at schleim-browser/VPN/Server/*.conf.enc. Restore imports new profiles and updates local profiles with the same name using the cloud copy. Active tunnels are disconnected before replacement.

### Other separate backup files

- `schleim-browser/firefox-profile-v1.enc` – any existing legacy Windows Firefox archive is left untouched.
- `schleim-os-backup.json` – Schleim OS start-page/extension settings remain separate.

## Windows settings

The **Show test notification** action sends a Windows notification through Electron. **Set as default browser** registers Schleim Browser for HTTP and HTTPS and opens Windows Default Apps. Select Schleim Browser for both protocols there. Windows 10/11 requires this explicit user confirmation; the application cannot silently change the protected default-app selection. Incoming web links are then forwarded to Firefox using the first/default Schleim profile.

## Security notes

- Use only a private GitHub repository owned by the signed-in account.
- Keep the Schleim Cloud password safe. Encrypted backups cannot be decrypted without it.
- Firefox does not need to be closed for this shared data backup. Native Firefox profile files are not included in the Android-compatible archive.
- Windows packages are not signed with a public code-signing certificate; SmartScreen may show a warning.

## Build from source

~~~powershell
cd Platforms/Windows
npm install
npm test
npm run dist:win
~~~
