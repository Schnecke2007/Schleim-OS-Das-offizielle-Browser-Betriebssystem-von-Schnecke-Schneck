# Schleim Browser für Windows 0.1.2

**Build-Datum:** 30. November 2026  
**Build:** [GitHub Actions 46424293958](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/actions/workflows/windows-browser.yml)

## Windows-Pakete

Der CI-Build hat beide Architekturziele erfolgreich abgeschlossen:

- Windows x64 – Installer und portable EXE
- Windows ARM64 – Installer und portable EXE

Syntaxprüfung, Windows-Browser-Unit-Tests, Paketierung und Prüfung der EXE-Ausgaben waren erfolgreich. Die ZIP-Artefakte sind bis zum 30. Dezember 2026 in GitHub Actions verfügbar.

## Änderungen und Fehlerbehebungen

- Windows Browser 0.1.2 mit aktualisiertem Profil- und Browser-Grundgerüst.
- Tab-URLs werden vor dem Speichern normalisiert.
- Eingaben mit nicht erlaubten Web-Schemes, beispielsweise `javascript:`, werden als Suchtext behandelt und nicht ausgeführt.
- Build-Workflow prüft die erwarteten Installer- und Portable-EXE-Dateien für x64 und ARM64.

## Bekannte Einschränkungen

Diese CI-Ausgabe ist ein Build-Artefakt, noch kein dauerhaftes GitHub-Release. Vor einer öffentlichen Release-Veröffentlichung sollten die Pakete auf realer Windows-Hardware getestet und Code-Signierung sowie SmartScreen-Verhalten geprüft werden.

Windows verwendet Electron/Chromium, Android verwendet GeckoView. Die Android-spezifische Keystore-, Passwortmanager- und WireGuard/VpnService-Integration ist noch nicht vollständig als native Windows-Funktion portiert. Diese Funktionen sind daher nicht Bestandteil der bestätigten Windows 0.1.2-Funktionalität.

## Download

Öffne den [Build 46424293958](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/actions/workflows/windows-browser.yml) und lade unter **Artifacts** das ZIP für deine Architektur herunter. Jedes ZIP enthält Installer und portable EXE.

## Windows-Funktionen im aktuellen Branch

- Profilgetrennter Passwortmanager mit Windows `safeStorage`/DPAPI: manuelles Speichern, Anzeigen, Kopieren und Löschen.
- Verschlüsselte WireGuard-Profilverwaltung mit Import einer lokalen `.conf`-Datei.
- Verbindung/Trennung über den installierten WireGuard-Windows-Dienst; Administratorrechte können erforderlich sein.
- Gemeinsamer Schleim-Konto-Shortcut öffnet die originale Extension-Kontoseite.

Diese neuen Module sind im aktuellen Branch ergänzt und werden durch den nachfolgenden CI-Lauf geprüft. Das Windows-VPN ist systemweit entsprechend `AllowedIPs`, nicht auf die Browser-App begrenzt. Passwort-Autofill und Android-Gerätesperre sind nicht enthalten.
