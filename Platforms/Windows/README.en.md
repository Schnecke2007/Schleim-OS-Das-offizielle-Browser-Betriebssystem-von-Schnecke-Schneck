# Schleim Browser for Windows

**Native Windows x64 build based on Mozilla Firefox 161.0.1 / Gecko.** The browser engine is bundled; a separate Firefox installation is not required.

## Downloads

- [Windows x64 installer (EXE)](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-x64-Installer.exe)
- [Windows x64 portable (EXE)](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-x64-Portable.exe)
- [Windows guide](../../docs/Englisch/WINDOWS-BROWSER.md)
- [Latest releases](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest)

## Installer

The installer displays Schnecke Schneck's terms and conditions before installation. Installation cannot continue until the user explicitly accepts them. Silent installations without acceptance are blocked.

## Portable EXE

The portable EXE also displays the terms on first launch. After acceptance, it extracts the browser into a sibling folder named `Schleim-Browser-Portable`. The Firefox profile is stored in its `profile` subfolder. Later starts reuse that folder; a newer build updates the application files while preserving the existing profile.

To move the portable browser, move the EXE and the `Schleim-Browser-Portable` folder together. A separate Firefox installation is not required.

## Browser features

- Locked NextDNS-over-HTTPS configuration.
- Brown Schleim theme without a light/dark switch.
- Schleim OS as the startup and new-tab page.
- Built-in Schleim Account using GitHub Device Flow.
- Encrypted, manually started browser backup using the Android-compatible profile format.

Cloud reconciliation is not automatic real-time synchronization. Supported shared profile data and backup limitations are documented in the [Windows guide](../../docs/Englisch/WINDOWS-BROWSER.md).

## Technical notes

The native edition is initially built for Windows x64. Windows binaries are not signed with a public code-signing certificate, so Windows SmartScreen may display a warning.
