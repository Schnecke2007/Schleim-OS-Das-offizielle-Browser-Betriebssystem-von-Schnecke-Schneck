# Schleim Browser für Windows

Die Windows-Desktop-App ist die installierbare Desktop-Ausgabe von Schleim OS. Sie basiert auf Electron und Chromium und lädt dieselbe Original-Extension wie die Android-App. Die Oberfläche ist für Maus, Tastatur, große Bildschirme und Windows-Dateidialoge optimiert.

## Funktionen

- Profilauswahl beim ersten Start, bis zu zwölf lokale Profile und Profilwechsel
- Gastmodus mit nicht persistenter Chromium-Sitzung
- getrennte Cookies, Website-Daten und Extension-Speicher pro Profil
- gemeinsame Schleim-OS-Startseite, Store, Personalisierung, Schleim Account und Foto-/Video-Cloud, soweit die Electron-Extension-APIs die jeweilige Funktion unterstützen
- Tabs, Wiederherstellung gespeicherter Tabs und Adress-/Suchleiste
- profilgetrennte lokale Lesezeichen und Verlauf
- Downloads über den Windows-Dateispeicherdialog
- Kontextmenü für Links, Bilder und Textauswahl
- Drucken, PDF-Export, Seitensuche, Zoom und Vollbild
- profilgetrennter Passwortmanager mit Electron `safeStorage`/Windows-DPAPI
- verschlüsselte WireGuard-Profilverwaltung für den installierten WireGuard-Windows-Dienst

## Version und Installer

**Aktuelle Windows-Version: 0.1.2**

| Architektur | Installationsdatei |
|---|---|
| Windows x64 | `Schleim-Browser-Windows-0.1.2-x64-Installer.exe` |
| Windows ARM64 | `Schleim-Browser-Windows-0.1.2-arm64-Installer.exe` |

Der erfolgreiche [Windows-CI-Build #133](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/actions/runs/46446585501) hat beide Installer gebaut und geprüft. Die CI-Artefakte sind bis zum 30. Dezember 2026 verfügbar. Nach dem Merge von PR #21 in `main` hängt der Windows-Release-Workflow die beiden Installer automatisch an das aktuelle GitHub-Release an.

## Installation

Lade den Installer herunter, der zu deinem Prozessor passt (x64 oder ARM64). Starte die EXE, wähle den Installationsort und schließe die Installation ab. Danach findest du Schleim Browser im Startmenü und – sofern ausgewählt – auf dem Desktop.

Die Installer sind derzeit nicht mit einem öffentlichen Code-Signaturzertifikat signiert. Windows SmartScreen kann deshalb beim ersten Start eine Warnung anzeigen. Prüfe, dass die Datei aus dem offiziellen GitHub-Release stammt.

## Plattformunterschiede

Windows verwendet Electron/Chromium; Android verwendet Mozilla GeckoView. Android-Keystore-Biometrie, GeckoView-Autofill/automatisches Speichern und appgebundene Android-`VpnService`-Funktionen sind keine identischen Windows-Funktionen. Der Windows-WireGuard-Tunnel arbeitet systemweit nach `AllowedIPs`; Administratorrechte können erforderlich sein.

## Entwicklung und eigener Build

Voraussetzungen: Windows 10 oder neuer, Node.js 24 und npm.

```powershell
cd Windows
npm install
npm test
npm start
```

Installationspakete für x64 und ARM64 bauen:

```powershell
npm run dist:win
```

Die Installer werden in `Windows/dist/` abgelegt. Die CI prüft die JavaScript-Syntax, führt die Windows-Browser-Unit-Tests aus und baut beide Architekturen.

## Datenschutz

Profile werden lokal getrennt gespeichert. Website-Cookies und aktive Website-Anmeldesitzungen werden nicht in das Schleim-OS-Cloud-Backup hochgeladen. Die Windows-Version synchronisiert ausdrücklich gespeicherte Schleim-OS-Einstellungen über das private Repository `schleim-os-cloud`; Lesezeichen, Verlauf und lokale Tabs bleiben auf dem Gerät.

## Dokumentation

- [Deutsch – Windows Browser](../docs/Deutsch/WINDOWS-BROWSER.md)
- [English – Windows Browser](../docs/Englisch/WINDOWS-BROWSER.md)
- [Nederlands – Windows Browser](../docs/Niederländisch/WINDOWS-BROWSER.md)
- [Windows Template für eigene Browser](../Windows%20Template/README.md)
- [Hauptdokumentation](../README.md)

## Release Notes

- [Windows Browser 0.1.2 – Deutsch](../docs/Deutsch/RELEASE-NOTES-WINDOWS-0.1.2.md)
- [Windows Browser 0.1.2 – English](../docs/Englisch/RELEASE-NOTES-WINDOWS-0.1.2.md)
- [Windows Browser 0.1.2 – Nederlands](../docs/Niederländisch/RELEASE-NOTES-WINDOWS-0.1.2.md)
