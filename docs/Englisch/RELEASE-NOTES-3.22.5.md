# Schleim OS 3.22.5 – Firefox Browser Upgrade

Schleim OS 3.22.5 introduces the new native Schleim Browser for Windows. The browser is based on Mozilla Firefox 161.0.1 and Gecko.

## New native Schleim Browser for Windows

- **Firefox 161.0.1 / Gecko:** The browser engine is included in the Windows browser. A separate Firefox installation is not required.
- **Brown Schleim theme:** Browser toolbars, tabs, menus and other browser areas use the Schleim color scheme.
- **Schleim OS as the start page:** Schleim OS opens when the browser starts and in every new tab.
- **Schleim Account instead of Mozilla Account:** Mozilla Accounts and Firefox Sync are disabled. The built-in Schleim Account uses GitHub Device Flow. GitHub remains the external identity provider.
- **Encrypted Schleim Cloud:** Browser data can be encrypted, backed up, restored and manually reconciled between devices. Supported data includes bookmarks, history, cookies including Firefox containers, saved passwords and open HTTP/HTTPS tabs.
- **Clear synchronization limits:** Reconciliation is started manually and is not real-time. Private windows, cache, downloads and complete extension databases are not included. Deletions are not propagated to other devices.

## Windows downloads and compatibility

The native Firefox version in this release is available for **Windows x64**:

- [Windows x64 installer (EXE)](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-x64-Installer.exe)
- [Windows x64 distribution (ZIP)](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-x64.zip)

A native ARM64 package is not included in this release. The previous versioned Windows installers for the Electron manager are no longer offered as current downloads.

## Other platforms

- **Android 0.1.0-alpha34:** The existing Android app remains included.
- **Extension 3.22.1:** The existing browser extension remains included.
- The Android Studio template, Extension template and Windows template are also retained.

## Verification and known limits

GitHub Actions verified the native package and successfully started the Firefox executable with a version check. These automated checks do not replace a full visual desktop and real-world browsing test on a regular Windows PC.

Cloud backup is a manually started backup and restore process, not automatic real-time synchronization.

## Technical provenance

- Firefox version: **161.0.1**
- Native build verification: [GitHub Actions – build 47690570854](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/actions/runs/47690570854)
- Native browser source snapshot: [commit 7cbae8c293f7e6c9a46623acf7328dcd61006452](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/commit/7cbae8c293f7e6c9a46623acf7328dcd61006452)
