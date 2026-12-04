# Schleim Browser for Windows 0.2.0

## New Firefox-based Windows edition

The Windows app now launches the installed Mozilla Firefox as the actual browser process. Electron remains responsible for profile management and the standalone Schleim Account windows; web pages are no longer rendered in a Chromium WebView.

- Dedicated Firefox profile directory for each Schleim profile
- Firefox installation detection and a link to Mozilla's official download
- Direct entry point to the Mozilla Add-ons catalog
- Install and manage add-ons through Firefox itself
- Schleim OS configured as the managed Firefox profile homepage

Firefox is not bundled with the Schleim Browser installer and must be installed separately.

## Separate Schleim Account window

Schleim Account opens in its own window, independently from the Schleim Cloud page embedded in the Schleim OS extension.

- GitHub Device Flow for the private schleim-os-cloud repository
- Local Schleim Cloud password protected through Windows DPAPI
- Full encrypted Firefox profile backup and restore
- Separate encrypted WireGuard VPN backup and restore
- Existing local VPN profiles with matching names are updated from the cloud copy

## New cloud files and security

- Firefox profile: schleim-browser/firefox-profile-v1.enc
- WireGuard profiles: schleim-browser/VPN/Server/*.conf.enc

Firefox must be fully closed before profile backup or restore. The app checks the Firefox profile lock. Restore validates profile paths and stages the replacement in a temporary directory first. Cache, crash and temporary files are skipped; profile data is limited to 44 MiB.

The existing Android/legacy backup schleim-browser/profile-v1.enc and the Schleim OS start-page backup schleim-os-backup.json remain separate and are not overwritten.

## Add-on compatibility

Firefox add-ons are installed natively through Mozilla Firefox. The existing Chromium Schleim OS extension is not automatically installed in Firefox; a separate Firefox port must be adapted and published.

## Packages

The Windows pipeline builds installer and portable EXE packages for x64 and ARM64. Mozilla Firefox is a separate prerequisite.