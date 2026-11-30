# Schleim Browser for Windows 0.1.2

**Build date:** 30 November 2026  
**Build:** [GitHub Actions 46424293958](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/actions/workflows/windows-browser.yml)

## Windows packages

The CI build completed successfully for Windows x64 and ARM64. Each architecture has an installer and a portable EXE. Syntax validation, unit tests, packaging and EXE verification passed. Artifacts remain available until 30 December 2026.

## Changes

- Windows Browser 0.1.2 with updated profile and browser foundation.
- Normalize tab URLs before persistence.
- Treat unsupported schemes such as `javascript:` as search text instead of executing them.
- CI verifies installer and portable EXE outputs for x64 and ARM64.

## Limitations

This is a CI artifact, not a permanent GitHub Release. Test on real Windows hardware and review signing/SmartScreen before public release. Android Keystore, Android password manager and WireGuard/VpnService have not yet been fully ported as native Windows modules.

[Download the x64 and ARM64 artifacts from the successful build](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/actions/workflows/windows-browser.yml).

## Windows modules in the current branch

- Profile-scoped password vault using Windows `safeStorage`/DPAPI: manual save, reveal, copy and delete.
- Encrypted WireGuard profile management with import from a local `.conf` file.
- Connect/disconnect through the installed WireGuard for Windows service; administrator rights may be required.
- Shared Schleim account shortcut opens the original extension account page.

These modules were added to the current branch and are being validated by the next CI run. Windows VPN routing is system-wide according to `AllowedIPs`, not limited to the browser app. Password autofill and Android device-lock integration are not included.
