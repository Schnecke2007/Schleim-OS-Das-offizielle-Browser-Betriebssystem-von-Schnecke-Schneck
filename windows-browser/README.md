# Schleim Browser für Windows

Die Windows-Desktop-App lädt dieselbe Original-Extension aus dem gemeinsamen Schleim-OS-Repository, die auch in der Android-App verwendet wird. Die Windows-Shell basiert auf Electron und Chromium und ist für Maus, Tastatur, große Bildschirme, Windows-Dateidialoge und den Desktopbetrieb optimiert.

## Funktionen

- Profilauswahl beim ersten Start, bis zu zwölf lokale Profile und Profilwechsel
- Gastmodus mit nicht persistenter Chromium-Sitzung
- getrennte Cookies, Website-Daten und Extension-Speicher pro Profil
- gemeinsame Schleim-OS-Startseite, Store, Personalisierung, Schleim Account und Foto-/Video-Cloud, soweit die Electron-Extension-APIs die jeweilige Funktion unterstützen
- Tabs, Wiederherstellung gespeicherter Tabs und Adress-/Suchleiste
- profilgetrennte lokale Lesezeichen und Verlauf
- Downloads über den Windows-Dateispeicherdialog
- Kontextmenü für Links, Bilder und Textauswahl
- Drucken, PDF-Export, Seitensuche, Zoom und Vollbild

Die Desktop-App verwendet Electron/Chromium, während Android Mozilla GeckoView verwendet. Windows enthält einen profilgetrennten Passwortmanager mit Electron `safeStorage` (Windows-DPAPI), manuellem Speichern sowie Anzeigen/Kopieren/Löschen und einen verschlüsselten WireGuard-Profilmanager. Für VPN muss WireGuard für Windows installiert sein; das Aktivieren/Beenden kann Administratorrechte benötigen und routet systemweit nach `AllowedIPs`. Android-Keystore-Biometrie, GeckoView-Autofill/automatisches Speichern und appgebundener VpnService sind nicht 1:1 portiert. Details stehen in der [Windows-Anleitung](../docs/Deutsch/WINDOWS-BROWSER.md).

## Profile und Datenschutz

Profile werden lokal unter dem Electron-Benutzerverzeichnis verwaltet. Lesezeichen, Verlauf und gespeicherte Tabs werden pro Profil getrennt abgelegt. Das Gastprofil verwendet eine nicht persistente Session und wird nicht in die Profilliste aufgenommen. Beim Schließen werden die temporären Gastdaten verworfen.

Die Windows-App synchronisiert derzeit das gemeinsame Schleim-OS-Einstellungsbackup über Schleim Account, wenn auf den Geräten dasselbe GitHub-Konto und derselbe Profilname verwendet werden. Lesezeichen, Verlauf und lokale Tabs dieser Windows-Ausgabe bleiben zunächst lokal. Website-Cookies und aktive Website-Sitzungen werden nicht unverschlüsselt hochgeladen.

GitHub-Tokens werden nicht an Webseiten weitergereicht. Die Desktop-Shell und die eingebetteten Webseiten laufen mit getrenntem Renderer-Kontext, deaktivierter Node-Integration und aktivierter Context Isolation.

## Entwicklung

Voraussetzungen:

- Windows 10 oder neuer
- Node.js 24
- npm

Quellcode starten und testen:

```powershell
cd windows-browser
npm install
npm test
npm start
```

## Windows-Pakete bauen

```powershell
npm run dist:win
```

Nur den Installer oder nur die portable EXE bauen:

```powershell
npm run dist:win:installer
npm run dist:win:portable
```

Der Output liegt in `windows-browser/dist/`.

## CI-Builds

Der GitHub-Actions-Workflow [Build Schleim Browser for Windows](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/actions/workflows/windows-browser.yml) prüft JavaScript-Syntax und Windows-Browser-Unit-Tests und baut Installer sowie portable EXE für Windows x64 und ARM64. **Build 0.1.2 erfolgreich (30.11.2026): x64 und ARM64.** Beide Jobs bestanden Syntaxprüfung, Unit-Tests, Paketierung und EXE-Prüfung. [Windows-CI-Workflow und aktuelle Artefakte öffnen](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/actions/workflows/windows-browser.yml). Beide ZIP-Artefakte enthalten Installer und portable EXE; verfügbar bis 30.12.2026. Dies ist ein CI-Artefakt, noch kein dauerhaftes Release.

Die CI baut beide Paketarten für:

- Windows x64
- Windows ARM64

Jedes Architektur-Artefakt enthält zwei getrennte EXE-Dateien. Die CI-Artefakte haben eine begrenzte Aufbewahrungsdauer. Für dauerhafte Downloads müssen geprüfte Pakete später in einer GitHub-Release veröffentlicht werden.

## Veröffentlichung

Vor einer öffentlichen Veröffentlichung müssen Installer und portable EXE auf realer Windows-Hardware beider Architekturen getestet werden. Die Dateien sind derzeit nicht mit einem öffentlichen Code-Signaturzertifikat signiert; Windows SmartScreen kann deshalb eine Warnung anzeigen. Prüfe immer, dass ein Build aus dem offiziellen Repository stammt.

## Dokumentation

- [Deutsch – Windows Browser](../docs/Deutsch/WINDOWS-BROWSER.md)
- [English – Windows Browser](../docs/Englisch/WINDOWS-BROWSER.md)
- [Nederlands – Windows Browser](../docs/Niederländisch/WINDOWS-BROWSER.md)
- [Android-App](../docs/Deutsch/ANDROID-BROWSER.md)
- [Hauptdokumentation](../README.md)

## Release notes

- [Windows Browser 0.1.2 – Deutsch](../docs/Deutsch/RELEASE-NOTES-WINDOWS-0.1.2.md)
- [Windows Browser 0.1.2 – English](../docs/Englisch/RELEASE-NOTES-WINDOWS-0.1.2.md)
- [Windows Browser 0.1.2 – Nederlands](../docs/Niederländisch/RELEASE-NOTES-WINDOWS-0.1.2.md)
