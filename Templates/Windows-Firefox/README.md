# Windows Firefox Browser Template

A starter structure and build guide for a Windows browser based on Mozilla Firefox Desktop/Gecko. It is separate from the legacy Electron template in `Templates/Windows`.

## Architecture

- Native Windows launcher: .NET 10 (WinForms).
- Browser engine and browser chrome: Firefox Desktop built from Mozilla source.
- Browser add-ons: Firefox WebExtensions packaged as XPI.
- Native integration: separate Native Messaging host.
- Android counterpart: GeckoView remains a separate Android application.

This template does not include Mozilla's Firefox source tree or prebuilt Firefox binaries. Fetch a pinned upstream revision during the build; do not commit generated engine binaries to this template.

## Recommended project layout

```text
Windows-Firefox/
├── README.md
├── source-revision.example.txt
├── mozconfig.win64.example
├── mozconfig.winarm64.example
└── branding/
    └── README.md
```

## Requirements

- Windows x64 build host (including when targeting ARM64)
- MozillaBuild matching the selected Firefox source revision
- Git with long-path support enabled
- Python and the packages required by Mozilla's Firefox build system
- .NET 10 SDK
- Adequate free disk space and RAM for a full Firefox source build

## Build outline

1. Choose and pin an exact upstream Firefox commit in `source-revision.txt`.
2. Verify the commit and the Firefox version before applying custom branding.
3. Keep Mozilla trademarks and official Firefox branding separate from your own product identity. Follow the Mozilla Public License and all applicable Mozilla trademark/distribution requirements.
4. Configure the target architecture with the appropriate mozconfig.
5. Build and package Firefox using Mozilla's documented `mach` workflow.
6. Build the WebExtension XPI and stage it in the Firefox distribution directory.
7. Publish the .NET launcher and Native Messaging host for the same architecture.
8. Test the packaged browser, extension loading, Native Messaging, installer and portable package before creating a release.
9. Publish SHA-256 checksums and retain the exact source revision and license notices.

## Important

- Do not describe a package as ready until a complete Firefox source build and package smoke test pass.
- Windows x64 and ARM64 require separate builds and separate validation.
- Never ship Mozilla's Firefox trademarks or official branding as if the fork were an official Mozilla release.
- The production Schleim Browser implementation and its pinned build scripts are in `Platforms/Windows/firefox-fork`.
