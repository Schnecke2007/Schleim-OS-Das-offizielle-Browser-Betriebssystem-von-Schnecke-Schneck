# Schleim Browser für Windows

**Schleim Browser für Windows 0.2.1** verwendet den installierten **Mozilla Firefox** als tatsächliche Browser-Engine. Electron dient ausschließlich als Profilmanager und für separate Schleim-Konto-Fenster. Webseiten werden in einem nativen Firefox-Prozess gerendert, nicht in Chromium oder einer Electron-WebView.

## Voraussetzungen

- Windows x64 oder Windows ARM64
- Installierter Mozilla Firefox für Windows. Firefox wird nicht mit dem Schleim-Browser-Installer ausgeliefert.
- Optional: WireGuard für Windows für die VPN-Funktionen.

Firefox herunterladen: https://www.mozilla.org/firefox/new/

## Windows-Pakete

Der GitHub-Release-Workflow baut Installer und portable EXE für beide Architekturen:

| Architektur | Installer | Portable Version |
|---|---|---|
| Windows x64 | Installer 0.2.1 | Portable EXE 0.2.1 |
| Windows ARM64 | Installer 0.2.1 | Portable EXE 0.2.1 |

Die Pakete werden nach erfolgreichem Build an die [GitHub Releases](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest) angehängt. Firefox muss separat installiert sein.

## Installation und Start

Installiere Firefox von Mozilla. Starte anschließend den Schleim Browser. Beim ersten Start kann der Manager Firefox auf dem System suchen und den eigenen Profilordner für das ausgewählte Schleim-Profil anlegen. Mit **Firefox öffnen** wird der native Firefox-Prozess gestartet.

Wenn Firefox nicht gefunden wird, erscheint die Schaltfläche **Firefox installieren**. Sie öffnet die offizielle Mozilla-Downloadseite.

## Firefox und Add-ons

Schleim Browser startet den echten Firefox-Desktopbrowser. Damit stehen Firefox-Oberfläche, Webstandards und die von deiner Firefox-Version unterstützten WebExtensions zur Verfügung.

Die Schaltfläche **Mozilla Add-ons** öffnet https://addons.mozilla.org/firefox/ im Firefox-Fenster. Erweiterungen installierst und verwaltest du dort direkt über Firefox. Es ist kein Chromium-XPI-Importer beteiligt.

Die bestehende Schleim-OS-Chromium-Erweiterung wird nicht automatisch in Firefox installiert. Sie nutzt Manifest-V3-Service-Worker und Chromium-spezifische APIs; eine Firefox-Version müsste separat angepasst, getestet und für Firefox veröffentlicht werden.

## Profile

Jedes Schleim-Profil erhält einen eigenen Firefox-Profilordner unter den lokalen Anwendungsdaten. Firefox speichert dort seine eigenen Cookies, Website-Daten, Lesezeichen, Verlauf, Zugangsdaten, Add-ons und Einstellungen. Die Schleim-Browser-Profile bleiben voneinander getrennt.

Der Gastmodus verwendet einen temporären Profilordner. Das temporäre Profil wird entfernt, wenn der Firefox-Prozess beendet und die Profilsperre aufgehoben wurde.

## Separates Schleim-Konto-Fenster

Wähle im Manager **Schleim-Konto & Sicherung**. Das Konto-Fenster ist eine eigenständige Desktop-Oberfläche und nicht die in der Schleim-OS-Erweiterung eingebettete Cloud-Seite.

Du kannst dich über GitHub Device Flow am privaten Repository schleim-os-cloud anmelden. Lege anschließend ein Schleim-Cloud-Passwort mit mindestens 12 Zeichen fest. Das Passwort wird lokal über Windows DPAPI geschützt und nicht an GitHub übertragen.

### Firefox-Backup

Die Sicherung umfasst das vollständige Firefox-Profil, einschließlich Einstellungen, Lesezeichen, Verlauf, Cookies, Website-Daten, gespeicherten Anmeldungen und Add-ons, soweit Firefox diese Daten im Profilordner speichert. Cache-, Absturz- und temporäre Dateien werden übersprungen.

Windows verwendet jetzt dieselbe Sicherungsdatei und dasselbe Datenformat wie Android: `schleim-browser/profile-v1.enc`. Das ZIP enthält `profile.json` mit gemeinsamen Browser-Einstellungen, Lesezeichen, Verlauf, offenen Tabs und gespeicherten Schleim-Passwörtern. Die Verschlüsselung ist identisch: AES-256-GCM mit PBKDF2-HMAC-SHA256, 180.000 Iterationen, 16 Byte Salt und 12 Byte IV. Native Firefox-Profil-Datenbanken, Cookies und Firefox-interne Add-on-Daten sind nicht Bestandteil des Android-Datenmodells. VPN-Profile bleiben separat unter `schleim-browser/VPN/Server/*.conf.enc`. Das bisherige Firefox-spezifische Backup `schleim-browser/profile-v1.enc` wird nicht mehr beschrieben; vorhandene Dateien bleiben unverändert.


### VPN-Backup

WireGuard-Profile werden separat unter dem Pfad schleim-browser/VPN/Server/*.conf.enc verschlüsselt synchronisiert. Gleichnamige lokale Profile werden beim Wiederherstellen durch die Cloud-Version aktualisiert; aktive Tunnel werden zuvor getrennt.

### Keine Vermischung mit alten Sicherungen

Die neue Firefox-Datei überschreibt weder:
- schleim-browser/profile-v1.enc – bestehende Android-/Legacy-Browserprofilsicherung.
- schleim-os-backup.json – Schleim-OS-Startseiten-/Erweiterungseinstellungen.

## Sicherheitshinweise

- Verwende nur ein privates GitHub-Repository, das deinem angemeldeten Konto gehört.
- Bewahre dein Schleim-Cloud-Passwort sicher auf. Ohne dieses Passwort können verschlüsselte Backups nicht entschlüsselt werden.
- Firefox muss vor Profilbackup und Profilrestore vollständig beendet sein.
- Die Windows-Pakete sind nicht mit einem öffentlichen Code-Signaturzertifikat signiert; Windows SmartScreen kann daher eine Warnung anzeigen.

## Aus dem Repository bauen

~~~powershell
cd Platforms/Windows
npm install
npm test
npm run dist:win
~~~
