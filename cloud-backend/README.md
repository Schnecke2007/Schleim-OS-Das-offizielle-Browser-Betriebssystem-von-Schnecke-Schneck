# Schleim Cloud

Schleim Cloud uses the existing private GitHub repository `schleim-os-cloud` as its only data store. There is no separate cloud-storage provider.

## Architecture

- **Authentication:** GitHub App `Schleim OS Account` using GitHub Device Flow, handled by the existing extension account module.
- **Repository:** `<GitHub account>/schleim-os-cloud`; it must be private and owned by the authenticated account.
- **Cloud portal:** `site/cloud/index.html`; this page is embedded in the Schleim OS extension.
- **Secure portal bridge:** `extension/scripts/app.js` validates the iframe origin and proxies only the supported file operations.
- **GitHub API and token handling:** `extension/scripts/schleim-account.js`; the GitHub access token remains in the extension's local storage and is never sent to the hosted portal.
- **Photo/video library:** `extension/scripts/schleim-photos-cloud.js`.
- **Android profile sync:** `android/app/src/main/java/de/schneckeschneck/schleimos/BrowserCloudSync.kt`.

The hosted portal is not intended to be opened as a standalone website. It requires the authenticated extension bridge; the account is connected under **Einstellungen → Schleim-Konto**.

## Existing repository data

The portal does not move, overwrite, or recreate existing data:

- `schleim-os-backup.json` — Schleim OS settings backup.
- `schleim-browser/profile-v1.enc` — encrypted Android/browser profile backup.
- `Foto- und Video-Cloud/` — photos, videos, thumbnails and media index.
- `schleim-browser/VPN/Server/*.conf.enc` — encrypted VPN profile envelopes.

New general-purpose files are stored under `Schleim Cloud/Dateien/`. The portal lists, uploads, downloads and deletes files in that folder. Existing account backup/restore, photo/video management and Android synchronization continue to use their existing GitHub repository paths.

## Authentication and security

- The portal does not perform OAuth itself and does not receive GitHub tokens.
- The extension bridge accepts messages only from the official GitHub Pages origin and only from its Schleim Cloud iframe.
- The bridge exposes a limited set of operations: account state, repository overview, list files, upload files, download blobs and delete files.
- Uploads and deletes are restricted to `Schleim Cloud/Dateien/`; arbitrary repository paths cannot be supplied by the page.
- Before any operation, the extension requires an authenticated Schleim account and a private repository.
- Never put a GitHub App client secret, private key, or any other secret in browser code.
- The repository must remain private. Do not add public sharing or expose raw private repository files.
- GitHub Contents API uploads are limited by the portal to 50 MiB per file. GitHub is version-control storage, not unlimited object storage; deleted files can remain in repository history.

## Supabase and payments

The Schleim Cloud portal and its extension bridge do not use Supabase Auth, Supabase Storage, a Storage bucket, or Supabase Edge Functions. There is no separate storage provider, subscription, checkout, or payment activation in Schleim Cloud.
