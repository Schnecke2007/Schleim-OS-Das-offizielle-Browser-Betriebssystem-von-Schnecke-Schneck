# Schleim Browser für Windows

**Schleim Browser 0.1.2** ist die native Desktop-Ausgabe von Schleim OS für Windows. Die Anwendung basiert auf Electron und Chromium und lädt die gemeinsame Original-Extension aus dem Verzeichnis `extension/`.

## Funktionen

- Profil-Auswahl beim ersten Start, bis zu zwölf lokale Profile und Gastmodus
- Getrennte Chromium-Sitzungen mit eigenen Cookies, Website-Daten und Extension-Speichern
- Tabs, Adress- und Suchleiste, gespeicherte Tabs, Lesezeichen und Verlauf
- Downloads über den Windows-Dateidialog
- Kontextmenüs für Links, Bilder und Text
- Drucken, PDF-Export, Seitensuche, Zoom und Vollbild
- Gemeinsame Schleim-OS-Startseite mit Store, Personalisierung, Schleim-Konto und Foto-/Video-Cloud, soweit die Electron-Extension-APIs die jeweilige Funktion unterstützen
- Profilgetrennter Passwortmanager mit Electron `safeStorage` und Windows-DPAPI
- Verschlüsselte WireGuard-Profilverwaltung für den installierten WireGuard-Windows-Dienst

## Windows-Version und Downloads

**Windows-Version: 0.1.2**

| Architektur | Installer | Portable Version |
|---|---|---|
| Windows x64 | [Installer herunterladen](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.2-x64-Installer.exe) | [Portable EXE herunterladen](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.2-x64-Portable.exe) |
| Windows ARM64 | [Installer herunterladen](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.2-arm64-Installer.exe) | [Portable EXE herunterladen](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.2-arm64-Portable.exe) |

Alle vier Pakete werden als Assets in den [GitHub Releases](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest) bereitgestellt. Nutze den Installer für eine normale Windows-Installation. Die portable EXE kann ohne Installation gestartet werden. Wähle immer die Datei, die zur Architektur deines Windows-Geräts passt.

## Installation

Starte den Installer und folge dem Installationsassistenten. Du kannst den Installationsordner auswählen und anschließend Schleim Browser über das Startmenü oder die Desktop-Verknüpfung öffnen.

Für die portable Version genügt es, die passende Portable EXE herunterzuladen und direkt zu starten. Sie benötigt keinen Installationsvorgang.

Die Pakete sind derzeit nicht mit einem öffentlichen Code-Signaturzertifikat signiert. Windows SmartScreen kann deshalb beim ersten Start eine Warnung anzeigen. Prüfe, dass die Datei aus dem offiziellen GitHub-Release stammt.

## Profile, Konto und Cloud

Jedes gespeicherte Profil besitzt einen eigenen Chromium-Speicherbereich. Gastdaten werden beim Schließen des Gastfensters verworfen. Die gemeinsame Sicherung der Schleim-OS-Einstellungen nutzt das private Repository `schleim-os-cloud`; verwende dafür dasselbe GitHub-Konto und denselben Profilnamen wie auf Android. Die Sicherung wird bewusst durch den Nutzer ausgelöst. Lesezeichen, Verlauf und lokale Tabs dieser Windows-Ausgabe bleiben auf dem Gerät. Cookies und aktive Website-Anmeldesitzungen werden nicht als unverschlüsselte Cloud-Daten hochgeladen.

## Passwortmanager und WireGuard

Der Passwortmanager speichert Einträge profilgetrennt über Electron `safeStorage` und die Windows-DPAPI. Speichern, Anzeigen, Kopieren und Löschen erfolgen manuell.

Der WireGuard-Profilmanager speichert importierte Konfigurationsprofile verschlüsselt. Für eine Verbindung muss [WireGuard für Windows](https://www.wireguard.com/install/) installiert sein. Der Windows-Tunnel arbeitet systemweit nach `AllowedIPs`; er ist nicht auf den Browser beschränkt. Administratorrechte können erforderlich sein.

## Plattformunterschiede

Windows verwendet Electron/Chromium; Android verwendet Mozilla GeckoView. Android-Keystore-Biometrie, GeckoView-Autofill/automatisches Speichern und appgebundene Android-`VpnService`-Funktionen sind keine identischen Windows-Funktionen. Electron unterstützt außerdem nicht jede Chrome-Extension-API. Einzelne Erweiterungsfunktionen können sich deshalb plattformabhängig verhalten.

## Entwicklung und eigener Build

Voraussetzungen: Windows 10 oder neuer, Node.js 24 und npm.

```powershell
cd Platforms/Windows
npm install
npm test
npm start
```

Installer und Portable EXE für x64 und ARM64 bauen:

```powershell
npm run dist:win
```

Paketarten getrennt bauen:

```powershell
npm run dist:win:installer
npm run dist:win:portable
```

Die fertigen Dateien liegen in `Platforms/Windows/dist/`. GitHub Actions prüft Syntax und Unit-Tests, baut beide Architekturen und veröffentlicht die Pakete in GitHub Releases.

## Dokumentation und Vorlage

- [Windows-Anleitung – Deutsch](../../docs/Deutsch/WINDOWS-BROWSER.md)
- [Windows guide – English](../../docs/Englisch/WINDOWS-BROWSER.md)
- [Windows-handleiding – Nederlands](../../docs/Niederländisch/WINDOWS-BROWSER.md)
- [Neutrales Windows-Browser-Template für eigene Projekte](../Windows%20Template/README.md)
- [Hauptprojekt](../README.md)
