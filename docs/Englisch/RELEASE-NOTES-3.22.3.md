# Schleim OS 3.22.3

This coordinated release updates all three Schleim OS editions and the shared update catalog.

## Changes

- **Windows 0.1.6:** The browser window now remains visible when opening a profile or continuing as a guest. Updated x64 and ARM64 installers and portable builds are included.
- **Shared update checks:** The Extension, Android and Windows apps read their version and download information from `Updates/manifest.json`. Windows checks at startup and periodically; Android checks at startup; the Extension checks automatically when its update center opens.
- **Android Alpha 34:** The app verifies the APK checksum before installation. Android remains a separate app and requires confirmation from Android's installer.
- **Extension 3.22.1:** The update center uses the shared version catalog and checks automatically when opened.
- **New extension details:** Release packages include the updated original Extension and maintained project templates.

## Windows downloads

- [Windows x64 installer](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.6-x64-Installer.exe)
- [Windows ARM64 installer](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.6-arm64-Installer.exe)
- [Windows x64 portable build](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.6-x64-Portable.exe)
- [Windows ARM64 portable build](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.6-arm64-Portable.exe)
- [Shared update catalog](../../Updates/manifest.json)

The Windows browser opens an available installer for confirmation. It never installs updates silently. Android installations still require confirmation from Android's installer.
