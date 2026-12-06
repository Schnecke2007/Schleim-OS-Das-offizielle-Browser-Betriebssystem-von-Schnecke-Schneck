# Schleim Browser for Windows

**Version 0.2.3 – Chromium-based Windows edition**

The Windows application uses Electron with embedded Chromium. The Android app remains independent and continues to use GeckoView.

## Features

- Up to twelve isolated browser profiles and a temporary guest mode
- Tabs, navigation, address/search bar, saved tabs, bookmarks and history
- Downloads, context menus, printing, PDF export, page search, zoom and fullscreen
- Profile-scoped password vault using Windows DPAPI through Electron safeStorage
- WireGuard VPN management and encrypted profile synchronization
- Schleim Cloud using the Android-compatible encrypted profile format
- Chromium Add-on Store with search and categories from the official Chrome Web Store
- Install compatible Chromium extensions from ZIP packages or unpacked folders
- Enable, disable and remove extensions per browser profile
- Windows default-browser integration, notifications and update checks
- Installer and portable EXE for Windows x64 and ARM64

## Chromium Add-on Store

Open **Extensions** from the browser menu. The built-in store lets you search extensions, browse categories, open the official Chrome Web Store in a new tab and manage installed extensions.

Import accepts ZIP packages containing a root \`manifest.json\` or an unpacked extension folder. Extensions are installed only into the selected browser profile.

**Technical limitation:** Electron supports only a subset of the Chrome Extensions APIs and loads extensions only as unpacked folders. Direct CRX installation and full compatibility with every Chrome Web Store extension are not supported by Electron. The store therefore provides discovery and search; compatible ZIP/folder packages can be installed after reviewing the requested permissions. Extensions may access website data, so install only extensions from trusted sources.

## Schleim Cloud

Windows uses the same cloud file as Android:

\`schleim-browser/profile-v1.enc\`

The backup includes bookmarks, history, saved tabs, desktop mode, password-vault data and Windows extensions. Encryption uses the shared AES-256-GCM/PBKDF2 envelope. WireGuard profiles are synchronized separately.

Android remains on GeckoView. Windows Chromium extensions cannot automatically run as Android GeckoView add-ons.

## Build from source

From the repository root:

~~~powershell
cd Platforms/Windows
npm install
npm test
npm run dist:win
~~~

Installer and portable EXE files are created in \`dist/\`. GitHub Actions builds Windows x64 and ARM64 separately.
