# Schleim Browser für Windows

**Entwicklungsstand – neuer Firefox-Fork und Downloadpakete werden derzeit gebaut und geprüft.**

Schleim Browser für Windows verwendet einen eigenständig gebrandeten Firefox-Quellbuild. Die Start- und Profiloberfläche ist eine native .NET-10-Anwendung. Webseiten und Browseroberfläche werden vollständig von Firefox/Gecko gerendert. Electron, Chromium und WebView2 sind nicht Teil des neuen aktiven Browser-Unterbaus.

## Funktionen

- Lokale Profile, privater Gaststart und Einwilligungsdialog beim ersten Start
- Native Firefox-WebExtensions und XPI-Add-ons; die Schleim-Erweiterung wird in den Firefox-Quellbuild integriert
- GitHub-Geräteanmeldung und verschlüsselte SchleimCloud-Profilsicherung
- Gemeinsames Backupformat mit der Android-App auf GeckoView-Basis
- Lesezeichen-, Verlauf-, Tab- und Passwortsicherung
- Lokaler Passwortmanager mit Windows-DPAPI-Schutz und expliziter Speichern-/Ausfüllen-Aktion
- WireGuard-Konfigurationen importieren, verbinden, trennen, entfernen, sichern und wiederherstellen
- Registrierung als Windows-Standardbrowser-Option und Testbenachrichtigung
- Getrennte Anzeige der Firefox-Engine-Version; Android verwendet unabhängig davon GeckoView

## Sicherheit

GitHub-Sitzung, Cloud-Passwort, lokaler Passwortspeicher und WireGuard-Konfigurationen werden vom Native Host mit DPAPI gesichert. Für geräteübergreifende Backups kommt zusätzlich PBKDF2-HMAC-SHA256 mit AES-256-GCM zum Einsatz. Cookies und aktive Website-Sitzungen werden nicht synchronisiert.

**Wechsel von Windows 0.2.x:** Lokale Electron-Profile werden nicht automatisch in Firefox-Profile kopiert. Erstelle in der alten Version vor dem Wechsel eine verschlüsselte Cloud-Sicherung und stelle sie danach im Firefox-Fork wieder her. Cookies und aktive Website-Sitzungen werden nicht übernommen.

Die lokale DPAPI-Verschlüsselung ist an das Windows-Benutzerkonto gebunden. Für einen Gerätewechsel muss die verschlüsselte Cloud-Sicherung verwendet werden.

## Build und Downloads

Der Firefox-Quellstand ist auf Version **161.0.1** festgelegt. Die GitHub-Actions-Pipeline erstellt Windows-x64- und ARM64-Pakete aus demselben Quellstand. Pro Architektur werden ein Installer (EXE) und ein portables ZIP erzeugt.

Die Release-Veröffentlichung erfolgt erst nach erfolgreichen Engine-Builds, Native-Host- und XPI-Smoke-Tests. Die frühere Windows-Version 0.2.x bleibt ein separater Legacy-Build mit Electron/Chromium und ist nicht der neue Firefox-Fork.

## Noch offen

- vollständiger Quellbuild und Installer-/Portable-Prüfung auf realen x64- und ARM64-Geräten
- Ende-zu-Ende-Test der Cloud-Wiederherstellung mit der Android-App
- reale WireGuard-Tunneltests
- automatischer In-App-Updateprozess für die Firefox-Engine; neue Engine-Builds werden vorerst separat veröffentlicht

Android bleibt auf GeckoView. Die alte Electron-Implementierung liegt nur noch als nicht aktiver Altbestand im Repository.
