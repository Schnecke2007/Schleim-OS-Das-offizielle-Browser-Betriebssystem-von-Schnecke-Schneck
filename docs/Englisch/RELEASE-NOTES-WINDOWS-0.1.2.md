# Schleim Browser for Windows 0.1.2

**Build date:** 30 November 2026  
**Build:** [GitHub Actions 46424293958](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/actions/runs/46424293958)

## Windows packages

The CI build completed successfully for Windows x64 and ARM64. Each architecture has an installer and a portable EXE. Syntax validation, unit tests, packaging and EXE verification passed. Artifacts remain available until 30 December 2026.

## Changes

- Windows Browser 0.1.2 with updated profile and browser foundation.
- Normalize tab URLs before persistence.
- Treat unsupported schemes such as `javascript:` as search text instead of executing them.
- CI verifies installer and portable EXE outputs for x64 and ARM64.

## Limitations

This is a CI artifact, not a permanent GitHub Release. Test on real Windows hardware and review signing/SmartScreen before public release. Android Keystore, Android password manager and WireGuard/VpnService have not yet been fully ported as native Windows modules.

[Download the x64 and ARM64 artifacts from the successful build](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/actions/runs/46424293958).
