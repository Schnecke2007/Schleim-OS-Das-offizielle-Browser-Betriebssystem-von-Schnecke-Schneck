# Native Schleim Firefox build

This folder prepares a Windows desktop browser from a pinned, stable Mozilla Firefox source revision. The result is a native Gecko/Firefox application with a custom Schleim-brown browser chrome, Schleim branding, and Schleim OS installed as a built-in Firefox WebExtension. Mozilla Accounts and Firefox Sync are disabled; a toolbar action opens the existing Schleim OS account and cloud panel.

- Pinned upstream: Mozilla Firefox 161.0.1 release.
- `bootstrap-windows.sh` fetches the exact upstream release tag and runs Mozilla's Windows Artifact Mode bootstrap.
- `prepare-firefox-source.py` applies Schleim branding and registers the existing Schleim OS frontend as a built-in WebExtension in Firefox's AddonManager build.
- The extension uses manifest v2, the stable Gecko add-on ID, and `chrome_url_overrides.newtab`; the page runs on a `moz-extension://` origin.
- `build-windows.sh` compiles, packages and verifies the native Firefox application and embedded Schleim OS resources.
- The native browser chrome uses the integrated brown palette (#251205) across toolbars, tabs, menus, URL bar and panels.
- Mozilla Accounts and Firefox Sync are disabled; the built-in Schleim-Konto toolbar button opens the account panel from the existing Schleim OS extension.
- The current account sign-in is the Schleim OS GitHub App Device Flow. It backs up Schleim OS settings and cloud files to the private `schleim-os-cloud` repository; it is not a custom identity server.
- Native Firefox bookmarks, history, cookies, passwords and open tabs are not yet synchronized across devices. A dedicated Gecko-side synchronization adapter is still required.
- The native fork does not disable extension signature checks or load the page as privileged `chrome://` code.

See `Platforms/Windows/README.firefox-fork.md` for setup commands, feature boundaries, and artifact paths.
