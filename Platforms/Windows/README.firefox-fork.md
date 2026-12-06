# Schleim Firefox für Windows – nativer Gecko-Unterbau

Dieser Build erzeugt eine eigenständige Windows-Anwendung auf Basis des offiziellen Mozilla-Firefox-Quellcodes. Er startet **keine** bereits installierte Firefox-Kopie und benötigt zur Laufzeit keine externe Firefox-Installation.

## Aktueller Umfang

- Mozilla-Quellstand ist auf `Tools/FirefoxFork/UPSTREAM_REVISION` festgesetzt.
- Zielplattform des ersten Builds: **Windows x64**.
- Build-Modus: Mozilla Artifact Build. Gecko-C++-/Rust-Komponenten kommen aus den zu diesem Quellstand passenden Mozilla-Build-Artefakten; die Schleim-Branding-Anpassungen werden lokal in den Firefox-Quellbaum eingespielt.
- Das Schleim-Symbol aus `Platforms/Windows/assets/icon.png` wird in die Firefox-Branding-Ressourcen übernommen.
- Android/GeckoView wird durch diesen Windows-Build nicht verändert.

Artifact Mode ist nur für Änderungen geeignet, die keine kompilierten Gecko-C++-/Rust-Komponenten verändern. Für Backend-Änderungen muss auf einen vollständigen nativen Firefox-Build umgestellt werden.

## Voraussetzungen

- Windows 10/11 x64
- Aktuelles MozillaBuild unter `C:\\mozilla-build`
- Visual Studio Build Tools und Windows SDK gemäß Mozilla Windows Build Documentation
- Mindestens 40 GB freier Speicherplatz; 50 GB oder mehr sind für einen problemlosen Arbeitsablauf sinnvoll
- 8 GB RAM mindestens, 16 GB empfohlen
- Git und Python aus MozillaBuild

## Einmalige Einrichtung

1. MozillaBuild von Mozilla installieren und `C:\\mozilla-build\\start-shell.bat` öffnen.
2. Im MozillaBuild-Terminal den Firefox-Quellcode auschecken:

   ```bash
   mkdir -p ~/mozilla-source
   git clone https://github.com/mozilla-firefox/firefox.git ~/mozilla-source/firefox
   cd ~/mozilla-source/firefox
   git checkout 3e9b55ee9bf86e8de3b35bab1770b9474f9cf6dc
   ```

3. Mozilla-Abhängigkeiten mit dem offiziellen Bootstrap vorbereiten. Im Firefox-Quellordner ausführen:

   ```bash
   python3 python/mozboot/bin/bootstrap.py
   ```

   Im Dialog Firefox Desktop und eine Artifact-Build-Konfiguration auswählen. Den Bootstrap vollständig abschließen.
4. In das Schleim-OS-Repository wechseln und den Build starten:

   ```bash
   cd /pfad/zum/Schleim-OS
   bash Tools/FirefoxFork/build-windows.sh
   ```

   Falls der Quellcode an einem anderen Ort liegt:

   ```bash
   SCHLEIM_FIREFOX_SOURCE="$HOME/mozilla-source/firefox" bash Tools/FirefoxFork/build-windows.sh
   ```

## Ausgabe

Bei erfolgreichem Build liegt das portable Paket unter:

`artifacts/firefox-windows-x64/Schleim-Browser-Windows-x64.zip`

Das Paket enthält die von Mozilla erzeugte Firefox-Anwendung mit Gecko-Engine. Der Build legt außerdem `schleim-build-info.json` und eine SHA-256-Prüfinformation ab.

## Wichtige Abgrenzungen

- Der bisherige Windows-Electron-Profilmanager ist noch nicht mit dem nativen Firefox-Browser verschmolzen. Diese erste Stufe baut zunächst den echten Browser-Unterbau reproduzierbar; die Integration der Schleim-Oberfläche, Profile, Cloud-Synchronisierung und Gecko-WebExtensions folgt danach.
- x64 ist das einzige freigegebene Ziel dieser Stufe. Windows ARM64 wird nicht als unterstützt ausgewiesen, bis ein eigener Build erfolgreich durchgelaufen und getestet wurde.
- Der aktuelle lokale Arbeitscontainer ist Linux und hat nicht die Windows-/MozillaBuild-Toolchain. Hier können Quellvorbereitung und Tests ausgeführt werden, aber kein echtes Windows-`firefox.exe` erzeugt oder als erfolgreich getestet ausgegeben werden.
- Die Mozilla-Quelle bleibt MPL-2.0-lizenziert. Schleim-eigene Branding-Ressourcen werden getrennt von Mozilla-Marken geführt.

## Fehlerdiagnose

Das Build-Skript prüft vor dem Start, ob der Quellbaum exakt auf der festgelegten Mozilla-Revision steht. Es bricht bei einer falschen Revision, fehlender Quelle oder falschem Betriebssystem ab, statt stillschweigend einen anderen Browserstand zu bauen.
