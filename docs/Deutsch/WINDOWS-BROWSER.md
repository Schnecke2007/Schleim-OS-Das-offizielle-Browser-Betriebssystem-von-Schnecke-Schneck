# Schleim Browser für Windows

**Schleim Browser für Windows 0.2.3** zeigt Webseiten im eigenen Schleim-Browser-Fenster. Die Webansicht verwendet die Chromium-WebEngine, die zusammen mit Electron ausgeliefert wird. Firefox oder Chrome müssen nicht separat installiert werden.

GeckoView ist eine Einbettung von Gecko für Android-Apps und wird nicht als Windows-Engine verwendet. Firefox-exklusive Erweiterungen sind nicht automatisch mit Chromium/Electron kompatibel.

## Voraussetzungen

- Windows x64 oder Windows ARM64
- Keine separate Browserinstallation erforderlich
- Optional: WireGuard für Windows für die VPN-Funktionen

## Windows-Pakete

Der GitHub-Release-Workflow baut Installer und portable EXE für beide Architekturen:

| Architektur | Installer | Portable Version |
|---|---|---|
| Windows x64 | Installer 0.2.3 | Portable EXE 0.2.3 |
| Windows ARM64 | Installer 0.2.3 | Portable EXE 0.2.3 |

Nach erfolgreichem Build werden die Pakete an [GitHub Releases](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest) angehängt.

## Installation und Start

Installiere den Schleim Browser über den Installer oder starte die portable EXE. Beim ersten Start öffnet sich die Profilauswahl. Nach der Profilauswahl wird das eigene Schleim-Browser-Fenster gestartet. Es wird kein externes Firefox-Fenster geöffnet.

Die Chromium-WebEngine ist Bestandteil des Electron-Pakets. Eine zusätzliche Browserinstallation ist nicht erforderlich.

## Engine und Erweiterungen

Die Windows-Version verwendet Electron mit integrierter Chromium-WebEngine. Mozilla GeckoView ist Android-spezifisch und wird hier nicht eingesetzt. Firefox-exklusive XPI-Add-ons können nicht unverändert geladen werden. Die App unterstützt Chromium-kompatible Erweiterungen mit Manifest V2/V3, soweit die verwendeten APIs von Electron unterstützt werden.

Die integrierte Schleim-OS-Erweiterung wird aus dem mitgelieferten Ressourcenordner geladen. Falls sie auf einer Electron-Version nicht vollständig unterstützt wird, bleibt die normale Browseroberfläche verfügbar und verwendet die gehostete Schleim-OS-Startseite.

## Profile

Jedes Schleim-Profil erhält eine eigene persistente Electron-Sitzung. Cookies, Website-Daten und lokale Browserdaten sind voneinander getrennt. Der Gastmodus verwendet eine nicht persistente Sitzung, die beim Schließen entfernt wird.

Das letzte gespeicherte Profil kann gelöscht werden. Beim Löschen werden die mit diesem Profil verbundenen lokalen Daten entfernt.

## Schleim-Konto und Cloud

Öffne **Schleim-Konto** über das Browsermenü. Das separate Konto-Fenster unterstützt GitHub Device Flow für das private Repository `schleim-os-cloud`, das lokal mit Windows DPAPI geschützte Cloud-Passwort sowie die gemeinsame Android-/Windows-Sicherung.

Die gemeinsame Sicherung liegt unter `schleim-browser/profile-v1.enc`. Sie enthält `profile.json` mit Browser-Einstellungen, Lesezeichen, Verlauf, offenen Tabs und gespeicherten Schleim-Passwörtern. Die Verschlüsselung verwendet AES-256-GCM und PBKDF2-HMAC-SHA256 mit 180.000 Iterationen. Native Firefox-Profil-Datenbanken, Cookies oder Firefox-exklusive Add-on-Daten sind nicht Bestandteil dieses Formats. WireGuard-Profile werden separat verschlüsselt.

## DNS-Hinweis

Die vorherigen Firefox-spezifischen DNS-Einstellungen werden von der Chromium-WebEngine nicht übernommen. Die Windows-Version setzt keine systemweite DNS-Richtlinie und verwendet derzeit die DNS-Auflösung von Windows. Eine isolierte NextDNS-DoH-Integration für die Chromium-WebEngine muss separat entwickelt und getestet werden.

## Windows-Einstellungen

Eine Testbenachrichtigung kann über das Browsermenü ausgelöst werden. Die Standardbrowser-Registrierung öffnet die Windows-Standardeinstellungen; Schleim Browser muss dort für HTTP und HTTPS ausgewählt werden. Windows verlangt diese Bestätigung ausdrücklich.

## Sicherheit

- Verwende nur ein privates GitHub-Repository, das deinem angemeldeten Konto gehört.
- Bewahre dein Schleim-Cloud-Passwort sicher auf.
- Windows-Pakete sind möglicherweise nicht mit einem öffentlichen Code-Signaturzertifikat signiert und können eine SmartScreen-Warnung auslösen.

## Aus dem Repository bauen

~~~powershell
cd Platforms/Windows
npm install
npm test
npm run dist:win
~~~
