# Schleim OS 3.22.4

Diese koordinierte Veröffentlichung aktualisiert das Windows-Browserpaket und veröffentlicht einen neuen gemeinsamen Schleim-OS-Release.

## Schleim Browser für Windows 0.2.2

- **Gemeinsame Cloud-Sicherung:** Windows verwendet dieselbe Datei `schleim-browser/profile-v1.enc`, dasselbe ZIP-Profilformat und dieselbe AES-256-GCM-/PBKDF2-HMAC-SHA256-Verschlüsselung wie Android.
- **Testbenachrichtigung:** In den Windows-Einstellungen kann eine Testbenachrichtigung ausgelöst werden.
- **Standardbrowser:** Schleim Browser kann sich für HTTP und HTTPS registrieren. Die endgültige Auswahl erfolgt durch den Nutzer in den Windows-Standardeinstellungen.
- **Weblinks:** Eingehende HTTP-/HTTPS-Links werden im Standard-Schleim-Profil an Firefox weitergegeben.
- **Windows-Pakete:** Neue Installer und portable Versionen für x64 und ARM64.

Das gemeinsame Backup enthält Browser-Einstellungen, Lesezeichen, Verlauf, offene Tabs und gespeicherte Schleim-Passwörter. Firefox-interne Profildaten wie Cookies oder native Firefox-Add-on-Daten sind nicht Bestandteil des Android-Datenformats.

## Weitere Release-Pakete

- **Android 0.1.0-alpha34:** Die geprüfte Universal-APK wird erneut mit dem Release bereitgestellt.
- **Extension 3.22.1:** Die bestehende Original-Extension und ihre gepflegte Projektvorlage werden mitveröffentlicht.
- **Gemeinsamer Update-Katalog:** Der Katalog wird auf Schleim OS 3.22.4 und Windows 0.2.2 aktualisiert.

## Windows-Downloads

- [Windows x64 Installer](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.2.2-x64-Installer.exe)
- [Windows ARM64 Installer](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.2.2-arm64-Installer.exe)
- [Windows x64 Portable](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.2.2-x64-Portable.exe)
- [Windows ARM64 Portable](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.2.2-arm64-Portable.exe)
- [Gemeinsamer Update-Katalog](../../Updates/manifest.json)
