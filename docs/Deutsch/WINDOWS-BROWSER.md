# Schleim Browser für Windows

**Schleim Browser für Windows 0.1.5** ist die installierbare Desktopversion von Schleim OS. Die Anwendung basiert auf Electron und Chromium und lädt die gemeinsame Original-Extension aus dem Repository-Ordner `extension/`. Die Oberfläche ist für Maus, Tastatur und große Bildschirme ausgelegt.

## Downloads für Windows

Wähle die Datei passend zur Prozessorarchitektur deines PCs. x64 ist für die meisten Intel- und AMD-PCs vorgesehen; ARM64 ist für Windows-Geräte mit ARM-Prozessor vorgesehen.

| Architektur | Installer | Portable Version |
|---|---|---|
| Windows x64 | [Installer herunterladen](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.5-x64-Installer.exe) | [Portable EXE herunterladen](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.5-x64-Portable.exe) |
| Windows ARM64 | [Installer herunterladen](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.5-arm64-Installer.exe) | [Portable EXE herunterladen](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.5-arm64-Portable.exe) |

Alle vier Dateien sind Bestandteil der Windows-Veröffentlichung in den [GitHub Releases](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest). Die Installationsdateien enden auf `-Installer.exe`; die ohne Installation startbaren Dateien enden auf `-Portable.exe`.

## Installation und Start

**Installer:** Lade den Installer für x64 oder ARM64 herunter und starte die EXE. Folge dem Installationsassistenten und wähle bei Bedarf einen anderen Installationsordner. Danach kannst du Schleim Browser über das Startmenü oder die Desktop-Verknüpfung öffnen.

**Portable Version:** Lade die Portable EXE für deine Architektur herunter und starte sie direkt. Eine Installation ist nicht erforderlich. Verwende die Portable-Datei passend zur Architektur deines Windows-Geräts.

Die Pakete sind derzeit nicht mit einem öffentlichen Code-Signaturzertifikat signiert. Windows SmartScreen kann deshalb beim ersten Start eine Warnung anzeigen. Prüfe vor dem Start, dass die Datei aus dem offiziellen Schleim-OS-GitHub-Release stammt.

## Browserfunktionen

Beim Start und danach ungefähr alle sechs Stunden prüft die App den gemeinsamen Update-Katalog. Bei einer neueren Windows-Version wird der passende Installer für x64 oder ARM64 auf der GitHub-Releases-Seite geöffnet. Download und Installation bestätigst du selbst; es gibt keine stille Installation.

- Bis zu zwölf getrennte lokale Browserprofile und ein Gastmodus mit temporärer Sitzung.
- Eigene Chromium-Sitzung pro Profil mit getrennten Cookies, Website-Daten und Extension-Speicher.
- Tabs, Adress- und Suchleiste, Zurück, Vorwärts, Neu laden und Startseite.
- Profilgetrennte Lesezeichen, Verlauf und gespeicherte Tabs.
- Downloads mit Windows-Dateidialog und Funktion zum Öffnen des Speicherorts.
- Kontextmenüs für Links, Bilder und markierten Text.
- Drucken über den Windows-Druckdialog, PDF-Export, Seitensuche, Zoom und Vollbild.
- Gemeinsame Schleim-OS-Extension mit Startseite, Store, Personalisierung, Schleim-Konto und Foto-/Video-Cloud, soweit die benötigten Extension-APIs von Electron unterstützt werden.

![UI-Vorschau des Windows-Browsers](../screenshots/windows-browser-overview.svg)

![Browser-Menü und Cloud-Backup – UI-Vorschau](../screenshots/windows-browser-menu-cloud.svg)

## Browser-Menü, Lesezeichen und Erweiterungen

Die obere Browserleiste enthält Adresse, Navigation, Profil und ein gemeinsames Browsermenü. Die zweite Leiste ist ausschließlich für Lesezeichen vorgesehen. Downloads, Verlauf, Passwortmanager, WireGuard VPN, Erweiterungen, Cloud, Seitensuche, Drucken, PDF-Export und Updateprüfung findest du im Menü neben dem Profil-Button.

Über **Erweiterungen** kannst du einen Ordner mit einer entpackten Chromium-Erweiterung und `manifest.json` auswählen, installieren, aktivieren, deaktivieren oder entfernen. Die Erweiterungen werden getrennt je Browserprofil gespeichert. Eine direkte Installation aus dem Chrome Web Store oder von `.crx`-Dateien ist in Electron nicht verfügbar. Nicht jede Chrome-Erweiterung und nicht jede Chrome-API funktioniert in Electron.

## Profile, Konto und Cloud

Jedes gespeicherte Profil besitzt einen eigenen Chromium-Speicherbereich. Gastdaten werden beim Schließen des Gastfensters verworfen. Öffne **Browsermenü → Schleim Cloud**, verbinde dein GitHub-Konto und verwende denselben Profilnamen und dasselbe Schleim-Cloud-Passwort wie auf Android. Das Repository `schleim-os-cloud` muss privat sein und deinem Konto gehören.

**Browser-Backup:** Die manuell gestartete Sicherung enthält Lesezeichen, Verlauf, gespeicherte Tabs und Passwortmanager-Einträge. Sie wird mit AES-256-GCM und PBKDF2-HMAC-SHA256 verschlüsselt und unter `schleim-browser/profile-v1.enc` gespeichert. Das ist dasselbe Profilformat wie in der Android-App. Die Windows-spezifischen Erweiterungen werden zusätzlich in diesem verschlüsselten Backup abgelegt; Android installiert diese Chromium-Erweiterungen nicht und lässt vorhandene Android-XPI-Add-ons bei einer Wiederherstellung unverändert.

**VPN-Synchronisierung:** WireGuard-Profile werden separat unter `schleim-browser/VPN/Server/*.conf.enc` verschlüsselt synchronisiert. Gleichnamige lokale Profile mit abweichendem Inhalt werden nicht automatisch überschrieben; der Abgleich meldet einen Konflikt.

Bei jedem Tabwechsel und direkt vor dem Cloud-Backup wird der aktive Tab gespeichert. Die Synchronisierung wird bewusst manuell gestartet und ist keine Live-Synchronisierung jeder Webseitenänderung. Cookies und aktive Website-Anmeldesitzungen werden nicht in dieses Backup aufgenommen.


## Einstellungen und Wartung

Unter **Browsermenü → Einstellungen** kannst du die Desktop-/Mobile-Websiteansicht umschalten, eine Windows-Benachrichtigung testen, die Windows-Standardbrowser-Einstellungen öffnen und manuell nach Updates suchen. Windows verwendet die Windows-Netzwerk- und App-Einstellungen; Android-spezifische DNS-over-HTTPS- und Standardbrowser-Rollen werden nicht identisch übernommen.

Beim Deinstallieren zeigt der Assistent einen Wartungsdialog: **Ja** öffnet den Reparatur-Installer, **Nein** prüft Updates, **Abbrechen** führt die vollständige Deinstallation fort. Reparatur und Updateprüfung behalten lokale Browserprofile und starten den offiziellen Installer.

## Passwortmanager und WireGuard

Der Passwortmanager speichert Einträge profilgetrennt über Electron `safeStorage` und die Windows-DPAPI. Speichern, Anzeigen, Kopieren und Löschen erfolgen manuell. GeckoView-Autofill und automatisches Speichern der Android-App sind keine Windows-Funktionen.

Der WireGuard-Profilmanager speichert importierte Konfigurationsprofile verschlüsselt und kann sie über den Cloud-Bereich mit Android abgleichen. Für eine Verbindung muss [WireGuard für Windows](https://www.wireguard.com/install/) installiert sein. Der Windows-Tunnel arbeitet systemweit nach den Einstellungen in `AllowedIPs`; er ist nicht auf den Browser beschränkt. Administratorrechte können erforderlich sein. Das unterscheidet sich vom appgebundenen Android-`VpnService`.

## Systemanforderungen und Plattformunterschiede

- Windows 10 oder neuer.
- x64- oder ARM64-Prozessor; verwende jeweils das passende Paket.
- Android verwendet Mozilla GeckoView, Windows verwendet Electron und Chromium.
- Android-Keystore-Biometrie, GeckoView-Autofill und appgebundene Android-VPN-Routen sind nicht 1:1 in Windows enthalten.
- Electron stellt nicht jede Chrome-Extension-API bereit. Einzelne Erweiterungsfunktionen können sich daher plattformabhängig verhalten.

## Entwicklung und eigener Build

Voraussetzungen: Windows 10 oder neuer, Node.js 24 und npm.

```powershell
cd Platforms/Windows
npm install
npm test
npm start
```

Installer und Portable EXE für beide Architekturen lokal bauen:

```powershell
npm run dist:win
```

Einzelne Paketarten können separat erstellt werden:

```powershell
npm run dist:win:installer
npm run dist:win:portable
```

Die fertigen Dateien liegen in `Platforms/Windows/dist/`. Die GitHub-Actions-Workflows prüfen Syntax und Unit-Tests, bauen x64 und ARM64 und veröffentlichen die geprüften Pakete in den GitHub Releases.

## Quellcode und Vorlage

- [Windows-Anwendung und Quellcode](../../Platforms/Windows/README.md)
- [Neutrales Windows-Browser-Template für eigene Projekte](../../Templates/Windows/README.md)
- [Hauptprojekt](../../README.md)
- [Android-App](ANDROID-BROWSER.md)
