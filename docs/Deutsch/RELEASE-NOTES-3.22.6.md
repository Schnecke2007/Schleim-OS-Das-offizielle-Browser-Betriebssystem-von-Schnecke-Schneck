# Schleim OS 3.22.6 – Release Notes

**Veröffentlicht:** 18. Dezember 2026 · **Stable Release** · kein Pre-Release  
**Quellstand des nativen Windows-Browsers:** `4188a89a7024b8e2a55160b3c1131fe1a504e6a2`

## Native Windows-Version

Schleim Browser für Windows basiert auf **Mozilla Firefox/Gecko 161.0.1**. Die veröffentlichte native Version unterstützt Windows x64 und enthält die Browser-Engine; Firefox muss nicht separat installiert werden.

- [Windows x64 Installer (EXE)](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/download/v3.22.6/Schleim-Browser-Windows-x64-Installer.exe)
- [Windows x64 Portable (EXE)](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/download/v3.22.6/Schleim-Browser-Windows-x64-Portable.exe)

Beide Startwege zeigen die Schnecke-Schneck-AGB und verlangen die Zustimmung vor Installation beziehungsweise Entpacken.

### Portable-Version

Die Portable-EXE entpackt den Browser neben sich in `Schleim-Browser-Portable`. Das Firefox-Profil liegt im Unterordner `profile`. Zum Umziehen müssen EXE und Browserordner gemeinsam verschoben werden. Eine separate Firefox-Installation ist nicht erforderlich.

### Enthaltene Funktionen

- Schleim OS als Startseite und Neuer-Tab-Seite.
- Braunes Browser-Design.
- Fest konfigurierte NextDNS-over-HTTPS-Richtlinie.
- Integriertes Schleim-Konto mit GitHub Device Flow.
- Mozilla Accounts und Firefox Sync sind deaktiviert.
- Verschlüsselte Profilsicherung im gemeinsamen Android-kompatiblen Backup-Format. Sicherung und Wiederherstellung werden manuell gestartet; es gibt keine Echtzeit-Synchronisierung.

Das gemeinsame Windows-/Android-Profilformat unterstützt Lesezeichen, Verlauf, gespeicherte Passwörter, regulär geöffnete HTTP(S)-Tabs und unterstützte Profileinstellungen. Cookies, aktive Website-Sitzungen, private Fenster und vollständige Android-XPI-Erweiterungspakete sind nicht Bestandteil des gemeinsamen Backups.

## Unverändert übernommene Komponenten

Die Android-App **0.1.0-alpha34**, die Browser-Extension und die Projektvorlagen wurden aus dem vorherigen Stable-Stand übernommen. Dieses Release enthält kein neues Android-APK.

## CI-Prüfungen

GitHub Actions hat Firefox-Quellintegration, native Skripte, Windows-x64-Build, Paketierung und Paketprüfung erfolgreich ausgeführt. Zusätzlich wurden das Entpacken der Portable-EXE samt Profilordner sowie Start und Versionsanzeige der Anwendung geprüft. Release-Assets, Update-Manifest und SHA-256-Prüfsummen wurden erstellt und verifiziert.

Die CI-Prüfungen ersetzen keinen vollständigen visuellen Praxistest auf einem normalen Windows-Desktop.

## Bekannte Grenzen

- Kein natives ARM64-Paket in dieser Veröffentlichung.
- Cloud-Abgleich nur manuell, nicht in Echtzeit.
- Cookies, aktive Website-Sitzungen und private Fenster werden nicht übertragen.
- Die Chromium-Extension wird nicht automatisch in Firefox installiert.
- Android Auto und Android Automotive OS werden noch nicht unterstützt. Es gibt keinen Fahrzeugbrowser und keine Android-Auto-Audiointegration.

## Installation

1. Lade Installer oder Portable-EXE von der [GitHub-Releaseseite](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/tag/v3.22.6).
2. Prüfe bei Bedarf die Datei mit den [SHA-256-Prüfsummen](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/download/v3.22.6/Schleim-OS-SHA256SUMS.txt).
3. Lies die angezeigten AGB und stimme zu.
4. Bei der Portable-Version müssen EXE und `Schleim-Browser-Portable` zusammenbleiben.

[Windows-Anleitung](WINDOWS-BROWSER.md) · [Android-Anleitung](ANDROID-BROWSER.md) · [Fahrzeugstatus](FAHRZEUGUNTERSTUETZUNG.md)