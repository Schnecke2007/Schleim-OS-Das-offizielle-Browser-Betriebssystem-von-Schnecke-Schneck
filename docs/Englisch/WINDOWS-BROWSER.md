# Windows Browser – Schleim Browser

The Windows edition uses Electron with embedded Chromium. Android remains a separate GeckoView application.

Windows includes up to twelve separate browser profiles, guest mode, tabs, bookmarks, history, downloads, a password vault, WireGuard management, encrypted Schleim Cloud backup/restore, desktop/mobile page mode, notifications and Windows default-browser integration.

## Chromium Add-on Store

Open **Extensions** from the browser menu. The built-in store provides search and category links to the official Chrome Web Store, ZIP/unpacked-folder imports, and profile-scoped extension management.

Electron supports only a subset of Chrome extension APIs and loads unpacked extensions, not CRX packages. The store is therefore for discovery and search; installed add-ons must be compatible and supplied as a ZIP with a root \`manifest.json\` or as an unpacked folder. Review permissions before installing.

Android continues to use GeckoView and does not run Windows Chromium extensions. Shared browser data and encrypted cloud backups remain compatible where the profile formats overlap.

## Build

~~~powershell
cd Platforms/Windows
npm install
npm test
npm run dist:win
~~~
