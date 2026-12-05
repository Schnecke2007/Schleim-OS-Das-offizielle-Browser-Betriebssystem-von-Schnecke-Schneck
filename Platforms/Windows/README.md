# Schleim Browser für Windows

**Version 0.2.2 – gemeinsame Cloud-Sicherung und Windows-Integration**

Schleim Browser für Windows verwaltet getrennte Browserprofile und startet für jedes Profil den installierten **Mozilla Firefox für Windows** mit einem eigenen Firefox-Profilordner. Webseiten werden vom nativen Firefox-Prozess dargestellt – nicht von Chromium oder einer Electron-WebView. Electron stellt nur die Profilverwaltung sowie die getrennten Schleim-Konto- und Sicherungsfenster bereit.

## Voraussetzungen

- Windows x64 oder Windows ARM64
- Mozilla Firefox für Windows muss installiert sein. Der Installer enthält Firefox nicht. Fehlt Firefox, öffnet **Firefox installieren** die offizielle Mozilla-Downloadseite.
- Für WireGuard-VPN-Funktionen wird WireGuard für Windows benötigt.

Firefox für Windows: https://www.mozilla.org/firefox/new/

## Funktionen

- Bis zu zwölf getrennte Schleim-Browserprofile und ein temporäres Gastprofil
- Eigener Firefox-Profilordner je Schleim-Profil
- Vollständige Firefox-Oberfläche und native Firefox-WebExtension-Unterstützung
- Mozilla Add-ons: Add-ons direkt im echten Firefox über https://addons.mozilla.org/firefox/ installieren und verwalten
- Schleim OS als Startseite des verwalteten Firefox-Profils
- Separates Schleim-Konto-Fenster – unabhängig von der in der Schleim-OS-Erweiterung eingebetteten Schleim Cloud
- GitHub Device Flow und Speicherung der Zugangsdaten über Windows DPAPI / Electron safeStorage
- Plattformübergreifende Android-kompatible Sicherung und Wiederherstellung des gemeinsamen Browserprofils
- Testbenachrichtigung direkt in den Windows-Einstellungen
- Schleim Browser für HTTP und HTTPS als Standardbrowser registrierbar; die finale Auswahl bestätigt Windows
- Eingehende Weblinks werden im Standard-Schleim-Profil in Firefox geöffnet
- Separate verschlüsselte Sicherung und Wiederherstellung lokaler WireGuard-Profile
- Lokale Lesezeichen-/Verlaufsspeicherung des bisherigen Windows-Browser-Managers bleibt im Profilverzeichnis erhalten

## Das separate Schleim-Konto-Fenster

Öffne im Schleim-Browser-Manager **Schleim-Konto & Sicherung**. Das eigenständige Fenster unterstützt:

1. Anmeldung am privaten GitHub-Repository schleim-os-cloud über den offiziellen GitHub Device Flow.
2. Festlegen des Schleim-Cloud-Passworts (mindestens 12 Zeichen). Das Passwort wird lokal über Windows DPAPI geschützt und nicht an GitHub übertragen.
3. Gemeinsames Android-/Windows-Browserprofil mit dem identischen Android-Backupformat sichern und wiederherstellen.
4. WireGuard-VPN-Profile separat sichern und wiederherstellen. Gleichnamige lokale Profile werden beim Wiederherstellen mit der Cloud-Version aktualisiert.

Windows verwendet jetzt exakt dieselbe Cloud-Sicherungsdatei wie Android:
- `schleim-browser/profile-v1.enc` – gemeinsames Browserprofil mit `profile.json` im ZIP-Archiv und dem identischen AES-256-GCM-/PBKDF2-HMAC-SHA256-Envelope.
- `schleim-browser/VPN/Server/*.conf.enc` – einzelne verschlüsselte WireGuard-Profile.
- `schleim-os-backup.json` – Schleim-OS-Startseiten-/Erweiterungseinstellungen bleiben separat.

Die gemeinsamen Daten umfassen Browser-Einstellungen, Lesezeichen, Verlauf, offene Tabs und gespeicherte Schleim-Passwörter. Firefox-interne Profildateien, Cookies und Firefox-spezifische Add-on-Daten sind kein Bestandteil des Android-Datenformats und werden daher nicht in `profile-v1.enc` hineingemischt. Das frühere Firefox-Backup `firefox-profile-v1.enc` wird nicht mehr beschrieben; vorhandene Dateien bleiben unangetastet.

## Windows-Einstellungen

Unter **Einstellungen** kannst du eine Testbenachrichtigung auslösen. Über **Als Standardbrowser festlegen** registriert sich Schleim Browser als HTTP-/HTTPS-Anwendung und öffnet die Windows-Standardeinstellungen. Wähle dort Schleim Browser für beide Protokolle aus. Windows 10/11 verlangt diese Bestätigung ausdrücklich; die App ändert die geschützte Standardauswahl nicht im Hintergrund. Eingehende Links werden danach im ersten/Standard-Schleim-Profil an Firefox weitergegeben.

## Add-ons und Schleim OS

Die Schaltfläche **Mozilla Add-ons** öffnet den offiziellen Firefox-Add-on-Katalog in Firefox. Die Installation und Verwaltung von Add-ons findet in Firefox statt; es gibt keinen eigenen XPI-Loader in der Schleim-Browser-Oberfläche.

Die bisherige Chrome-/Chromium-Schleim-OS-Erweiterung wird nicht automatisch in Firefox installiert. Sie verwendet unter anderem Manifest-V3-Service-Worker- und Chromium-spezifische APIs und benötigt für eine eigenständige Firefox-Veröffentlichung eine separate Anpassung und Prüfung.

## Windows-Pakete

Der Release-Workflow erzeugt Installer und portable EXE für x64 und ARM64. Die Pakete installieren oder bündeln Firefox nicht; sie verwalten die Schleim-Profile und starten eine vorhandene Firefox-Installation.

Nach dem Merge und erfolgreichem Build stehen die Pakete in den GitHub Releases bereit:
https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest

## Aus dem Repository bauen

~~~powershell
cd Platforms/Windows
npm install
npm test
npm run dist:win
~~~

Die Installer- und Portable-EXE-Dateien werden im Ordner dist/ erzeugt. Die GitHub-Actions-Workflows prüfen die Windows-Quellen und bauen x64 und ARM64 separat.
