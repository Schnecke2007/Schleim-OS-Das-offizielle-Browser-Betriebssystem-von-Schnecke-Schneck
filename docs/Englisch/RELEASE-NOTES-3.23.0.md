# Schleim OS 3.23.0 – Firefox-based Schleim Browser for Windows

## New Windows browser engine

- The new Windows Schleim Browser is being built as an independently branded Firefox source fork using the Gecko engine.
- The active Windows edition uses a native .NET launcher and does not require a separately installed Firefox copy.
- The Schleim WebExtension is integrated as a Firefox XPI.
- Separate x64 and ARM64 packages will be published after both complete builds and package checks pass.
- Android remains on Mozilla GeckoView as a separate application.

## Browser features and integration

- Native Windows profile management with isolated Firefox profiles and guest mode.
- Native Messaging for Windows integration.
- Shared encrypted profile backup and restore between Android and Windows.
- Local password vault protected with Windows DPAPI.
- WireGuard profile management; WireGuard for Windows must be installed separately.
- Firefox engine version and source revision are reported separately from the Schleim OS version.

## Templates and documentation

- New Firefox-based Windows browser template under `Templates/Windows-Firefox`.
- The existing `Templates/Windows` remains available as an explicitly labelled Electron template.
- Windows guides and release information are being updated for the new architecture.

## Release status

These notes describe changes integrated into the development branch and the planned update. The complete Firefox source builds for Windows x64 and ARM64 and the installer/portable smoke tests must still pass. No Windows Firefox download is released yet. The previous Windows 0.2.x edition remains a separate legacy version.

## Migration notes

- Before switching from Windows 0.2.x, create an encrypted SchleimCloud backup in that version.
- Local cookies and active website sessions are not migrated.
- Cross-device restore requires the same cloud backup passphrase.
