# Schleim Browser für Windows

**Version 0.2.3 – eigenständiges Browserfenster mit integrierter WebEngine**

Schleim Browser für Windows öffnet Webseiten im eigenen Schleim-Browser-Fenster mit der braunen Browseroberfläche, Tabs, Adressleiste, Lesezeichenleiste und Profilverwaltung. Die Webansicht verwendet die Chromium-WebEngine, die zusammen mit Electron in den Windows-Paketen ausgeliefert wird. **Eine separate Installation von Firefox oder Chrome ist nicht erforderlich.**

GeckoView ist die Android-Einbettung von Gecko und wird nicht als Windows-Engine verwendet. Firefox-Erweiterungen, die Firefox-exklusive APIs benötigen, sind deshalb nicht automatisch kompatibel.

## Voraussetzungen

- Windows x64 oder Windows ARM64
- Für den Browser selbst ist keine weitere Browserinstallation erforderlich.
- Optional: WireGuard für Windows für die VPN-Tunnelfunktionen.

## Funktionen

- Eigenständiges Schleim-Browser-Fenster mit integrierter Chromium-WebEngine
- Bis zu zwölf getrennte Benutzerprofile und ein temporärer Gastmodus
- Tabs, Navigation, Adress-/Suchleiste, gespeicherte Tabs, Lesezeichen, Verlauf und Downloads
- Getrennte Chromium-Sitzungen für Profile mit eigenen Cookies und Website-Daten
- Passwortmanager mit lokaler Verschlüsselung über Windows DPAPI / Electron safeStorage
- Chromium-kompatible Erweiterungen (Manifest V2/V3), importierbar als Erweiterungsordner oder kompatibles Paket
- Separate Schleim-Konto-Oberfläche mit GitHub Device Flow und privater Cloud-Sicherung
- Gemeinsames Android-/Windows-Backup für Einstellungen, Lesezeichen, Verlauf, Tabs und gespeicherte Schleim-Passwörter
- Verschlüsselte WireGuard-Profil-Sicherung
- Windows-Testbenachrichtigung und Registrierung als HTTP-/HTTPS-Standardbrowser
- Installer und portable EXE für x64 und ARM64

## Engine und Erweiterungen

Die Windows-App verwendet die Chromium-WebEngine, die mit Electron gebündelt wird. Dadurch läuft die Webansicht direkt im Schleim-Browser-Fenster; es wird kein externer Firefox-Prozess gestartet.

Die Windows-Version verwendet nicht GeckoView. Mozilla GeckoView ist für Android-Apps ausgelegt. Firefox-exklusive XPI-Erweiterungen können daher nicht unverändert als Windows-Erweiterungen verwendet werden. Installiere nur Erweiterungen, die mit Chromium und Electron kompatibel sind. Die vorhandene Schleim-OS-Chromium-Erweiterung kann als integrierte Erweiterung geladen werden, soweit ihre APIs von der Electron-Version unterstützt werden.

## Profile und Gastmodus

Jedes Profil verwendet eine eigene persistente Electron-Sitzung und einen eigenen lokalen Datenbereich. Cookies, Website-Daten und Browserdaten bleiben dadurch getrennt. Das Gastprofil verwendet eine nicht persistente Sitzung und wird beim Schließen entfernt.

Ein Profil kann auch dann gelöscht werden, wenn es das letzte gespeicherte Profil ist. Vor dem Löschen wird bestätigt, dass die zugehörigen lokalen Daten entfernt werden.

## Schleim-Konto und Cloud

Öffne **Schleim-Konto** im Browsermenü. Die separate Konto-Oberfläche unterstützt:

1. Anmeldung am privaten GitHub-Repository `schleim-os-cloud` über den offiziellen GitHub Device Flow.
2. Festlegen des Schleim-Cloud-Passworts (mindestens 12 Zeichen). Das Passwort wird lokal über Windows DPAPI geschützt und nicht an GitHub übertragen.
3. Sichern und Wiederherstellen des gemeinsamen Android-/Windows-Browserprofils.
4. Separate verschlüsselte Sicherung und Wiederherstellung lokaler WireGuard-Profile.

Windows verwendet das gemeinsame Android-Backupformat in `schleim-browser/profile-v1.enc`. Es enthält `profile.json` im ZIP-Archiv und wird mit AES-256-GCM sowie PBKDF2-HMAC-SHA256 (180.000 Iterationen) verschlüsselt. Native Firefox-Profil-Datenbanken und Firefox-Cookies sind kein Bestandteil dieses gemeinsamen Datenformats.

## DNS-Hinweis

Die zuvor vorhandenen Firefox-spezifischen DNS-Einstellungen werden von der Chromium-WebEngine nicht übernommen. Diese Windows-Version konfiguriert keine systemweite DNS-Richtlinie. Die WebEngine verwendet derzeit die DNS-Auflösung der Windows-Umgebung. Eine app-isolierte NextDNS-DoH-Integration ist separat zu implementieren und zu testen.

## Windows-Einstellungen

Unter **Einstellungen** kannst du eine Testbenachrichtigung auslösen. Über **Als Standardbrowser festlegen** registriert sich Schleim Browser für HTTP und HTTPS und öffnet die Windows-Standardeinstellungen. Wähle dort Schleim Browser selbst für beide Protokolle aus. Windows 10/11 verlangt diese Bestätigung ausdrücklich.

## Windows-Pakete

Der Release-Workflow erzeugt Installer und portable EXE für x64 und ARM64. Die WebEngine ist Teil des ausgelieferten Electron-Pakets; ein weiterer Browser muss nicht installiert sein.

Die Pakete werden nach erfolgreichem Build an die [GitHub Releases](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest) angehängt.

## Aus dem Repository bauen

```powershell
cd Platforms/Windows
npm install
npm test
npm run dist:win
```

Die Installer- und Portable-EXE-Dateien werden im Ordner `dist/` erzeugt. GitHub Actions baut x64 und ARM64 separat.
