# Windows Firefox Browser Template

A starter structure and build guide for a Windows browser based on Mozilla Firefox Desktop/Gecko. It is separate from the legacy Electron template in `Templates/Windows`.

## Architecture

- Native Windows launcher: .NET 10 (WinForms).
- Browser engine and browser chrome: Firefox Desktop/Gecko.
- Browser add-ons: Firefox WebExtensions packaged as XPI.
- Native integration: separate Native Messaging host.
- Android counterpart: GeckoView remains a separate Android application.

## Recommended build strategy

For branding, CSS, localization, WebExtension and image/resource changes, use Mozilla's documented Artifact Build mode. It downloads compatible precompiled native Firefox components from Mozilla CI and assembles local browser resources without recompiling the full C++/Rust engine.

Do not use artifact mode for C, C++, Rust, WebIDL or other changes that affect compiled native components. Those changes require a full source build on a sufficiently large, supported build host. Do not silently fall back from artifact mode to a full source compile on a small CI runner.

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
- Python and packages required by Mozilla's Firefox build system
- .NET 10 SDK
- Adequate free disk space for source checkout, artifact cache and package staging

## Build outline

1. Choose and pin an exact upstream Firefox commit.
2. Verify the commit and Firefox version before applying custom branding.
3. Keep Mozilla trademarks and official Firefox branding separate from your product identity. Follow the Mozilla Public License and applicable trademark/distribution requirements.
4. Enable `--enable-artifact-builds` in the mozconfig for branding/resource-only work.
5. Preflight compatible artifacts with `mach artifact install --verbose --no-tests`.
6. Build/package local resources, then create the WebExtension XPI.
7. Publish the .NET launcher and Native Messaging host for the same architecture.
8. Test the packaged browser, extension loading, Native Messaging, installer and portable package before a release.
9. Publish SHA-256 checksums and retain the exact source revision and Mozilla artifact provenance.

## Important

- An artifact build uses precompiled Mozilla engine components; do not describe it as a locally recompiled native Gecko fork.
- Windows x64 and ARM64 artifacts must both pass preflight and package tests.
- Never ship Mozilla trademarks or official branding as if the fork were an official Mozilla release.
- The production Schleim Browser implementation and pinned build scripts are in `Platforms/Windows/firefox-fork`.
