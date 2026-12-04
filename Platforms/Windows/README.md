# Schleim Browser für Windows

**Version 0.1.7 – aktuelle Windows-Veröffentlichung**

Schleim Browser ist die Windows-Desktop-Ausgabe von Schleim OS. Die Anwendung basiert auf Electron und Chromium und lädt die gemeinsame Schleim-OS-Extension aus dem Repository-Verzeichnis `extension/`.

## Funktionen

- Bis zu zwölf getrennte Browserprofile und ein temporärer Gastmodus
- Tabs, Navigation, Adress-/Suchleiste, gespeicherte Tabs, Lesezeichen und Verlauf
- Lesezeichenleiste unter der Navigationsleiste; Browserwerkzeuge sind im Menü neben dem Profilbutton gruppiert
- Profilgetrennter Passwortmanager mit Windows-DPAPI über Electron `safeStorage`
- Downloads, Windows-Dateidialoge, Kontextmenüs, Drucken, PDF-Export, Seitensuche, Zoom und Vollbild
- Installation, Aktivierung, Deaktivierung und Entfernung kompatibler Chromium-WebExtensions pro Profil
- Mozilla Add-ons Store als Add-on-Katalog; XPI-Import mit Kompatibilitätsprüfung für Chromium/Electron
- Verschlüsselte Schleim-Cloud-Sicherung und Wiederherstellung im Android-kompatiblen `schleim-browser-profile`-Format
- Aktiver Tab wird bei Tabwechsel und unmittelbar vor Cloud-Backups gespeichert
- Separate verschlüsselte WireGuard-Profil-Synchronisierung
- Einstellungen für Desktop-/Mobile-Websiteansicht, Windows-Standardbrowser-Einstellungen, Testbenachrichtigung und Updateprüfung
- Wartungsdialog beim Deinstallieren: Reparatur-Installer öffnen, nach Updates suchen oder deinstallieren
- Android-Browser-Icon für Fenster, Installer und portable Ausgabe

## Cloud-Backup und Wiederherstellung

Windows verwendet dieselbe Cloud-Datei wie Android:

`schleim-browser/profile-v1.enc`

Das Archiv enthält `profile.json` mit den Android-kompatiblen Feldern für Lesezeichen, Verlauf, gespeicherte Tabs, aktiven Tab, Desktopmodus und Passwortmanager. Verschlüsselung und Envelope entsprechen dem gemeinsamen AES-256-GCM/PBKDF2-Format. WireGuard-Profile werden separat unter `schleim-browser/VPN/Server/*.conf.enc` synchronisiert.

Windows-Erweiterungen werden zusätzlich in einem Windows-spezifischen Archivbereich gesichert. Android-XPI-Dateien bleiben im gemeinsamen Backup-Archiv erhalten; GeckoView-exklusive Erweiterungen können nicht in Electron/Chromium ausgeführt werden. Android kann Chromium-Erweiterungen nicht als GeckoView-XPI installieren und lässt bei einer Windows-Sicherung vorhandene Android-XPI-Add-ons unverändert.

## Erweiterungen

Im Browsermenü **Erweiterungen** öffnen und einen Ordner mit einer entpackten, kompatiblen Chromium-Erweiterung samt `manifest.json` auswählen. Unterstützt werden die von Electron implementierten APIs. Eine direkte Installation aus dem Chrome Web Store oder von `.crx`-Dateien wird nicht angeboten.

## Windows-Downloads

| Architektur | Installer | Portable Version |
|---|---|---|
| x64 | [Installer 0.1.6](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.6-x64-Installer.exe) | [Portable 0.1.6](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.6-x64-Portable.exe) |
| ARM64 | [Installer 0.1.6](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.6-arm64-Installer.exe) | [Portable 0.1.6](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.6-arm64-Portable.exe) |

Die Dateien werden nach erfolgreicher Prüfung über das gemeinsame GitHub-Release veröffentlicht. Die portable Ausgabe benötigt keine Installation. Windows SmartScreen kann bei nicht signierten Paketen eine Warnung anzeigen.

## Aus dem Repository bauen

Aus dem Repository-Stamm:

```powershell
cd Platforms/Windows
npm install
npm test
npm run dist:win
```

Die Installer- und Portable-EXE-Dateien werden im Ordner `dist/` erzeugt. Der Release-Workflow baut x64 und ARM64 separat.

## Dokumentation

- [Windows-Browser-Anleitung](../../docs/Deutsch/WINDOWS-BROWSER.md)
- [Englische Anleitung](../../docs/Englisch/WINDOWS-BROWSER.md)
- [Nederlandse handleiding](../../docs/Niederländisch/WINDOWS-BROWSER.md)
- [Windows-Browser-Template](../../Templates/Windows/README.md)
