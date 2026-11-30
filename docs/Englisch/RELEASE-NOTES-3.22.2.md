# Schleim OS 3.22.2 – Android Alpha 33

## Schleim VPN in the browser
- Native WireGuard integration directly in Schleim Browser; no separate VPN app.
- Browser-menu VPN screen with status, location selection, profile import and disconnect.
- The Free location list is loaded from the Schleim OS repository. It is a reference catalog, not a live Proton availability or load monitor.
- To connect, import a complete personal WireGuard .conf generated in your own Proton account. Profiles are stored locally encrypted with AES-GCM and Android Keystore.
- The tunnel is restricted to Schleim Browser. Other Android apps do not use it.
- Public templates contain no private key. The browser extension cannot start or control the native Android VPN tunnel.

## Universal APK
- One APK bundles GeckoView for ARMv7 (armeabi-v7a), ARM64 (arm64-v8a) and x86_64.
- 32-bit x86 is not supported because the pinned GeckoView build does not provide its native libraries.
- Minimum Android version remains Android 8.0 / API 26. Android 7 is not supported.

Proton VPN Free may assign server changes randomly and apply cooldowns. Proton's public server-list endpoint is not officially supported and has been shut down. The location catalog can only stay current when the repository catalog is maintained.

The fixed NextDNS resolver, brown UI, tabs, history, bookmarks, password manager and add-on features remain unchanged.


## Extension details
- Each add-on has a details view with the metadata and permissions GeckoView provides.
- Optional permissions can be managed individually where GeckoView supports them.
- The run-in-private-windows control appears only when the add-on and GeckoView allow it.

**Security:** Private WireGuard keys were removed from public server files. Because they were previously published, regenerate the affected keys with Proton.


## Release 3.22.2

This release republishes the current Schleim Browser Android build as Alpha 33 and refreshes the consolidated release packages. The Android APK, original Extension ZIP, browser/extension template archives and SHA-256 checksum file were rebuilt and verified by GitHub Actions. The feature notes above describe the bundled browser and extension functionality; the previous 3.22.0 release notes remain available for historical reference.

## Windows desktop edition 0.1.2

Schleim Browser for Windows is now available as an installable desktop edition. It uses Electron and Chromium and shares the Schleim OS extension with the other editions.

- Installer and portable EXE for Windows x64 and ARM64.
- Up to twelve separate profiles, guest mode, tabs, bookmarks, history and downloads.
- Per-profile password management protected by Windows.
- Encrypted WireGuard profile management for the installed WireGuard for Windows service.
- The portable build does not require installation.

**Downloads from release v3.22.2**
- [Windows x64 installer](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/download/v3.22.2/Schleim-Browser-Windows-0.1.2-x64-Installer.exe)
- [Windows ARM64 installer](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/download/v3.22.2/Schleim-Browser-Windows-0.1.2-arm64-Installer.exe)
- [Windows x64 portable build](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/download/v3.22.2/Schleim-Browser-Windows-0.1.2-x64-Portable.exe)
- [Windows ARM64 portable build](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/download/v3.22.2/Schleim-Browser-Windows-0.1.2-arm64-Portable.exe)
- [Neutral Windows browser template (ZIP)](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/download/v3.22.2/Schleim-Browser-Windows-Template.zip)

WireGuard for Windows must be installed to use WireGuard; administrator rights may be required depending on the configuration. See the [Windows guide](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/blob/main/docs/Englisch/WINDOWS-BROWSER.md).
