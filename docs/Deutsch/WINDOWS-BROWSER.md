# Schleim Browser für Windows

**Entwicklungsstand – noch keine neue Windows-Veröffentlichung**

Schleim Browser für Windows wird auf einen eigenständig gebrandeten Firefox-Quellbuild umgestellt. Die Start- und Profiloberfläche ist eine native .NET-10-Windows-Forms-Anwendung. Sie startet Firefox als eigenes Programmfenster. Webseiten werden von Firefox/Gecko gerendert. Electron, Chromium und WebView2 sind nicht Teil des neuen aktiven Windows-Pakets.

## Architektur

- Windows: nativer .NET-Launcher plus Firefox-Quellbuild
- Android: GeckoView bleibt unverändert erhalten
- Markenname, Texte und Symbole werden aus der eigenen Schleim-Branding-Konfiguration gebaut
- Firefox-Erweiterungen werden später über die native Firefox-Add-on-Verwaltung unterstützt. Die aktuelle Schleim-OS-Chromium-Erweiterung muss vorher separat angepasst und getestet werden.
- Firefox-Quellcode wird unter MPL 2.0 verwendet; Quellrevision und Lizenzhinweise werden im Distributionspaket dokumentiert.

## Vorhandene Funktionen

- Lokale Profile erstellen, auswählen und löschen
- Getrennte Firefox-Profilverzeichnisse
- Privater, temporärer Gaststart
- Einwilligungsdialog beim ersten Start
- Schleim-Farbschema wird beim Firefox-Quellbuild in die native Browseroberfläche integriert

## Noch offen

SchleimCloud-Anmeldung und -Synchronisierung, gemeinsames Android-/Windows-Backup, Passwortmanager, WireGuard, Windows-Standardbrowserregistrierung, Benachrichtigungen sowie Installer- und Portable-Pakete sind noch nicht in den nativen Launcher portiert oder vollständig getestet.

Die alten Electron-Dateien bleiben vorübergehend als nicht aktiver Altbestand im Repository. Die aktive Paketdefinition nutzt sie nicht mehr. Der alte automatische Releaseworkflow ist deaktiviert.

## Build

Mozilla unterstützt Windows x64 als Buildhost und Windows x64/ARM64 als Zielarchitekturen. Auch das ARM64-Ziel muss von einem geeigneten x64-Host gebaut werden. Benötigt werden Windows 10/11 x64, MozillaBuild, Git, Python, das .NET-10-SDK und mindestens 40 GB freier Speicherplatz.

PowerShell im Repository-Root:

```powershell
./Platforms/Windows/firefox-fork/prepare-source.ps1 -Architecture x64
# oder:
./Platforms/Windows/firefox-fork/prepare-source.ps1 -Architecture arm64
```

Anschließend in der MozillaBuild-Shell in den vorbereiteten Firefox-Quellordner wechseln und zuerst `./mach bootstrap` ausführen. Im interaktiven Setup Firefox für Desktop auswählen und die Lizenzbedingungen prüfen. Danach zum Repository-Root zurückkehren:

```bash
./Platforms/Windows/firefox-fork/build-firefox.sh x64
# oder:
./Platforms/Windows/firefox-fork/build-firefox.sh arm64
```

Den nativen Launcher nach dem Firefox-Staging kompilieren:

```powershell
dotnet publish ./Platforms/Windows/NativeLauncher/SchleimBrowser.Launcher.csproj -c Release -r win-x64 --self-contained true -o ./Platforms/Windows/dist/x64
dotnet publish ./Platforms/Windows/NativeLauncher/SchleimBrowser.Launcher.csproj -c Release -r win-arm64 --self-contained true -o ./Platforms/Windows/dist/arm64
```

## Release-Status

Die CI kompiliert derzeit den nativen Launcher für x64 und ARM64. Sie baut noch nicht die vollständige Firefox-Engine und erzeugt keine freigegebenen Installer. Der Windows-Release bleibt deaktiviert, bis Quellbuild, Erweiterungen, Profile, Installation, Portable-Modus und MPL-Compliance erfolgreich geprüft sind.
