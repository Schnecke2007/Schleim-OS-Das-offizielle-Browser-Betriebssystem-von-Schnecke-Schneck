# Schleim Browser für Windows

**Schleim OS 3.22.6 – nativer Firefox-/Gecko-Browser für Windows x64.**

Der Schleim Browser basiert auf Mozilla Firefox 161.0.1. Die Gecko-Browser-Engine ist enthalten; Firefox muss nicht separat installiert werden.

## Downloads

- [Windows x64 Installer (EXE)](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-x64-Installer.exe)
- [Windows x64 Portable (EXE)](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-x64-Portable.exe)
- [Schleim OS Releases](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest)

## Installation und portable Nutzung

Der Installer zeigt die offiziellen Allgemeinen Geschäftsbedingungen von Schnecke Schneck vor der Installation. Die Annahme ist erforderlich; eine stille Installation ohne Zustimmung wird blockiert.

Die portable EXE zeigt die AGB ebenfalls beim ersten Start. Nach der Annahme entpackt sie den Browser in den benachbarten Ordner `Schleim-Browser-Portable`. Darin liegt das portable Firefox-Profil unter `profile`. Bei unverändertem Build werden die Programmdateien nicht erneut entpackt. Eine neuere Version aktualisiert die Browserdateien und lässt das Profil bestehen.

Zum Verschieben müssen die portable EXE und der Ordner `Schleim-Browser-Portable` zusammen an den neuen Ort kopiert werden. Der Browser benötigt keine separate Firefox-Installation.

## Browserfunktionen

- Native Mozilla Firefox-/Gecko-Engine.
- Braunes Browserdesign rund um `#251205`; kein Hell-/Dunkel-Umschalter.
- Schleim OS wird beim Browserstart und in jedem neuen Tab geöffnet.
- Mozilla Accounts und Firefox Sync sind deaktiviert.
- Das Schleim-Konto nutzt den GitHub Device Flow als externe Anmeldung.
- NextDNS-over-HTTPS ist fest konfiguriert und durch eine gesperrte Enterprise-Policy nicht über die Browseroberfläche änderbar.
- Der integrierte Rechtliches-Bereich enthält die bereitgestellten deutschen, englischen und niederländischen Rechtstexte.

## Schleim-Konto und gemeinsames Backup

Windows verwendet denselben verschlüsselten Backup-Pfad `schleim-browser/profile-v1.enc` und dasselbe gemeinsame Profilformat wie Android. Die Verschlüsselung nutzt AES-256-GCM sowie PBKDF2-HMAC-SHA256 mit 180.000 Iterationen.

Unterstützt werden Lesezeichen, Verlauf (bis zu 5.000 Einträge), gespeicherte Passwörter, regulär geöffnete HTTP(S)-Tabs und unterstützte Profileinstellungen. Das Cloud-Passwort muss auf jedem Gerät selbst eingegeben werden; es wird nicht gespeichert.

Der Abgleich wird vom Nutzer gestartet und ist keine Echtzeit-Synchronisierung. Website-Cookies, aktive Website-Sitzungen, private Fenster und vollständige Firefox-Profil-Datenbanken sind nicht Teil des gemeinsamen Windows-/Android-Backups. Private Fenster, Cache und Downloads werden nicht übertragen.

## Bekannte Grenzen

Der CI-Test bestätigt die Paketprüfung und den Start der Firefox-Programmdatei mit Versionskontrolle. Er ersetzt keinen vollständigen visuellen Desktop- und Alltagstest auf einem normalen Windows-PC. Windows-Pakete sind nicht mit einem öffentlichen Code-Signaturzertifikat signiert; SmartScreen kann eine Warnung anzeigen.
