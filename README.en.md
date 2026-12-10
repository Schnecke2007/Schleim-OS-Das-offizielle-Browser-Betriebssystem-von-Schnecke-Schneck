# Schleim OS 🐌

**The official browser operating system by Schnecke Schneck** – your personal, customizable browser start page with app tiles, personalization and a responsive design for desktop, tablet and smartphone. 🌐✨

![Version](https://img.shields.io/badge/version-3.22.6-806040) ![Manifest](https://img.shields.io/badge/Manifest-V3-blue) ![Browser](https://img.shields.io/badge/Browser-Chromium%20%2B%20GeckoView%20%2B%20Firefox-green)

[🌍 Official website](https://schnecke1.wixsite.com/schnecke-schneck) · [📦 Releases & downloads](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest) · [⬇️ Download Extension only](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-OS-Extension.zip)

[🇩🇪 Deutsch](README.md) · [🇬🇧 English](README.en.md) · [🇳🇱 Nederlands](README.nl.md) · [🧪 Open demo](https://raw.githack.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/main/extension/standalone/schleim-os-standalone.html) · [📖 Easy Language – all languages](docs/Leichte-Sprache/README.md)

## 👋 About me

Hi! I'm **Schnecke Schneck**, I'm 19 years old and I'm from **Bottrop in North Rhine-Westphalia, Germany**. Online, I go by the name *Schnecke Schneck*, and I'm especially interested in technology and digital ideas.

My hobbies include **programming, web design, and creating websites and apps**. I'm also fascinated by **artificial intelligence (AI), computers, digital systems, and new technologies**. I enjoy trying out new tools, learning new things, and turning my own ideas into projects, both small and large.

What excites me most is turning an idea into something that actually works! I love discovering how technology works behind the scenes, solving problems on my own, and designing digital projects creatively. I also use AI as a tool to help me learn, plan, and develop.

**Schleim OS** is one of my own projects. Through my projects, I want to share my enthusiasm for technology and show what curiosity, creativity, and digital tools can make possible. 🐌💻

## 🧪 Try Schleim OS live

[**Open the demo in a new browser tab**](https://raw.githack.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/main/extension/standalone/schleim-os-standalone.html) – try the standalone version directly. You do not need to install the extension to use the demo. The sample account, photo/video cloud, gallery and camera use demo data and local browser previews; there is no real GitHub sign-in or media upload to a server.

## 🚀 What is Schleim OS?

Schleim OS is a browser extension that replaces the browser's regular new-tab page with its own interface. Instead of an empty or default tab page, a personal home screen with apps and shortcuts opens.

Schleim OS is available in three variants: the browser extension for compatible Chromium browsers, the standalone Android app **Schleim Browser** based on Mozilla GeckoView, and the native **Schleim Browser for Windows** based on Mozilla Firefox 161.0.1 / Gecko. The Windows edition includes the browser engine and integrates Schleim OS as the startup and new-tab page. It does not require a separate Firefox installation; the existing Chromium extension is not automatically installed in Firefox.

## ⭐ Features

- Custom new-tab page for Chrome and compatible Chromium browsers
- Home screen with apps and website shortcuts
- Rearrange app tiles using drag and drop
- Customize the design, accent color and background
- Schleim-Store with recommendations, categories, search, installation and removal of web apps
- Submit app suggestions through a GitHub issue form
- Schleim-Store: access requires signing in with a Schleim account
- Schleim account with GitHub sign-in and private cloud backup of the home screen
- Sonos as a regular web app in the Schleim-Store: opens the official Sonos web app in a new browser tab
- Shared update catalog for the Extension, Android and Windows at `Updates/manifest.json`, kept in sync with release versions, download links and checksums
- Settings update center automatically checks the Extension version when opened and downloads its release ZIP directly; start the ZIP import and confirmation in the browser afterwards
- Multilingual interface: German, English and Dutch
- Separate standalone HTML file included in the project package
- Ad-free extension interface

## 🛍️ Schleim-Store

The **Schleim-Store** is available only after signing in with a Schleim account. Without sign-in, the app catalogue, search, ratings, installations and submissions remain locked. The Store unlocks after successful sign-in. Catalogue files in the public GitHub repository remain directly visible on GitHub.

- **Discover:** Recommendations, new apps, top ratings and categories.
- **Install:** Every Store web app uses the same launch action and opens in a new browser tab.
- **Submit:** Visitors can suggest websites through the public [GitHub submission form](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/issues/new?template=app-submission.md).
- **Submit local websites:** Imported or previously saved websites appear under “Previously added websites”. Choose “Submit to the Schleim-Store” to copy their details into the submission form. Add a meaningful description and submit the proposal on GitHub for review.
- **Rate:** The star buttons open a GitHub form where visitors can add optional written feedback. After successful processing, the issue is closed automatically. Each rating is stored with the GitHub username and feedback as a JSON file in the public `Bewertungen/` folder. GitHub Actions calculates the published Store average and vote count from these files; the latest rating per GitHub account and app is counted.
- **Review and publish:** Suggestions are not published automatically. Suggestions are reviewed and approved before they are added to the Store.

The public [Store catalogue](Store/README.md) is organized by category. Each approved app receives its own JSON file in the matching category folder. The extension also uses the central runtime catalogue at `extension/data/store-apps.json`.

**Transparency:** The GitHub repository, Store catalogue, ratings and app suggestions submitted as issues are public. Do not submit passwords, private data or confidential information. Sign-in protects the Store interface inside Schleim OS; it does not make files in the public repository private.

## 📷 Photo and video cloud

Schleim OS includes a private photo/video library, front/rear camera, date-based folders, storage statistics and optional AI search. On supported Chrome desktop devices, Gemini Nano can describe photos on-device and expand search queries without an API key or sending photos to an AI server. Metadata search remains available on other devices. Static photos are locally optimized through multiple WebP profiles; videos are re-encoded as WebM and, when needed, retried at lower resolution, frame rate and bitrate. A background process continues compression and uploading after the Photos tab closes, as long as Chrome remains open. A progress notification shows the current status; tapping the completion notification opens the Photos app. Animated GIF, APNG and WebP files, as well as SVG files, remain unchanged to preserve their properties. Media is stored in a separate private GitHub repository; the upload limit is 50 MiB per file.

## 📦 Releases and downloads

The [GitHub Releases page](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest) contains the current version, release notes and downloads for the extension, Android and Windows:

- [**Download Schleim OS – Browser Extension (ZIP)**](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-OS-Extension.zip) – the ready-to-load original extension only.
- [**Download Schleim OS – neutral Extension Template (ZIP)**](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Browser-OS-Extension-Template.zip) – a starter template for your own browser OS.
- [**Download Schleim Browser for Android (APK)**](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Android-0.1.0-alpha34.apk) – the standalone Android browser.
- [**Download the Android Studio project template (ZIP)**](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Android-Studio-Template.zip) – the ZIP contains the **Android-App Template** project folder.
- [**Shared update catalog (JSON)**](Updates/manifest.json) – version and download information for the Extension, Android and Windows.
- [**Windows x64 installer (EXE)**](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-x64-Installer.exe) – Windows x64; Mozilla Firefox must be installed separately.
- [**Windows ARM64 installer (EXE)**](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.2.0-arm64-Installer.exe) – Windows ARM64; Mozilla Firefox must be installed separately.
- [**Windows x64 portable EXE**](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-x64-Portable.exe) – run without installation; Firefox is a separate prerequisite.
- [**Windows ARM64 portable EXE**](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.2.0-arm64-Portable.exe) – run without installation.
- [**Windows browser template (ZIP)**](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-Template.zip) – separate Electron starter template for custom browser managers.
- [**SHA-256 checksums (TXT)**](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-OS-SHA256SUMS.txt) – checksums to verify the integrity of release files.

Each release describes new features, improvements, known limitations and bug fixes where applicable. See the [release notes](docs/Englisch/RELEASE-NOTES-3.22.4.md) for the version history.

**Android app (Alpha 34):** The app uses the same update catalog as the Extension and Windows. It checks for Android releases at startup and verifies the APK checksum before opening the installer. See the [Android guide](docs/Englisch/ANDROID-BROWSER.md) for details.

## 📥 Download and installation

1. For a new installation, open the [GitHub Releases page](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest).
2. Download [Schleim-OS-Extension.zip](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-OS-Extension.zip). When an update is available, you can also start the download directly under **Settings → Update Schleim OS**.
3. **Do not extract the ZIP file.** Keep it unchanged in your Downloads folder.
4. Open the extension manager in a Chromium-based browser that supports importing ZIP extensions.
5. Enable **Developer mode** when required.
6. Select **+ (from .zip/.crx/.user.js)** or the browser's equivalent extension-file import option.
7. Choose **Schleim-OS-Extension.zip** and confirm the import. For an update, confirm the replacement or update offered by the browser.

**Updates from Schleim OS:** You do not need to open the Releases page manually. Go to **Settings → Update Schleim OS**, check for a newer version and select the download button. Only the subsequent file import and confirmation in the browser must be started manually.

**Browser compatibility:** ZIP import is not available in every Chromium browser. Standard Google Chrome for Android does not support extensions. Desktop Chrome's developer mode loads unpacked folders and does not provide direct ZIP import. To install without extracting, use a browser whose extension manager explicitly supports local ZIP import.

## Using Schleim OS and its settings

- **Open apps:** Select a tile on the home screen.
- **Rearrange tiles:** Drag a tile with your mouse. On touch devices, press and hold a tile before moving it.
- **Personalize:** Open the settings area in the interface.
- **Discover apps:** Open the Schleim-Store, search for web apps and install or remove the ones you want.
- **Schleim account:** Sign-in starts by opening the GitHub App page. After installation, confirm the next step in Schleim OS. The device code is displayed. Schleim OS tries to copy it after a short delay. If this is not possible, you can copy it manually. The GitHub device authorization page then opens. After approval, Schleim OS checks the app installation and creates your private `schleim-os-cloud` repository if needed.
- **Cloud backup:** Backup and restore are available only under **Settings → Schleim account**. The backup includes saved Schleim OS settings, home-screen app order, installed Store apps and the wallpaper. Changes are not synchronized automatically. See the [Schleim account setup guide](extension/docs/SCHLEIM-KONTO.md). GitHub access tokens and passwords are never written into the backup file.
- **Updates:** Under **Settings → Update Schleim OS**, check the GitHub version and download the latest ZIP. The final installation uses the import or update function supported by your browser. [Update guide](docs/Englisch/UPDATES.md).

# 🛠️ Schleim OS – Troubleshooting

This guide helps solve common problems with direct ZIP import and using Schleim OS.

| Problem | Possible solution |
|---|---|
| **The extension does not appear.** | Check that your browser supports extensions and ZIP import. Then check that Schleim OS is installed and enabled in the extension manager. |
| **The ZIP-import button is missing.** | Your browser may not support local ZIP import. Use a compatible browser with a feature such as **From .zip/.crx/.user.js**. |
| **The ZIP file is not recognised.** | Download the unchanged [Schleim-OS-Extension.zip](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-OS-Extension.zip) again. Do not extract or modify it. |
| **Schleim OS does not appear in a new tab.** | Check the extension manager to make sure Schleim OS is installed and enabled. Then open a new tab. |
| **Another extension also replaces the new-tab page.** | Temporarily disable other extensions that also override the new-tab page. |
| **Changes are not displayed.** | Open the extension manager and use **Reload** or **Refresh** for Schleim OS, if available. Then open a new tab. |
| **External content is missing or remains blank.** | Check your internet connection. Some providers block their pages from being embedded on other websites. |
| **Settings are missing after switching browsers.** | Open **Settings → Schleim account**, sign in with the same GitHub account and choose **Restore cloud backup**. |
| **Installation does not work in Chrome for Android.** | Chrome for Android does not support regular Chrome extensions. Use an Android browser that supports extensions and direct ZIP import. |

## Need more help?

If the problem continues, report it through [GitHub Issues](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/issues). Please describe which browser and version you are using and the steps that lead to the problem. Do not share passwords or confidential login details.

---

[🇩🇪 Deutsche Fehlerbehebung](docs/Deutsch/FEHLERBEHEBUNG.md) · [🇳🇱 Nederlandse probleemoplossing](docs/Niederländisch/PROBLEMEN-OPLOSSEN.md)

## 💡 Notes

- Schleim OS replaces the new-tab page, not the entire browser interface.
- Incognito windows may have their own restrictions.
- Google Chrome for Android does not support regular desktop extensions.
- External content may require an internet connection.

## 🌐 Languages and documentation

- [Deutsch – main documentation](README.md)
- [English – main documentation](README.en.md)
- [Nederlands – documentatie](README.nl.md)
- [Installation guide](docs/Englisch/INSTALLATION.md)
- [Schleim Browser for Android](docs/Englisch/ANDROID-BROWSER.md)
- [Schleim Browser for Windows](docs/Englisch/WINDOWS-BROWSER.md)
- [Windows Browser 0.1.6 – release notes](docs/Englisch/RELEASE-NOTES-WINDOWS-0.1.6.md)
- [Release Notes 3.22.4](docs/Englisch/RELEASE-NOTES-3.22.4.md)
- [Troubleshooting](docs/Englisch/TROUBLESHOOTING.md)
- [Technical notes](docs/Englisch/TECHNICAL-NOTES.md)
- [Schleim account and cloud backup](docs/Englisch/SCHLEIM-ACCOUNT.md)
- [Store guide](Store/Englisch/README.md)
- [Update guide](docs/Englisch/UPDATES.md)
- [Documentation overview – all languages](docs/README.md)

## 📖 Plain-language documentation

Would you prefer short sentences and simple explanations? Read the [English plain-language documentation](docs/Leichte-Sprache/Englisch/README.md). It also includes simple installation steps, help and explanations of legal topics. The Store has its own [plain-language guide](docs/Leichte-Sprache/Englisch/SCHLEIM-STORE.md). There is also a plain-language guide to [sign-in and cloud backup](docs/Leichte-Sprache/Englisch/ACCOUNT-CLOUD.md) and [updating Schleim OS](docs/Leichte-Sprache/Englisch/UPDATES.md).

## 📁 Project structure

```text
.
├── .github/
│   ├── ISSUE_TEMPLATE/
│   └── workflows/
├── Store/
│   ├── Deutsch/
│   ├── Englisch/
│   ├── Niederländisch/
│   ├── ai/
│   ├── communication/
│   ├── knowledge/
│   ├── media/
│   ├── navigation/
│   ├── privacy/
│   ├── productivity/
│   ├── shopping/
│   └── tools/
├── docs/
│   ├── Deutsch/
│   ├── Englisch/
│   ├── Leichte-Sprache/
│   ├── Niederländisch/
│   └── README.md
├── extension/
│   ├── assets/icons/
│   ├── data/
│   ├── docs/
│   ├── locales/
│   ├── pages/newtab.html
│   ├── scripts/
│   │   ├── app.js
│   │   ├── personalization.js
│   │   ├── schleim-account.js
│   │   ├── slime-store-admin.js
│   │   └── update-center.js
│   ├── standalone/schleim-os-standalone.html
│   ├── styles/
│   ├── manifest.json
│   ├── README.md
│   └── SHA256SUMS.txt
├── legal/
│   ├── Deutsch/
│   ├── Englisch/
│   ├── Niederländisch/
│   └── README.md
├── Platforms/
│   ├── Android/
│   └── Windows/
├── Templates/
│   ├── Android-App/
│   ├── Windows/
│   ├── Extension/
│   │   ├── browser-data.cjs
│   │   ├── browser-utils.cjs
│   │   ├── browser.html
│   │   ├── main.cjs
│   │   ├── package.json
│   │   ├── preload.cjs
│   │   ├── profile-picker.html
│   │   ├── renderer.cjs
│   │   └── tests/
│   └── Update-Server/
├── Tools/
│   └── Updates/
│       └── generate-manifest.mjs
├── Updates/
│   ├── manifest.json
│   └── README.md
├── .gitignore
├── README.md
├── README.en.md
└── README.nl.md
```

## 📱 Schleim Browser for Android

**Schleim Browser** is a standalone Android app. It bundles the original Schleim OS Extension in Mozilla GeckoView and adds a browser toolbar, tabs, downloads, XPI extension management and Android file dialogs.

- Minimum requirement: Android 8.0 or newer, 64-bit ARM (arm64-v8a).
- **Context menu:** Long-press links, images, videos or audio files to open them, open them in a new tab, download them or copy their address.
- **Printing:** Send the current page to Android's print dialog from the browser menu or the **Print page** context-menu action.
- **Extensions:** The extension manager shows **Open** when an options page or suitable homepage is available. Enable, disable and remove actions remain available.
- **Firefox add-ons:** The extension manager also links to the official [Mozilla Firefox Add-ons catalog](https://addons.mozilla.org/firefox/). Compatible Mozilla-signed XPI files can be installed.
- Camera and microphone capture are intentionally disabled in the Android app.
- The Android app is updated separately from the browser Extension and is currently an alpha release.

[**Download Android APK**](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Android-0.1.0-alpha34.apk) · [Android guide](docs/Englisch/ANDROID-BROWSER.md) · [Android Studio template](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Android-Studio-Template.zip)

## 🖥️ Schleim Browser for Windows

The native **Schleim Browser for Windows** is based directly on Mozilla Firefox 161.0.1 / Gecko. The browser engine, brown Schleim theme, fixed NextDNS configuration, Schleim OS startup/new-tab page and built-in Schleim Account are included. The installer and portable EXE require acceptance of Schnecke Schneck's terms before first extraction.

**Features**
- Up to twelve isolated Firefox profiles and a temporary guest profile.
- Native Firefox interface and support for regular Firefox WebExtensions.
- Install and manage add-ons through the native Mozilla Add-ons catalog.
- Separate Schleim Account window with GitHub sign-in.
- Encrypted backup and restore of the complete Firefox profile.
- Separate encrypted backup and restore of WireGuard VPN profiles.
- Firefox profiles, website data and add-ons remain isolated per Schleim profile.

The existing Chromium Schleim OS extension is not automatically installed in Firefox; a Firefox port is a separate project.

**Windows downloads**
- [Download Windows x64 installer](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-x64-Installer.exe)
- [Download Windows ARM64 installer](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.2.0-arm64-Installer.exe)
- [Download Windows x64 portable EXE](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-x64-Portable.exe)
- [Download Windows ARM64 portable edition](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.2.0-arm64-Portable.exe)

Choose an installer for a standard Windows installation. The portable executable can run without installation. Both package types are provided for x64 and ARM64.

[Windows guide](docs/Englisch/WINDOWS-BROWSER.md) · [Schleim OS 3.22.6 release notes](docs/Englisch/RELEASE-NOTES-3.22.6.md) · [Windows source code](Platforms/Windows/) · [Template for custom Windows browsers](Templates/Windows/README.md) · [Download Windows browser template](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-Template.zip)


## 🧩 Build your own Browser OS

Want to create your own version? The browser extension template is kept in [Templates/Extension/](Templates/Extension/). For a standalone Windows desktop browser starter project, use [Templates/Windows/](Templates/Windows/).

[📦 **Download only the extension template (ZIP)**](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Browser-OS-Extension-Template.zip) · [Browse extension template files](Templates/Extension/) · [Windows browser template](Templates/Windows/README.md) · [Configuration](Templates/Extension/CONFIGURATION.md)

**Import the template directly:** Do not extract the Template ZIP. Open the extension manager in a browser with ZIP import, enable Developer mode if required, select **+ (from .zip/.crx/.user.js)** and import `Browser-OS-Extension-Template.zip`. The browser asks you to confirm the import manually.

## 🔐 Privacy and permissions

Schleim OS stores interface and personalization settings locally in the browser profile. The extension uses the permissions listed in `manifest.json`. Opening external apps and websites may connect to their respective providers; their privacy policies also apply.

The extension interface contains no advertising iframes, no advertising reachability checks and no ad-related startup lock. Statements about advertising in adopted legal texts refer to the website described there, not to advertising embedded in the extension.

## ⚖️ Legal information

- [Terms and conditions & community guidelines](legal/Englisch/TERMS-AND-COMMUNITY-GUIDELINES.md)
- [Privacy policy](legal/Englisch/PRIVACY-POLICY.md)
- [Imprint](legal/Englisch/IMPRINT.md)

## 📬 Contact and support

Do you have questions about Schleim OS, need help with installation, or want to report a problem? You can contact me directly:

- **WhatsApp:** [Send me a message](https://wa.me/491773988636) at **+49 177 3988636**.
- **Email:** [info.schnecke.schneck@gmail.com](mailto:info.schnecke.schneck@gmail.com).

To help me assist you as effectively as possible, please briefly describe your request. For technical issues, it also helps to include your browser and version, along with the steps that led to the problem. Never send passwords or other confidential login details.

## 💬 Feedback

Your feedback matters to me! I welcome reviews, suggestions for improvements, ideas and bug reports. You can share your feedback in any of these ways:

- **GitHub:** [Submit feedback, questions or bug reports as an issue](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/issues).
- **Google Business Profile:** [Review Schnecke-Schneck Creator Studio](https://g.page/r/CfqIlATGmPYUEBM/review).
- **Email:** [Send feedback by email](mailto:info.schnecke.schneck@gmail.com).
- **WhatsApp:** [Send feedback directly on WhatsApp](https://wa.me/491773988636).

Thank you for taking the time to support Schleim OS and my work! ❤️


## 📱 Follow me on social media

Would you like to see more of my projects and updates? I’d be happy if you followed me on Instagram and TikTok:

- **Instagram:** [@schnecke_schneck2007](https://www.instagram.com/schnecke_schneck2007/)
- **TikTok:** [@schnecke_schneck2007](https://www.tiktok.com/@schnecke_schneck2007)

---

## 🤝 Contributors & Credits

- **Project development and ownership:** Schnecke Schneck.
- **AI assistance:** [ChatGPT by OpenAI](https://chatgpt.com/) – assistance with brainstorming, planning, programming, troubleshooting, documentation and translations.

*Note: ChatGPT is an AI assistant, not a human person or an independent GitHub contributor. The project idea, decisions and responsibility for Schleim OS belong to Schnecke Schneck.*

---

**Schleim OS** is developed and maintained by **Schnecke Schneck**.

© 2026 Schnecke Schneck.
