# Schleim Firefox Browser für Windows – Artifact Build

Dieser Ordner baut das Windows-Paket mit Mozillas offiziellem Artifact-Build-Modus. Die vollständigen Gecko-/C++-/Rust-Komponenten werden nicht erneut lokal kompiliert, sondern als kompatible Binärartefakte aus Mozillas CI bezogen. Lokal werden die Schleim-Markenressourcen, Browser-Chrome-CSS, Erweiterung und Windows-Pakete assembliert.

## Warum dieser Build-Modus?

Die vorherigen vollständigen Firefox-Quellbuilds sind auf den Standard-Windows-Runnern wiederholt mit LLVM-/Rust-Fehlern wegen erschöpftem Speicher abgebrochen. Mozilla beschreibt Artifact Builds ausdrücklich als schnelleren Modus für Änderungen, die keine kompilierten C/C++-/Rust-Komponenten betreffen. Dieser Branch ändert Branding, CSS und Ressourcen – keine native Engine-Implementierung.

Artifact Builds haben eine klare Grenze: C, C++, Rust, WebIDL und andere kompilierte Engine-Dateien dürfen mit diesem Verfahren nicht verändert werden. Für solche Änderungen ist ein separater vollständiger Quellbuild auf einem ausreichend großen Windows-Runner erforderlich.

## Quelle und Reproduzierbarkeit

- Upstream: https://github.com/mozilla-firefox/firefox
- Firefox-Version: siehe `source-release.txt`
- Gepinnter Upstream-Commit: siehe `source-revision.txt`
- Lizenz: Mozilla Public License 2.0 plus weitere Third-Party-Lizenzen
- Produktname und Markenressourcen: `branding/`
- Browser-Chrome-Farbschema: `branding/theme/browser-chrome.css`
- Build-Konfiguration: `mozconfig.win64` und `mozconfig.winarm64`
- Mozilla-Artefakt-Provenienz: wird dem Runtime-Paket als `MOZILLA-ARTIFACT-PROVENANCE.txt` beigefügt.

Der Vorbereitungsprozess übernimmt die `unofficial`-Branding-Vorlage des gepinnten Firefox-Quellstands und ersetzt sie durch Schleim-Markenressourcen. Das Farbschema wird in die Firefox-Quellressourcen eingebettet. Offizielle Mozilla-Markenressourcen werden nicht als Produktbranding verwendet.

## Host- und Zielarchitektur

Der Build läuft auf einem Windows-x64-Host. Mozilla unterstützt Windows x64 als Buildhost und Windows ARM64 als Firefox-Zielplattform. Für beide Zielarchitekturen wird zuerst geprüft, ob passende Mozilla-Artefakte für den gepinnten Stand verfügbar sind. Fehlen sie, bricht der Artifact-Preflight früh ab; das Skript startet ausdrücklich keinen vollständigen C++-Fallback-Build.

## CI-Build

Die GitHub-Actions-Pipeline:

1. lädt den gepinnten Firefox-Quellstand und bereitet das Schleim-Branding vor;
2. stellt den Mozilla-Artefaktcache wieder her;
3. führt `mach configure` und `mach artifact install --verbose --no-tests` aus;
4. assembliert die lokalen Branding-/CSS-/WebExtension-Ressourcen mit `mach build` und `mach package`;
5. prüft Firefox.exe, die eingebettete XPI und die Native-Messaging-Integration;
6. erstellt Installer, portable ZIPs und SHA-256-Prüfsummen für x64 und ARM64.

## Lokaler Build

1. Windows 10/11 x64 und MozillaBuild installieren: https://firefox-source-docs.mozilla.org/setup/windows_build.html
2. Die Quelle und das Branding vorbereiten:

```powershell
./Platforms/Windows/firefox-fork/prepare-source.ps1 -Architecture x64
# oder:
./Platforms/Windows/firefox-fork/prepare-source.ps1 -Architecture arm64
```

3. Den Build aus der MozillaBuild-Shell starten:

```bash
./Platforms/Windows/firefox-fork/build-firefox.sh x64
# oder:
./Platforms/Windows/firefox-fork/build-firefox.sh arm64
```

Das Skript prüft, dass Artifact Mode eingeschaltet ist, und führt vor dem Paketbau einen Artefakt-Preflight aus. Es fällt bei fehlenden Artefakten nicht auf die vollständige Engine-Kompilierung zurück.

## Android

Android bleibt von diesem Windows-Paketbau getrennt. Die Android-App verwendet weiterhin GeckoView als eingebettete Gecko-Engine. Gradle-Abhängigkeit, APK-Erstellung und GeckoView-Updates bleiben in `Platforms/Android`.

## Status und Freigabe

Der Artifact-Build muss für x64 und ARM64 in CI erfolgreich sein. Anschließend sind Installer-/Portable-Start auf realen Windows-Geräten sowie Native Messaging, SchleimCloud-Wiederherstellung und WireGuard-Integration separat zu prüfen. Ein erfolgreicher Artifact Build ist kein Nachweis für lokal geänderte native C++-/Rust-Engine-Komponenten.
