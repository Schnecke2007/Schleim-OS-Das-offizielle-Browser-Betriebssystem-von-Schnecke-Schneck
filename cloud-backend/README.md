# Schleim Cloud

Schleim Cloud uses the existing private GitHub repository `schleim-os-cloud` as its only data store.

## Architecture

- **Authentication:** GitHub App `Schleim OS Account` using GitHub Device Flow.
- **Repository:** `<GitHub account>/schleim-os-cloud`; it must be private and owned by the authenticated account.
- **Cloud portal:** `site/cloud/index.html`; it talks directly to the GitHub REST API.
- **Browser account and settings backup:** `extension/scripts/schleim-account.js`.
- **Photo/video library:** `extension/scripts/schleim-photos-cloud.js`.
- **Android profile sync:** `android/app/src/main/java/de/schneckeschneck/schleimos/BrowserCloudSync.kt`.

## Existing repository data

The portal does not move, overwrite, or recreate existing data:

- `schleim-os-backup.json` — Schleim OS settings backup.
- `schleim-browser/profile-v1.enc` — encrypted Android/browser profile backup.
- `Foto- und Video-Cloud/` — photos, videos, thumbnails and media index.
- `schleim-browser/VPN/Server/*.conf.enc` — encrypted VPN profile envelopes.

New general-purpose files are stored under `Schleim Cloud/Dateien/`. The current portal lists, uploads, downloads and deletes files in that folder. Existing account backup/restore, photo/video management and Android synchronization continue to use their existing GitHub repository paths.

## Authentication and security

- The portal uses the public GitHub App client ID and Device Flow; no GitHub password is requested by Schleim OS.
- The GitHub App must be installed for the signed-in account.
- The portal verifies that `schleim-os-cloud` belongs to the authenticated GitHub account and is private before showing or changing repository content.
- Access tokens remain in the browser's local storage and are never committed to the repository.
- Never put a GitHub App client secret, private key, or any other secret in browser code.
- The repository must remain private. Do not add public sharing or expose raw private repository files.
- GitHub Contents API uploads are limited by the portal to 50 MiB per file. GitHub is version control storage, not unlimited object storage; deleted files can remain in repository history.

## Supabase and payments

The cloud portal does not use Supabase Auth, Supabase Storage, a Storage bucket, or Supabase Edge Functions. There is no separate storage provider, subscription, checkout, or payment activation in Schleim Cloud.
