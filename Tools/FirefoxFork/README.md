# Native Schleim Firefox build

This folder prepares a Windows desktop browser from a pinned, stable Mozilla Firefox source revision. The result is a native Gecko/Firefox application with a custom Schleim-brown browser chrome, Schleim branding, and Schleim OS installed as a built-in Firefox WebExtension. Mozilla Accounts and Firefox Sync are disabled; a toolbar action opens the existing Schleim OS account and cloud panel.

- Pinned upstream: Mozilla Firefox 161.0.1 release.
- `bootstrap-windows.sh` fetches the exact upstream release tag and runs Mozilla's Windows Artifact Mode bootstrap.
- `prepare-firefox-source.py` applies Schleim branding and registers the existing Schleim OS frontend as a built-in WebExtension in Firefox's AddonManager build.
- The extension uses manifest v2, the stable Gecko add-on ID, and `chrome_url_overrides.newtab`; the page runs on a `moz-extension://` origin.
- `build-windows.sh` compiles, packages and verifies the native Firefox application and embedded Schleim OS resources.
- The native browser chrome uses the integrated brown palette (#251205) across toolbars, tabs, menus, URL bar and panels.
- Mozilla Accounts and Firefox Sync are disabled; the built-in Schleim-Konto toolbar button opens the account panel from the existing Schleim OS extension.
- The current account sign-in is the Schleim OS GitHub App Device Flow. It backs up Schleim OS settings and cloud files to the private `schleim-os-cloud` repository; GitHub remains the identity provider.
- The first browser window is routed from Firefox's `about:home` / `about:welcome` startup tab to the bundled Schleim OS page. Every subsequent new tab is provided by `chrome_url_overrides.newtab`.
- **Native Firefox cloud backup is available from the built-in Schleim-Konto panel:** bookmarks, up to 5,000 HTTP(S) history entries, saved passwords (up to 20,000 entries), up to 1,000 regular-window tabs, and supported profile settings are read from Firefox itself. Website cookies, container cookie stores, private windows and active website sessions are deliberately excluded to match Android.
- The native data snapshot uses the same Android-compatible ZIP payload and envelope as the Android app: AES-256-GCM with a 256-bit key derived by PBKDF2-HMAC-SHA256 (180,000 iterations). The separate cloud passphrase must be at least 12 characters and is never stored by the extension. The encrypted file is stored at `schleim-browser/profile-v1.enc` in the user's private `schleim-os-cloud` repository.
- **Restore is merge-based:** existing bookmarks/history and open tabs are kept; cloud entries are added when missing. A cloud password replaces a different local password only when its saved modification timestamp is newer. Android and Firefox both store login metadata timestamps as epoch milliseconds; the values are preserved without conversion so they remain within Firefox Login Manager's supported date range. Android's flat bookmark export is restored into a real Firefox bookmark folder, not the virtual Places root.
- Save, restore and device sync are **explicit user actions**, not background or real-time sync. The same cloud passphrase must be entered on each device. There is no deletion propagation; removing a bookmark, cookie, password or tab on one device does not delete it from other devices or the cloud backup.
- Firefox may request the Primary Password when the native password manager is read or changed. The adapter does not bypass this protection. If Firefox cannot unlock the password store, the operation reports an error instead of silently omitting passwords.
- The native fork does not disable extension signature checks or load the page as privileged `chrome://` code.

See `Platforms/Windows/README.firefox-fork.md` for setup commands, feature boundaries, and artifact paths.
