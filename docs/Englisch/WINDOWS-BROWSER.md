# Schleim Browser for Windows

**Development status – no new Windows release yet**

Schleim Browser for Windows is being migrated to an independently branded Firefox source build. The startup and profile interface is a native .NET 10 Windows Forms application. It launches Firefox as its own application window. Firefox/Gecko renders web pages. Electron, Chromium and WebView2 are not part of the new active Windows package.

## Architecture

- Windows: native .NET launcher plus Firefox source build
- Android: GeckoView remains unchanged
- Product name, strings and icons are built from the Schleim branding configuration
- Firefox extensions will be managed through Firefox's native add-on manager. The existing Schleim OS Chromium extension must be adapted and tested separately first.
- Firefox source is used under MPL 2.0; the distribution package will document the source revision and license notices.

## Implemented scaffolding

- Create, select and delete local profiles
- Separate Firefox profile directories
- Temporary private guest launch
- First-run consent dialog
- Schleim color theme is compiled into Firefox's native browser UI during the source build

## Still open

SchleimCloud sign-in and sync, shared Android/Windows backup, password manager, WireGuard, Windows default-browser registration, notifications, and installer/portable packages have not yet been ported to the native launcher or fully tested.

The old Electron files remain temporarily as inactive legacy source in the repository. The active package definition no longer uses them. The previous automatic release workflow is disabled.

## Build

Mozilla lists Windows x64 as a Tier-1 Windows build host and Windows ARM64 as a Firefox target. This project uses a Windows x64 host. The ARM64 cross-target configuration is present but must be verified by a complete source build before release. Requirements include Windows 10/11 x64, MozillaBuild, Git, Python, the .NET 10 SDK and at least 40 GB of free disk space.

Run from the repository root in PowerShell:

```powershell
./Platforms/Windows/firefox-fork/prepare-source.ps1 -Architecture x64
# or:
./Platforms/Windows/firefox-fork/prepare-source.ps1 -Architecture arm64
```

In the MozillaBuild shell, change into the prepared Firefox source directory and run `./mach bootstrap`. Choose Firefox for Desktop in the interactive setup and review the license terms. Return to the repository root, then run:

```bash
./Platforms/Windows/firefox-fork/build-firefox.sh x64
# or:
./Platforms/Windows/firefox-fork/build-firefox.sh arm64
```

Compile the native launcher after staging Firefox:

```powershell
dotnet publish ./Platforms/Windows/NativeLauncher/SchleimBrowser.Launcher.csproj -c Release -r win-x64 --self-contained true -o ./Platforms/Windows/dist/x64
dotnet publish ./Platforms/Windows/NativeLauncher/SchleimBrowser.Launcher.csproj -c Release -r win-arm64 --self-contained true -o ./Platforms/Windows/dist/arm64
```

## Release status

CI currently compiles the native launcher for x64 and ARM64. It does not yet build the full Firefox engine or create approved installers. Windows release remains disabled until source builds, extensions, profiles, installation, portable mode and MPL compliance are successfully verified.
