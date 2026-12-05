# Windows Browser Template

**Legacy template:** This folder is a neutral Electron/Chromium starter project. It is not the implementation used by the current Schleim Browser for Windows.

The current Schleim Browser Windows fork uses a native .NET launcher and a separately built, branded Firefox/Gecko runtime. Android continues to use GeckoView. For the Firefox-based architecture and build requirements, see [Windows Firefox template](../Windows-Firefox/README.md) and [the production Windows implementation](../../Platforms/Windows/README.md).

## Legacy Electron template

This starter project remains available for developers who explicitly want to build an Electron browser. It is independent of Schleim OS and contains no Schleim-OS Extension, account data or cloud integration.

## Requirements

- Windows 10 or later
- Node.js 24 and npm

## Run

```powershell
cd "Templates/Windows"
npm install
npm start
```

## Customize

1. Edit `app-config.json`: product name, app ID, version, start page and browser color.
2. Customize `browser.html` and `renderer.cjs`.
3. Adjust window size, security rules and navigation in `main.cjs`.
4. Update the product name and app ID in `package.json`.

## Build

```powershell
npm test
npm run dist:win
```

The x64 and ARM64 installers are written to `dist/`.

## Security

- Node integration is disabled; context isolation and sandboxing are enabled.
- Web pages run in a separate `WebContentsView`.
- Navigation accepts HTTP and HTTPS URLs only.
- New windows are not embedded; external links are passed to the default browser.
- Do not add credentials or private keys to this template.

This is a technical starter only. Before publishing a product, add update handling, privacy disclosures, permission review, signing and product-specific tests.
