# Schleim Firefox Fork für Windows

Dieser Ordner enthält die Build-Konfiguration für einen eigenständig gebrandeten Firefox-Quellbuild. Der Windows-Browser soll Firefox selbst als Browseroberfläche und Gecko-Engine verwenden. Electron, Chromium, WebView2 und WebContentsView gehören nicht zum Zielaufbau.

## Quelle und Reproduzierbarkeit

- Upstream: https://github.com/mozilla-firefox/firefox
- Gepinnter Upstream-Commit: siehe `source-revision.txt`
- Lizenz des Firefox-Quellcodes: Mozilla Public License 2.0
- Produktname und Markenressourcen: `branding/`
- Native Browser-Chrome-Farbschema: `branding/theme/browser-chrome.css`; wird beim Vorbereiten direkt in `browser/themes/shared/browser-shared.css` eingebettet.
- Build-Konfiguration: `mozconfig.win64` und `mozconfig.winarm64`

Der Vorbereitungsprozess übernimmt zunächst die vollständige `unofficial`-Branding-Vorlage aus genau diesem Firefox-Quellstand. Danach werden Produkttexte und Schleim-Markenressourcen darübergelegt. Die Verteilung verwendet damit nicht die Mozilla-Firefox-Markenressourcen als Produktbranding. Das Schleim-Farbschema wird direkt in die Firefox-Quellressourcen eingebettet und nicht erst beim Start in Benutzerprofile kopiert.

## Host- und Zielarchitektur

Mozilla führt Windows x64 und Windows ARM64 als Firefox-Zielplattformen. Für Windows-Builds muss jedoch ein unterstützter Windows-x64-Buildhost verwendet werden; Windows auf ARM64 ist laut Mozilla keine unterstützte Windows-Buildhost-Architektur. Daher werden beide Zielarchitekturen auf einem x64-Host gebaut.

Mozilla nennt mindestens 40 GB freien Speicherplatz und empfiehlt 8 GB RAM oder mehr. Ein Firefox-Quellbuild ist erheblich größer und aufwendiger als das bisherige Verpacken einer heruntergeladenen Firefox-EXE.

## Lokaler Build

1. Windows 10/11 x64 verwenden und ausreichend freien Speicherplatz bereitstellen.
2. MozillaBuild aus der offiziellen Mozilla-Dokumentation installieren: https://firefox-source-docs.mozilla.org/setup/windows_build.html
3. Für Windows x64 oder ARM64 in PowerShell ausführen:

```powershell
.PlatformsWindowsirefox-forkprepare-source.ps1 -Architecture x64
# oder:
.PlatformsWindowsirefox-forkprepare-source.ps1 -Architecture arm64
```

4. Die MozillaBuild-Shell öffnen und in den vorbereiteten Quellordner wechseln. Dort den Build starten:

```bash
./mach build
./mach package
```

Alternativ kann das Staging-Skript in der MozillaBuild-Shell nach der Vorbereitung aufgerufen werden:

```bash
./Platforms/Windows/firefox-fork/build-firefox.sh x64
# oder:
./Platforms/Windows/firefox-fork/build-firefox.sh arm64
```

Das Staging-Skript erwartet, dass der vorbereitete Quellbaum und die passende `mozconfig` vorhanden sind.

## Android

Android bleibt von diesem Windows-Quellbuild getrennt. Die Android-App verwendet weiterhin GeckoView als eingebettete Gecko-Engine. Ihre Gradle-Abhängigkeit, APK-Erstellung und GeckoView-Updates bleiben in `Platforms/Android`.

## Status

Die Quellkonfiguration und Branding-Vorbereitung sind angelegt. Ein erfolgreicher Windows-x64- und ARM64-Quellbuild, das native Launcher-Paket sowie vollständige Laufzeit- und Erweiterungstests müssen noch in einer passenden Build-Umgebung nachgewiesen werden. Bis dahin darf dieser Quellfork nicht als veröffentlichte oder vollständig getestete Windows-Version bezeichnet werden.
