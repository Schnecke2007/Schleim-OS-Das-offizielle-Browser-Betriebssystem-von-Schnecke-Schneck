# Schleim Browser für Windows

<badge>Entwicklungsstand – noch kein Release</badge>

Die Windows-Version wird auf einen eigenständig gebrandeten Firefox-Quellbuild umgestellt. Die aktive Startoberfläche ist eine native .NET-10-Windows-Forms-Anwendung. Sie startet die mitgelieferte Firefox-Desktop-Laufzeit als eigenen Prozess. Webseiten und Browseroberfläche laufen damit in Firefox selbst – nicht in Electron, Chromium oder WebView2.

**Wichtig:** Der native Launcher und die Firefox-Quellbuild-Konfiguration sind angelegt. Der vollständige Firefox-Build für x64 und ARM64, die Paketintegration und die Ende-zu-Ende-Tests sind noch nicht erfolgreich nachgewiesen. Es gibt deshalb noch keine freigegebene neue Windows-Installer- oder Portable-Version.

## Aktueller Aufbau

- **Windows:** nativer .NET-Launcher plus eigenständig gebrandeter Firefox-Quellbuild (Gecko)
- **Android:** bestehende Android-App mit GeckoView bleibt erhalten
- **Branding:** eigener Produktname „Schleim Browser“, eigene Markenressourcen und das Schleim-Farbschema
- **Erweiterungen:** Firefox Desktop stellt seinen nativen WebExtension-/Add-on-Manager bereit. Die vorhandene Chromium-Erweiterung von Schleim OS ist nicht automatisch Firefox-kompatibel und benötigt eine gesonderte Prüfung und Anpassung.
- **Lizenz:** Firefox-Quellcode unter MPL 2.0; die Distributionspakete müssen die Lizenzhinweise und den korrespondierenden Quellstand dokumentieren.

## Bereits angelegt

- Native Profilverwaltung mit lokal getrennten Firefox-Profilordnern
- Profile erstellen und löschen, einschließlich des letzten Profils
- Temporärer privater Gaststart mit anschließender Bereinigung
- Zustimmung zum Schleim-Design beim ersten Start; bei Ablehnung wird der Launcher geschlossen. Es findet keine automatische Selbstdeinstallation statt.
- Quellrevision von Mozilla Firefox fest gepinnt
- Eigene Firefox-Branding-Konfiguration, Markenstrings und Icon-Generator
- Schleim-Farbschema für die native Firefox-Browseroberfläche
- Getrennte Build-Konfigurationen für Windows x64 und Windows ARM64
- Windows-CI kompiliert den nativen Launcher für beide Zielarchitekturen. Sie baut derzeit noch nicht die komplette Firefox-Engine.

## Noch nicht portiert oder nachgewiesen

Die bisherigen Windows-Electron-Funktionen sind nicht automatisch in den neuen nativen Launcher übernommen worden. Noch offen sind insbesondere:

- Schleim-Konto, GitHub Device Flow und SchleimCloud-Synchronisierung bzw. -Wiederherstellung
- gemeinsames Android-/Windows-Backup
- lokaler Passwortmanager und DPAPI-Integration
- WireGuard-Profilverwaltung und VPN-Steuerung
- Registrierung als HTTP-/HTTPS-Standardbrowser und Windows-Benachrichtigungen
- vollständige Installations- und Portable-Pakete
- Integration und Kompatibilität der Schleim-OS-Erweiterung mit Firefox Desktop und GeckoView

Die alten Electron-Quellcodedateien sind im Repository vorerst noch als nicht aktiver Altbestand vorhanden. Das aktive Windows-Paket und die neue Windows-CI verwenden sie nicht mehr. Die alte automatische Windows-Veröffentlichung ist deaktiviert, damit kein Chromium-basiertes Paket versehentlich als neue Fork-Version veröffentlicht wird.

## Build-Voraussetzungen

Mozilla dokumentiert Windows x64 als unterstützten Windows-Buildhost. Windows x64 und Windows ARM64 sind Firefox-Zielarchitekturen; der Build beider Ziele muss auf einem geeigneten x64-Host erfolgen. Mozilla nennt mindestens 40 GB freien Speicherplatz und empfiehlt 8 GB RAM oder mehr.

- Windows 10/11 x64
- MozillaBuild gemäß der [offiziellen Firefox-Windows-Buildanleitung](https://firefox-source-docs.mozilla.org/setup/windows_build.html)
- Git und Python
- .NET 10 SDK
- ausreichend freier Speicherplatz für den vollständigen Firefox-Quellbuild

## Firefox-Quellbuild vorbereiten

Im Repository-Root in PowerShell:

```powershell
./Platforms/Windows/firefox-fork/prepare-source.ps1 -Architecture x64
# Für ARM64:
./Platforms/Windows/firefox-fork/prepare-source.ps1 -Architecture arm64
```

Danach die MozillaBuild-Shell öffnen, in den vorbereiteten Firefox-Quellordner wechseln und zuerst die Buildumgebung einrichten:

```bash
./mach bootstrap
```

Im interaktiven Setup Firefox für Desktop auswählen und die Lizenzbedingungen prüfen. Anschließend zum Repository-Root zurückkehren und den Quellbuild starten:

```bash
./Platforms/Windows/firefox-fork/build-firefox.sh x64
# oder:
./Platforms/Windows/firefox-fork/build-firefox.sh arm64
```

Das Skript führt `mach configure`, `mach build` und `mach package` aus und legt die erzeugte Firefox-Laufzeit anschließend unter `Platforms/Windows/vendor/firefox/win-x64` bzw. `Platforms/Windows/vendor/firefox/win-arm64` ab. Die gepinnte Mozilla-Quellrevision steht in `firefox-fork/source-revision.txt`.

## Nativen Launcher kompilieren

Nach erfolgreichem Firefox-Staging:

```powershell
dotnet publish ./Platforms/Windows/NativeLauncher/SchleimBrowser.Launcher.csproj -c Release -r win-x64 --self-contained true -o ./Platforms/Windows/dist/x64
dotnet publish ./Platforms/Windows/NativeLauncher/SchleimBrowser.Launcher.csproj -c Release -r win-arm64 --self-contained true -o ./Platforms/Windows/dist/arm64
```

Der Launcher erwartet die Firefox-Laufzeit im Unterordner `Firefox` neben `SchleimBrowser.exe`. Die Projektdatei übernimmt die zur Runtime-ID passende Laufzeit aus `Platforms/Windows/vendor/firefox/win-x64` oder `Platforms/Windows/vendor/firefox/win-arm64`.

## Status und Freigabe

Der aktuelle CI-Lauf prüft den nativen Launcher für x64 und ARM64 sowie die vorhandenen Node-Hilfstests. Er beweist noch keinen erfolgreichen Firefox-Quellbuild und keine vollständige Browserdistribution. Der Windows-Releaseworkflow bleibt deshalb absichtlich gesperrt, bis beide Engine-Ziele, Erweiterungen, Profile, Installation, Portable-Modus und MPL-Hinweise getestet sind.
