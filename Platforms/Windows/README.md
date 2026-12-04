# Schleim Browser für Windows

**Version 0.2.0 – Firefox-Ausgabe**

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
- Verschlüsselte Sicherung und Wiederherstellung des vollständigen Firefox-Profils
- Separate verschlüsselte Sicherung und Wiederherstellung lokaler WireGuard-Profile
- Lokale Lesezeichen-/Verlaufsspeicherung des bisherigen Windows-Browser-Managers bleibt im Profilverzeichnis erhalten

## Das separate Schleim-Konto-Fenster

Öffne im Schleim-Browser-Manager **Schleim-Konto & Sicherung**. Das eigenständige Fenster unterstützt:

1. Anmeldung am privaten GitHub-Repository schleim-os-cloud über den offiziellen GitHub Device Flow.
2. Festlegen des Schleim-Cloud-Passworts (mindestens 12 Zeichen). Das Passwort wird lokal über Windows DPAPI geschützt und nicht an GitHub übertragen.
3. Vollständige Firefox-Profilsicherung und -Wiederherstellung.
4. WireGuard-VPN-Profile separat sichern und wiederherstellen. Gleichnamige lokale Profile werden beim Wiederherstellen mit der Cloud-Version aktualisiert.

Die Sicherungsdateien sind getrennt:
- schleim-browser/firefox-profile-v1.enc – Firefox-Profil, verschlüsselt mit AES-256-GCM und PBKDF2-HMAC-SHA256.
- schleim-browser/VPN/Server/*.conf.enc – einzelne verschlüsselte WireGuard-Profile.
- schleim-browser/profile-v1.enc – bestehende Android-/Legacy-Browserprofilsicherung; sie wird durch das neue Firefox-Backup nicht überschrieben.
- schleim-os-backup.json – Schleim-OS-Startseiten-/Erweiterungseinstellungen; sie bleibt ebenfalls unverändert.

Firefox muss vor einer Profil-Sicherung oder -Wiederherstellung vollständig geschlossen sein. Der Dialog prüft die Firefox-Profil-Sperre und verhindert die Aktion, solange Firefox das Profil verwendet. Das Backup enthält Firefox-Einstellungen, Lesezeichen, Verlauf, Cookies, Website-Speicher, gespeicherte Anmeldungen und installierte Add-ons, soweit diese im Firefox-Profil abgelegt sind. Cache-, Absturz- und temporäre Dateien werden ausgelassen. Das Archiv ist auf 44 MiB Profilnutzdaten begrenzt.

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
