# Schleim OS 3.22.4

This coordinated release updates the Windows browser package and publishes a new consolidated Schleim OS release.

## Schleim Browser for Windows 0.2.2

- **Shared cloud backup:** Windows uses the same `schleim-browser/profile-v1.enc` file, ZIP profile schema and AES-256-GCM/PBKDF2-HMAC-SHA256 encryption as Android.
- **Test notification:** A test notification can be triggered from Windows Settings.
- **Default browser:** Schleim Browser can register for HTTP and HTTPS. The user confirms the final selection in Windows Default Apps.
- **Web links:** Incoming HTTP/HTTPS links are forwarded to Firefox using the default Schleim profile.
- **Windows packages:** New installers and portable builds for x64 and ARM64.

The shared backup contains browser preferences, bookmarks, history, open tabs and saved Schleim password-vault entries. Firefox-internal profile data such as cookies and native Firefox add-on data is not part of Android's shared profile format.

## Other release packages

- **Android 0.1.0-alpha34:** The validated universal APK is republished with this release.
- **Extension 3.22.1:** The existing original extension and maintained project template are included.
- **Shared update catalog:** The catalog is updated to Schleim OS 3.22.4 and Windows 0.2.2.

## Windows downloads

- [Windows x64 installer](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.2.2-x64-Installer.exe)
- [Windows ARM64 installer](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.2.2-arm64-Installer.exe)
- [Windows x64 portable build](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.2.2-x64-Portable.exe)
- [Windows ARM64 portable build](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.2.2-arm64-Portable.exe)
- [Shared update catalog](../../Updates/manifest.json)
