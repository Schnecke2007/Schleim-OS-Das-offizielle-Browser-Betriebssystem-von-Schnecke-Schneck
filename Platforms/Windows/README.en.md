# Schleim Browser for Windows

**Development status – no release build yet**

The Windows edition is being migrated to an independently branded Firefox source build. Its active startup interface is a native .NET 10 Windows Forms application. It launches the bundled Firefox desktop runtime as a separate process. Web pages and the browser UI therefore run in Firefox itself, not in Electron, Chromium or WebView2.

**Important:** The native launcher and Firefox source-build configuration are in the repository. A complete Firefox source build for x64 and ARM64, package integration and end-to-end testing have not yet been demonstrated. No new Windows installer or portable release is available.

## Current architecture

- **Windows:** native .NET launcher plus independently branded Firefox source build (Gecko)
- **Android:** the existing Android app continues to use GeckoView
- **Branding:** the product name “Schleim Browser”, custom brand assets and the Schleim color scheme
- **Extensions:** Firefox Desktop provides its native WebExtension/add-on manager. The existing Schleim OS Chromium extension is not automatically compatible with Firefox and needs a separate compatibility review and adaptation.
- **License:** Firefox source code is under MPL 2.0; distribution packages must document license notices and the corresponding source revision.

## Implemented scaffolding

- Native profile manager with isolated local Firefox profile directories
- Create and delete profiles, including the last profile
- Temporary private guest launch with cleanup
- First-run consent for the Schleim design; declining closes the launcher. No automatic self-uninstall is performed.
- Pinned Mozilla Firefox source revision
- Independent Firefox branding configuration, product strings and icon generator
- Schleim color theme for Firefox's native browser UI
- Separate Windows x64 and Windows ARM64 build configurations
- Windows CI compiles the native launcher for both target architectures. It does not yet build the full Firefox engine.

## Not yet ported or verified

The former Windows Electron features have not automatically migrated to the native launcher. The following remain open:

- Schleim Account, GitHub Device Flow and SchleimCloud sync/restore
- Shared Android/Windows backup
- Local password manager and Windows DPAPI integration
- WireGuard profile management and VPN control
- HTTP/HTTPS default-browser registration and Windows notifications
- Complete installer and portable packages
- Compatibility of the Schleim OS extension with Firefox Desktop and GeckoView

Legacy Electron source files remain in the repository temporarily as inactive code. The active Windows package and new Windows CI do not use them. The old automatic Windows release pipeline is disabled so that a Chromium-based package is not accidentally published as the new fork.

## Build requirements

Mozilla documents Windows x64 as a supported Windows build host. Windows x64 and Windows ARM64 are Firefox target architectures; both targets must be built from a supported x64 host. Mozilla lists 40 GB free disk space as a minimum and recommends 8 GB RAM or more.

- Windows 10/11 x64
- MozillaBuild, following the [official Firefox Windows build guide](https://firefox-source-docs.mozilla.org/setup/windows_build.html)
- Git and Python
- .NET 10 SDK
- Enough free disk space for the full Firefox source build

## Prepare the Firefox source build

From the repository root in PowerShell:

```powershell
./Platforms/Windows/firefox-fork/prepare-source.ps1 -Architecture x64
# For ARM64:
./Platforms/Windows/firefox-fork/prepare-source.ps1 -Architecture arm64
```

Then open the MozillaBuild shell, change into the prepared Firefox source directory and configure the build environment first:

```bash
./mach bootstrap
```

Choose Firefox for Desktop in the interactive setup and review the license terms. Return to the repository root and run:

```bash
./Platforms/Windows/firefox-fork/build-firefox.sh x64
# or:
./Platforms/Windows/firefox-fork/build-firefox.sh arm64
```

The script runs `mach configure`, `mach build` and `mach package`, then stages the Firefox runtime under `Platforms/Windows/vendor/firefox`. The pinned Mozilla source revision is recorded in `firefox-fork/source-revision.txt`.

## Compile the native launcher

After staging the Firefox runtime:

```powershell
dotnet publish ./Platforms/Windows/NativeLauncher/SchleimBrowser.Launcher.csproj -c Release -r win-x64 --self-contained true -o ./Platforms/Windows/dist/x64
dotnet publish ./Platforms/Windows/NativeLauncher/SchleimBrowser.Launcher.csproj -c Release -r win-arm64 --self-contained true -o ./Platforms/Windows/dist/arm64
```

The launcher expects the Firefox runtime in a `Firefox` subfolder beside `SchleimBrowser.exe`. The project copies it from `Platforms/Windows/vendor/firefox` when a source build has been staged there.

## Validation and release status

Current CI validates the native launcher for x64 and ARM64 and runs the existing Node helper tests. It does not yet prove a successful Firefox source build or a complete browser distribution. The Windows release workflow therefore remains intentionally disabled until both engine targets, extensions, profiles, installation, portable mode and MPL notices are tested.
