# Schleim Browser – Windows app

Schleim Browser for Windows is the desktop edition of the shared Schleim OS project. It loads the same original extension from `extension/` as the Android app. The Windows shell is optimized for mouse, keyboard, large displays and desktop window management.

## Windows builds

The **Build Schleim Browser for Windows** GitHub Actions workflow creates two separate EXE files for each architecture:

| Architecture | Installer | Portable build |
|---|---|---|
| x64 | `Schleim-Browser-Windows-0.1.2-x64-Installer.exe` | `Schleim-Browser-Windows-0.1.2-x64-Portable.exe` |
| ARM64 | `Schleim-Browser-Windows-0.1.2-arm64-Installer.exe` | `Schleim-Browser-Windows-0.1.2-arm64-Portable.exe` |

**Last successful build (30 Nov 2026): x64 and ARM64, package version 0.1.1.** The current source branch contains version 0.1.2; run the Windows workflow again to build the current version. Both architecture jobs produce an installer and portable EXE. [Open the successful run and download the artifacts](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/actions/workflows/windows-browser.yml). Under **Artifacts**, choose `Schleim-Browser-Windows-x64` or `Schleim-Browser-Windows-arm64`. Each ZIP contains the installer and portable EXE for that architecture. CI artifacts have a limited retention period and are not a permanent release.

## Installation

**Installer:** Download the x64 or ARM64 ZIP, extract it and run the file ending in **Installer**. Choose the installation directory and launch Schleim Browser from the Start menu or desktop shortcut.

**Portable executable:** Download and extract the ZIP for your architecture, then run the file ending in **Portable**. No installation is required.

The executables are not currently signed with a public code-signing certificate. Windows SmartScreen may therefore display a warning on first launch. Verify that the file came from the official GitHub repository before running it.

## First launch and profiles

The profile picker appears on first launch. You can create a profile, open an existing profile, sign in through **Connect with Schleim Account**, or continue as a guest.

Each saved profile has its own Chromium session with separate cookies, website data and extension storage. Bookmarks, history and saved tabs are stored locally per profile. Up to twelve profiles can be managed. Deleting a profile requires confirmation and also removes its local browser data.

Guest mode uses a non-persistent session. Guest cookies, website storage, tabs, bookmarks and history are not saved as a permanent profile and are discarded when the window closes.

## Browser features

- Tabs with switching, closing and restored tabs
- Address bar with web search, back, forward, reload and home
- per-profile bookmarks and browsing history
- downloads with the Windows save dialog and open-location action
- context menus for links, images and selected text
- printing through the Windows print dialog and exporting a page to PDF
- find-in-page, zoom and full-screen mode
- the shared Schleim OS extension with its home screen, Store, personalization, Schleim Account and photo/video cloud, where supported by Electron's extension APIs

Key shortcuts: **Ctrl+T** (new tab), **Ctrl+W** (close tab), **Ctrl+F** (find in page), **Ctrl+D** (bookmark), **Ctrl+J** (downloads), **Ctrl+0** (reset zoom), **F5** (reload).

## Schleim Account and synchronization

For the shared Schleim OS settings backup, use the same GitHub account and the same profile name on Windows and Android. The default profile `Standard` keeps the existing backup path. Other profiles use a normalized profile-name folder in the private `schleim-os-cloud` repository.

Schleim OS settings are saved and restored explicitly in Schleim Account. This is not live synchronization of every open page. Bookmarks, history and local tabs in this Windows edition currently remain on the device. Website cookies and active website sign-in sessions are not uploaded to the cloud backup as unencrypted data.

## Differences from the Android app

Both apps use the same Schleim OS extension, but not the same browser engine: Android uses Mozilla GeckoView, while Windows uses Electron with Chromium. Not every browser feature is identical.

- The Android app includes Android Keystore storage, the Android password manager and Android WireGuard/VpnService integration. These Android-specific modules have not yet been ported to this Windows edition.
- The Windows browser uses Windows file dialogs, Windows printing and a desktop-oriented tab and tools bar.
- Electron does not implement every Chrome extension API. Some extension capabilities – especially native messaging, offscreen documents and background media features – may behave differently.

The Windows app is therefore a shared desktop edition of the Schleim OS interface, but it is not yet a full 1:1 port of every Android system integration.

## Development and local builds

Requirements: Node.js 24 and npm.

```powershell
cd windows-browser
npm install
npm test
npm start
```

Build both installer and portable EXE locally:

```powershell
npm run dist:win
```

Build each target separately:

```powershell
npm run dist:win:installer
npm run dist:win:portable
```

Files are written to `windows-browser/dist/`. GitHub Actions checks JavaScript syntax, runs Windows browser unit tests and builds both targets for x64 and ARM64.

## Privacy and troubleshooting

- Profiles are stored separately. Protect your Windows user account from people who should not access your browser profiles.
- The Windows edition does not synchronize cookies or active website sessions.
- If an extension feature fails, first check whether the page itself opens in a new tab. Some Chrome APIs are not fully provided by Electron.
- For SmartScreen warnings, verify the source of the executable. Do not install builds from unknown sources.

[Main project](../../README.en.md) · [Android app](ANDROID-BROWSER.md) · [GitHub project](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck)
