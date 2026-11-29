# Schleim Browser für Windows

Dieses Verzeichnis enthält die Windows-Desktop-Ausgabe. Sie lädt die Original-Extension aus dem gemeinsamen Repository und verwendet pro lokalem Profil eine eigene persistente Chromium-Sitzung. Der Browser besitzt eine eigene Adressleiste, Zurück/Vorwärts/Neu-laden, Startseite, mehrere Tabs und eine Profilauswahl.

## Entwicklung

- Node.js 22 oder neuer
- npm install
- npm start

## Windows-Pakete

- npm run dist:win erzeugt einen NSIS-Installer und eine portable EXE.
- Der GitHub-Actions-Workflow baut beide Varianten auf Windows x64 und ARM64.

## Profile und Datenschutz

Profile sind lokale Chromium-Sitzungen mit getrennten Cookies, Website-Daten und Extension-Speicherbereichen. Gast startet in einer frischen Sitzung, deren Daten beim Schließen gelöscht werden. Das Profilverzeichnis wird unter Electron userData abgelegt.

Die Desktop-Ausgabe lädt die gemeinsame Schleim-OS-Extension. Electron unterstützt allerdings nur einen Teil der Chrome-Extensions-APIs; deshalb müssen einzelne Extension-Funktionen (insbesondere Medien-Upload und API-abhängige Hintergrundfunktionen) auf Windows separat getestet werden. Die GitHub-Anmeldung verwendet dieselbe Extension-Konto-Oberfläche. Einstellungen werden im privaten GitHub-Repository über denselben Profilnamen geräteübergreifend gesichert und wiederhergestellt. Die native Android-`BrowserCloudSync`-Sitzung und der Android-Keystore bleiben getrennt; die verschlüsselten Android-Browser- und VPN-Backups sind kein Windows-Browserprofil. GitHub-Tokens werden nicht an Webseiten weitergereicht.

Vor einer öffentlichen Veröffentlichung sind Windows-Installer und portable EXE auf Windows zu testen und zu signieren. Ohne Code-Signatur kann Windows SmartScreen eine Warnung anzeigen.


## Cross-device profile sync

For Schleim OS settings backups, use the same GitHub account and the same profile name on each device. The default profile `Standard` keeps the existing backup location. Other profiles use a normalized name-based folder in the private `schleim-os-cloud` repository, so a profile named `Privat` on Android and Windows resolves to the same backup path. Settings backup and restore remain explicit account actions; website cookies, passwords and local browsing history are not uploaded as plain data. The encrypted Android browser/VPN backup remains separately protected by the cloud passphrase.
