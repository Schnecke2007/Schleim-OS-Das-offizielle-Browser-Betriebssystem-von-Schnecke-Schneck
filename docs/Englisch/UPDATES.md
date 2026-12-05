# Update Schleim OS

The update center in Schleim OS downloads the original Extension directly from the latest [GitHub release](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest). You do not need to open the Releases page yourself to start the download.

## Windows Firefox fork

The new Windows Schleim Browser is based on an independently branded Firefox source fork using Gecko. It will be published as a complete package with the integrated Schleim XPI, native launcher and Native Host for Windows x64 and ARM64. Android remains on GeckoView. **No download is offered until the complete source builds and package checks have passed.** The previous Windows 0.2.x edition remains a legacy version. See the [Schleim OS 3.23.0 release notes](RELEASE-NOTES-3.23.0.md) for details.

## Download the update

1. Open **Settings → Update Schleim OS** in Schleim OS.
2. Select **Check for updates**.
3. When a newer version is available, select **Download original Extension ZIP**.
4. The browser downloads **Schleim-OS-Extension.zip** directly from the latest release. Alternatively, you can [download the original Extension directly from Releases](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-OS-Extension.zip).

## Install the update in your browser

1. **Do not extract the ZIP file.** Keep the archive unchanged.
2. Open the extension manager in a browser that supports importing local ZIP extensions.
3. Enable Developer mode if required.
4. Select **+ (from .zip/.crx/.user.js)** or your browser's equivalent import option.
5. Choose the downloaded **Schleim-OS-Extension.zip** file.
6. Confirm the import or update in your browser.

Schleim OS starts the download for you. For security reasons, installation is not automatic: you must manually start the ZIP import and confirm it in the browser.

## Browser compatibility

This no-extraction guide applies to browsers whose extension manager offers local ZIP import. Standard Google Chrome for Android does not support extensions. Desktop Chrome does not offer direct ZIP import; **Load unpacked** loads a folder. A browser without ZIP import cannot install the ZIP using this method.

## Important notes

- All products read their versions and download addresses from the shared [`Updates/manifest.json`](../../Updates/manifest.json). The release workflow updates the catalog and its checksums.
- Before publishing a new original Extension release, increase the version in `extension/manifest.json` and add matching release notes.
- The update center downloads only the public original Extension ZIP. It does not receive GitHub sign-in credentials.
- Browser confirmation remains manual. Downloading a ZIP alone does not install the update.
- If you completely remove Schleim OS and lose local settings, you can restore them from your private cloud backup under **Settings → Schleim account**.

[GitHub Releases page](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest) · [Installation guide](INSTALLATION.md) · [Plain-language guide](../Leichte-Sprache/Englisch/UPDATES.md)

## Update the Android app

Schleim Browser checks for updates automatically when it starts. You can also open **Browser menu → Settings → Check for updates**. When an update is available, download the APK in the update dialog first. Then choose **Uninstall old app** and confirm Android's prompt. Finally, install the downloaded APK from your Downloads folder.

The release APK uses Android's standard debug key. The key can change between builds, so an in-place update is not guaranteed. Before uninstalling, create an encrypted profile backup under **Browser menu → Settings → Schleim account** when possible. After reinstalling, restore it with the same GitHub account and backup password. Without a backup, history, saved tabs and other local app data can be lost.

## Update the Windows app

The Windows browser checks the shared update catalog at startup and about every six hours afterward. When a newer version is available for your architecture, you can open its installer on the GitHub Releases page. The browser does not install it in the background. Download and run the Windows installer; your profiles remain available. Choose the ARM64 installer for Windows on ARM or the x64 installer for most Intel and AMD PCs. The portable build is not replaced automatically and must be downloaded separately.

