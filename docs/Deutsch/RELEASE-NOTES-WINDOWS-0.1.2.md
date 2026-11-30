# Schleim Browser für Windows 0.1.2

**Build-Datum:** 30. November 2026  
**Letzter erfolgreicher Build:** [GitHub Actions – Build #103 (Run 46436915151)](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/actions/runs/46436915151)  
**Status:** Erfolgreich für Windows x64 und ARM64

## Windows-Pakete

Der letzte abgeschlossene CI-Build #103 hat beide Architekturjobs erfolgreich abgeschlossen. Ein neuerer Lauf, Build #114, wird derzeit ausgeführt: [aktuellen Lauf ansehen](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/actions/workflows/windows-browser.yml). Seine Ergebnisse stehen noch aus.

- Windows x64 – Installer und portable EXE
- Windows ARM64 – Installer und portable EXE

Syntaxprüfung, Windows-Browser-Unit-Tests, Paketierung und Prüfung der EXE-Ausgaben waren erfolgreich. Die beiden ZIP-Artefakte wurden am 30. November 2026 erstellt und sind bis zum 30. Dezember 2026 verfügbar.

## Änderungen und Fehlerbehebungen

- Windows Browser 0.1.2 mit gemeinsamer Schleim-OS-Extension und desktopoptimierter Electron-/Chromium-Oberfläche.
- Tab-URLs werden vor dem Speichern normalisiert.
- Nicht erlaubte Web-Schemes wie `javascript:` werden als Suchtext behandelt und nicht ausgeführt.
- Profilgetrennter Passwortmanager mit Windows `safeStorage`/DPAPI: manuelles Speichern, Anzeigen, Kopieren und Löschen.
- Verschlüsselte WireGuard-Profilverwaltung mit Import einer lokalen `.conf`-Datei.
- Verbindung und Trennung über den installierten WireGuard-Windows-Dienst; Administratorrechte können erforderlich sein.
- Der CI-Workflow prüft Installer und portable EXE für x64 und ARM64.

## Bekannte Einschränkungen

Dies ist ein erfolgreicher CI-Build, aber noch kein dauerhaftes GitHub-Release. Vor einer öffentlichen Veröffentlichung sollten die Pakete auf realer Windows-Hardware getestet werden. Die Dateien sind nicht mit einem öffentlichen Code-Signaturzertifikat signiert; Windows SmartScreen kann deshalb eine Warnung anzeigen.

Der Windows-Passwortmanager bietet manuelles Speichern, Anzeigen, Kopieren und Löschen, aber noch kein GeckoView-Autofill und keine Android-Gerätesperre. Der Windows-WireGuard-Tunnel arbeitet systemweit nach `AllowedIPs` und ist nicht auf die Browser-App begrenzt. Android Keystore und Android `VpnService` sind plattformspezifische Integrationen und nicht 1:1 portiert.

## Download

Öffne den [erfolgreichen Build #103](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/actions/runs/46436915151) und lade unter **Artifacts** das ZIP für deine Architektur herunter. Jedes ZIP enthält Installer und portable EXE.

## Verifizierter Stand

Der erfolgreiche Build #103 basiert auf Commit `7c6e229` vom 30. November 2026. Der neuere Branch-Stand wird in Build #114 geprüft; dieser Lauf ist noch nicht abgeschlossen. Beide Windows-Architekturjobs des Builds #103 sind abgeschlossen und erfolgreich.
