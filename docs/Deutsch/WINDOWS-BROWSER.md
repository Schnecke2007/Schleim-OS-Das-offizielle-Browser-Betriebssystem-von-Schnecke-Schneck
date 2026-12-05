# Schleim Browser für Windows

**Schleim Browser für Windows 0.2.3** liefert die offizielle Mozilla-Firefox-Desktop-Laufzeit im Installer und in der portablen EXE mit. Firefox wird mit einem eigenen Schleim-Profil in einem nativen Browserfenster gestartet und über `userChrome.css` im Schleim-Farbschema gestaltet. Firefox muss nicht separat installiert werden.

Windows verwendet Firefox Desktop einschließlich nativer Firefox-WebExtensions und XPI-Add-ons. GeckoView bleibt die Engine der Android-App.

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

Installiere den Schleim Browser über den Installer oder starte die portable EXE. Beim ersten Start öffnet sich die Profilauswahl. Nach der Profilauswahl wird das separate Firefox-Fenster mit dem ausgewählten Schleim-Profil geöffnet. Die Firefox-Oberfläche erhält das Schleim-Farbschema. Es wird keine separat installierte Firefox-Version benötigt.

Die Firefox-Laufzeit wird im Build von Mozilla geladen, auf Code-Signatur und Zielarchitektur geprüft und in Installer sowie Portable-EXE eingebettet.

## Engine und Erweiterungen

Firefox-Erweiterungen werden nativ über die Firefox-Add-on-Verwaltung installiert und verwaltet. Die vorhandene Schleim-OS-Chromium-Erweiterung ist nicht automatisch Firefox-kompatibel und benötigt gegebenenfalls eine eigene Firefox-Anpassung.

Die integrierte Schleim-OS-Erweiterung wird aus dem mitgelieferten Ressourcenordner geladen. Falls sie auf einer Electron-Version nicht vollständig unterstützt wird, bleibt die normale Browseroberfläche verfügbar und verwendet die gehostete Schleim-OS-Startseite.

## Profile

Jedes Schleim-Profil erhält eine eigene persistente Electron-Sitzung. Cookies, Website-Daten und lokale Browserdaten sind voneinander getrennt. Der Gastmodus verwendet eine nicht persistente Sitzung, die beim Schließen entfernt wird.

Das letzte gespeicherte Profil kann gelöscht werden. Beim Löschen werden die mit diesem Profil verbundenen lokalen Daten entfernt.

## Schleim-Konto und Cloud

Öffne **Schleim-Konto** über das Browsermenü. Das separate Konto-Fenster unterstützt GitHub Device Flow für das private Repository `schleim-os-cloud`, das lokal mit Windows DPAPI geschützte Cloud-Passwort sowie die gemeinsame Android-/Windows-Sicherung.

Die gemeinsame Sicherung liegt unter `schleim-browser/profile-v1.enc`. Sie enthält `profile.json` mit Browser-Einstellungen, Lesezeichen, Verlauf, offenen Tabs und gespeicherten Schleim-Passwörtern. Die Verschlüsselung verwendet AES-256-GCM und PBKDF2-HMAC-SHA256 mit 180.000 Iterationen. Native Firefox-Profil-Datenbanken, Cookies oder Firefox-exklusive Add-on-Daten sind nicht Bestandteil dieses Formats. WireGuard-Profile werden separat verschlüsselt.

## DNS-Hinweis

Jedes Firefox-Profil erhält dieselbe DNS-over-HTTPS-Konfiguration wie die Android-App (`network.trr.mode = 3`). Die feste Resolver-Adresse wird nicht in der Oberfläche angezeigt. Die Einstellung gilt für Firefox und verändert nicht die Windows-System-DNS-Einstellungen.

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
