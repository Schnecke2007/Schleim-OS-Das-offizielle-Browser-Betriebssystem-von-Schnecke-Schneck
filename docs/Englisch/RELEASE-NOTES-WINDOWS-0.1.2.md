# Schleim Browser for Windows 0.1.2

**Build date:** 30 November 2026  
**Latest successful build:** [GitHub Actions – build #103 (run 46436915151)](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/actions/runs/46436915151)  
**Status:** Successful for Windows x64 and ARM64

## Windows packages

The last completed CI build #103 completed both architecture jobs successfully. A newer run, build #114, is currently running: [view the current run](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/actions/runs/46441638254). Its results are still pending.

- Windows x64 – installer and portable EXE
- Windows ARM64 – installer and portable EXE

JavaScript syntax validation, Windows browser unit tests, packaging and EXE verification passed. Both ZIP artifacts were created on 30 November 2026 and are available until 30 December 2026.

## Changes and fixes

- Windows Browser 0.1.2 with the shared Schleim OS extension and a desktop-focused Electron/Chromium interface.
- Normalize tab URLs before storing them.
- Treat unsupported web schemes such as `javascript:` as search text instead of executing them.
- Profile-scoped password vault using Windows `safeStorage`/DPAPI: manual save, reveal, copy and delete.
- Encrypted WireGuard profile management with import from a local `.conf` file.
- Connect and disconnect through the installed WireGuard for Windows service; administrator rights may be required.
- CI verifies installer and portable EXE outputs for x64 and ARM64.

## Known limitations

This is a successful CI build, not yet a permanent GitHub Release. Before a public release, the packages should be tested on real Windows hardware. The files are not signed with a public code-signing certificate, so Windows SmartScreen may show a warning.

The Windows password vault supports manual save, reveal, copy and delete, but does not provide GeckoView autofill or Android device-lock integration. The Windows WireGuard tunnel routes system-wide according to `AllowedIPs`; it is not limited to the browser app. Android Keystore and Android `VpnService` are platform-specific integrations and have not been ported one-to-one.

## Download

Open the [successful build #103](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/actions/runs/46436915151) and download the ZIP for your architecture under **Artifacts**. Each ZIP contains an installer and a portable EXE.

## Verified state

Successful build #103 is based on commit `7c6e229` from 30 November 2026. The newer branch state is being checked in build #114, which has not completed yet. Both Windows architecture jobs in build #103 have completed successfully.
