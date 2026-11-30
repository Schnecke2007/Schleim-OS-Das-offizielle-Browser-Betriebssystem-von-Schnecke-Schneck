# Schleim Browser für Windows 0.1.2

**Version:** 0.1.2  
**Build-Datum:** 30. November 2026  
**Verifizierter Windows-Build:** [GitHub Actions #133](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/actions/runs/46446585501)  
**Build-Status:** Erfolgreich für x64 und ARM64

## Installationspakete

| Windows-Architektur | Installationsdatei |
|---|---|
| x64 | `Schleim-Browser-Windows-0.1.2-x64-Installer.exe` |
| ARM64 | `Schleim-Browser-Windows-0.1.2-arm64-Installer.exe` |

Beide Architekturjobs haben Syntaxprüfung, Unit-Tests, Installer-Erstellung, EXE-Prüfung und Artefakt-Upload erfolgreich abgeschlossen. Die CI-Artefakte aus Build #133 sind bis zum 30. Dezember 2026 verfügbar. Nach dem Merge in `main` veröffentlicht der Windows-Release-Workflow die Installer dauerhaft als Assets des aktuellen GitHub-Releases.

## Funktionen

- Desktop-Browser auf Basis von Electron und Chromium mit gemeinsamer Schleim-OS-Extension.
- Getrennte lokale Profile und Gastmodus.
- Tabs, Adressleiste, Lesezeichen, Verlauf, Downloads, Kontextmenüs, Drucken und PDF-Export.
- Profilgetrennter Passwortmanager mit Electron `safeStorage` und Windows-DPAPI.
- Verschlüsselte WireGuard-Profilverwaltung und Verbindung über den installierten WireGuard-Windows-Dienst.
- Unterstützung für Windows x64 und ARM64.

## Plattformhinweise und Einschränkungen

Die Windows-Version verwendet Electron/Chromium; Android verwendet Mozilla GeckoView. Android-Keystore-Biometrie, GeckoView-Autofill und appgebundene Android-`VpnService`-Funktionen sind keine identischen Windows-Funktionen. Der Windows-WireGuard-Tunnel arbeitet systemweit nach `AllowedIPs`; Administratorrechte können erforderlich sein.

Die Installer sind derzeit nicht mit einem öffentlichen Code-Signaturzertifikat signiert. Windows SmartScreen kann deshalb beim ersten Start eine Warnung anzeigen. Prüfe die Herkunft der Datei und lade sie ausschließlich aus dem offiziellen GitHub-Release.

## Installation

Lade den Installer für deine Architektur herunter, starte die EXE und wähle den Installationsort. Anschließend findest du Schleim Browser im Startmenü und – sofern ausgewählt – auf dem Desktop.
