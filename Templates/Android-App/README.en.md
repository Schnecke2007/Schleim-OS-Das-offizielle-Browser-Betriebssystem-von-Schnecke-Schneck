# Android App – Android Studio template

This folder contains the instructions and generator for the neutral Android Studio project. The complete ZIP package is produced during the main Schleim OS release from the current Android project and Extension.

## Download

The latest GitHub Release provides **Schleim-Browser-Android-Studio-Template.zip**. Extract the archive and open the contained project folder **Android-App Template** in Android Studio.

## Placeholders and customization

The template is separate from the production Schleim Browser. Inside the template, personal and project-specific details are replaced with neutral values, including the app name, application ID, GitHub repository, website, contact details and extension ID. The production app and the regular Extension outside this template folder are not changed by these substitutions.

Before building your own version, customize at least:

1. app/build.gradle.kts: namespace, applicationId and version.
2. app/src/main/AndroidManifest.xml: app name and required permissions.
3. app/src/main/java/com/example/yourbrowser/: package declaration and Android logic.
4. app/src/main/assets/extension/: your own WebExtension and its manifest.
5. GitHub, website and contact placeholders in the Extension files.
6. App icon and signing configuration for your own release.

## Requirements

- Android Studio with Android SDK Platform 36
- JDK 17
- Gradle 8.13 / Android Gradle Plugin 8.13.2
- Kotlin Gradle Plugin 2.3.0
- Internet access to download GeckoView and Android dependencies
- An ARMv7, ARM64 or x86_64 device; 32-bit x86 is not supported

## Build the project

1. Open Android Studio and select **Open**.
2. Select the extracted **Android-App Template** folder.
3. Run Gradle Sync.
4. Build a test APK through **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
5. Configure your own persistent signing key before publishing.

The template contains no private keys, tokens or credentials. Never put secrets directly in source code or a public repository.

The ZIP includes the Gradle 8.13 wrapper, so no system-wide Gradle installation is required for the template. The Android launcher icon and Extension icons are neutral placeholders and should be replaced before publishing your own app.

## Technical note

The template is based on a GeckoView browser with a bundled WebExtension. Customize the example Extension before first use. Android camera and microphone capture are not enabled by default in the included Android browser logic.

[Deutsche Anleitung](README.md) · [Nederlandse handleiding](README.nl.md) · [Android browser documentation](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/blob/main/docs/Englisch/ANDROID-BROWSER.md)


## VPN integration and universal APK

Schleim Browser integrates WireGuard directly into the Android browser menu. No separate VPN app is created. The original extension has a VPN entry that opens the native VPN panel through GeckoView native messaging.

Import your current personal WireGuard configuration (.conf) from your Proton account. Profiles are encrypted with Android Keystore (AES-GCM). The tunnel is restricted to Schleim Browser. The location list is fetched from the public repository catalog when the panel opens; Proton no longer reliably exposes its former public server-list endpoint. The catalog is therefore maintained in the repository, not live-discovered from Proton.

Public server files contain no private keys. Previously exposed keys should be regenerated with Proton. Old OpenVPN files have been removed.

The APK bundles ARMv7 (armeabi-v7a), ARM64 (arm64-v8a) and x86_64. 32-bit x86 is not supported by the pinned GeckoView version. Minimum Android version remains Android 8.0 / API 26.


## VPN live statistics

Under **Schleim VPN** in the browser menu, you can switch WireGuard on and off, change between imported profiles and import personal .conf files. The panel shows current download and upload rates in Mbit/s plus cumulative received and sent MB for the active connection.

Profiles are not published to GitHub or bundled into the APK. On import, the app removes comment lines and the original filename, assigns a neutral local name and encrypts the complete configuration with Android Keystore (AES-GCM). Keys and tunnel addresses required for a working connection remain intact. The tunnel is restricted to Schleim Browser. The VPN provider may still associate the cryptographic key with your account; renaming the file cannot remove that provider-side link.

## Windows desktop edition

**Schleim Browser for Windows 0.2.0** launches the installed Mozilla Firefox desktop browser with its own profile folders. Electron is used for profile management and the separate Schleim Account window; web pages are rendered by Firefox. Mozilla Firefox must be installed separately.

- [Download Windows x64 installer](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.2.0-x64-Installer.exe)
- [Download Windows ARM64 installer](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.2.0-arm64-Installer.exe)
- [Download Windows x64 portable EXE](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.2.0-x64-Portable.exe)
- [Download Windows ARM64 portable EXE](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.2.0-arm64-Portable.exe)
- [Windows browser guide](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/blob/main/docs/Englisch/WINDOWS-BROWSER.md)
- [Windows source code](../Platforms/Windows/README.md)
- [Windows release notes](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/blob/main/docs/Englisch/RELEASE-NOTES-WINDOWS-0.2.0.md)

The separate Schleim Account window backs up and restores the complete Firefox profile using encryption and can separately back up and restore WireGuard VPN profiles. The existing Chromium Schleim OS extension is not automatically installed in Firefox.
