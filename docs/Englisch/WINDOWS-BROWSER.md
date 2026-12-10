# Schleim Browser for Windows

**Schleim OS 3.22.6 – native Firefox/Gecko browser for Windows x64.**

Schleim Browser is based on Mozilla Firefox 161.0.1. The Gecko browser engine is included; Firefox does not need to be installed separately.

## Downloads

- [Windows x64 installer (EXE)](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-x64-Installer.exe)
- [Windows x64 portable (EXE)](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-x64-Portable.exe)
- [Schleim OS releases](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest)

## Installation and portable use

The installer displays Schnecke Schneck's official terms and conditions before installation. Acceptance is required; silent installation without consent is blocked.

The portable EXE also displays the terms on first launch. After acceptance, it extracts the browser into a sibling folder named `Schleim-Browser-Portable`. The portable Firefox profile is stored in its `profile` subfolder. The application files are not extracted again when the build is unchanged. A newer build updates the browser files while preserving the existing profile.

To move the portable browser, move the EXE and the `Schleim-Browser-Portable` folder together. A separate Firefox installation is not required.

## Browser features

- Native Mozilla Firefox/Gecko engine.
- Brown browser theme based on `#251205`, with no light/dark switch.
- Schleim OS opens on browser startup and in every new tab.
- Mozilla Accounts and Firefox Sync are disabled.
- Schleim Account uses GitHub Device Flow for external sign-in.
- NextDNS-over-HTTPS is fixed by a locked enterprise policy and cannot be changed in the browser UI.
- The built-in legal section contains the supplied German, English and Dutch legal texts.

## Schleim Account and shared backup

Windows uses the same encrypted backup path, `schleim-browser/profile-v1.enc`, and the same shared profile format as Android. Encryption uses AES-256-GCM and PBKDF2-HMAC-SHA256 with 180,000 iterations.

Supported data includes bookmarks, history (up to 5,000 entries), saved passwords, regular open HTTP(S) tabs and supported profile preferences. The cloud password must be entered by the user on each device; it is not stored.

Reconciliation is started manually and is not real-time synchronization. Website cookies, active website sessions, private windows and complete Firefox profile databases are not part of the shared Windows/Android backup. Private windows, cache and downloads are not transferred.

## Known limitations

CI verifies the package and starts the Firefox executable to confirm its version. This does not replace a full visual desktop and real-world browsing test on a regular Windows PC. Windows binaries are not signed with a public code-signing certificate, so SmartScreen may display a warning.
