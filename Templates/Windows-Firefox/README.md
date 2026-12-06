# Windows Firefox/Gecko Browser Template

This template describes the Windows packaging path used by Schleim Browser. It intentionally does not build Firefox from source.

## Architecture

- Native Windows launcher and profile manager: .NET 10 / WinForms.
- Browser engine: official Mozilla Firefox Desktop binaries (Gecko).
- Browser customization: Firefox WebExtension and per-profile userChrome.css.
- Native Windows integration: separate Native Messaging host.
- Android counterpart: GeckoView remains a separate Android application.

## Build approach

The workflow downloads the official Mozilla Firefox release installer for each Windows architecture (x64 and ARM64), verifies its Authenticode signature, extracts the payload using 7-Zip and checks the PE machine type. It then stages the Schleim extension and Windows integration components and creates the installer and portable ZIP.

The pipeline does not run mach bootstrap, mach artifact install, mach build or a local Gecko C++/Rust compilation. This avoids the previous source-build memory failures and removes the MozillaBuild dependency from CI.

## Important product distinction

The resulting distribution is a Schleim-branded Windows browser package using official, unmodified Mozilla Firefox binaries. It is not a locally compiled Gecko source fork. The Schleim identity and UI styling are provided by the native launcher, the bundled Firefox extension and profile-level browser chrome CSS.

Do not state that the Gecko engine was modified, locally compiled or rebuilt. Keep Mozilla's original executable signature and include the upstream SBOM and applicable third-party license metadata.

## Windows architectures

- x64 source: https://ftp.mozilla.org/pub/firefox/releases/<version>/win64/en-US/
- ARM64 source: https://ftp.mozilla.org/pub/firefox/releases/<version>/win64-aarch64/en-US/

Both installers are downloaded and extracted on the Windows x64 runner. The ARM64 executable is checked by its PE machine value; it is not launched on the x64 host. A real ARM64 startup test requires an ARM64 Windows device.

## Release requirements

- Both architectures pass installer signature and PE checks.
- Both .NET components publish for their matching runtime identifier.
- The x64 Firefox smoke test detects an active bundled Schleim WebExtension.
- Installer and portable ZIP exist for x64 and ARM64.
- SHA-256 checksums are generated.
- The release manifest clearly identifies the Mozilla binary-repackage model.
