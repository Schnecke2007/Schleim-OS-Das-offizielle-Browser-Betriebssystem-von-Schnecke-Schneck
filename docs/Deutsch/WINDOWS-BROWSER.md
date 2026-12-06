# Schleim Browser für Windows

**Native Firefox-/Gecko-Version – Windows x64**

Der aktuelle Schleim Browser ist ein eigenständiger nativer Browser auf Basis von **Firefox 161.0.1 und Gecko**. Du musst Mozilla Firefox nicht zusätzlich installieren. Die Windows-Veröffentlichung enthält den nativen Browser und nicht mehr den früheren Electron-Profilmanager.

## Downloads

- [Windows x64 Installer (EXE)](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-x64-Installer.exe)
- [Windows x64 Distribution (ZIP)](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-x64.zip)
- [Aktuelle Release Notes](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest)

Aktuell ist die native Windows-Version für x64 verfügbar. Ein natives ARM64-Paket ist in dieser Veröffentlichung nicht enthalten.

## Installation

1. Lade den Windows-x64-Installer herunter.
2. Starte die EXE-Datei und folge den Installationsschritten von Windows.
3. Starte anschließend Schleim Browser über das Startmenü oder die Desktop-Verknüpfung.

Alternativ kannst du die ZIP-Distribution herunterladen und in einen eigenen Ordner entpacken.

## Schleim-Konto und Cloud-Sicherung

Das Schleim-Konto unterstützt verschlüsselte Sicherung, Wiederherstellung und manuellen Geräteabgleich. Die Sicherung kann folgende Browserdaten enthalten:

- Lesezeichen
- Verlauf
- Cookies
- gespeicherte Passwörter
- geöffnete Tabs

Die Daten werden nicht automatisch in Echtzeit synchronisiert. Starte Sicherung und Wiederherstellung manuell über das Schleim-Konto.

## Hinweise

- Firefox ist bereits Bestandteil des nativen Browserpakets. Eine zusätzliche Mozilla-Firefox-Installation ist nicht erforderlich.
- Die vorhandene Chromium-Version der Schleim-OS-Extension wird nicht automatisch in den nativen Firefox-Browser übernommen.
- Die automatischen CI-Prüfungen haben das Paket und den Start der ausführbaren Datei kontrolliert. Ein vollständiger visueller Desktop-Test war nicht Bestandteil dieses CI-Laufs.
- Die alten Windows-0.2.x-Installer des Electron-Managers sind eingestellt. Die alten Quelltexte bleiben aus historischen Gründen im Repository erhalten.

[Zurück zur Projekt-README](../../README.md)
