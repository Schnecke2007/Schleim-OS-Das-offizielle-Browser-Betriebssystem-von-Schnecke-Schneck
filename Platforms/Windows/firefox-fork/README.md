# Schleim Browser für Windows – offizielles Gecko-Runtime-Paket

## Neue Build-Architektur

Der Windows-Workflow kompiliert Firefox nicht mehr aus dem Quellcode und verwendet auch nicht Mozillas mach-artifact-Buildsystem. Stattdessen lädt er die offiziellen, von Mozilla signierten Firefox-Release-Installer für die festgelegte Version und Architektur herunter, prüft die Signatur und extrahiert die enthaltene Laufzeit mit 7-Zip.

Danach werden diese Komponenten als Schleim Browser paketiert:

- nativer .NET-10-Windows-Launcher mit Profilverwaltung;
- offizielle Firefox-/Gecko-Laufzeit für Windows x64 oder ARM64;
- vorinstallierte Schleim-Firefox-WebExtension als XPI;
- Schleim-Browser-Chrometheme pro Firefox-Profil über userChrome.css;
- Native Messaging Host, DPAPI-Passwortspeicher und Windows-Integration;
- Inno-Setup-Installer und separates portables ZIP.

## Transparente Abgrenzung

Die Gecko-Engine selbst bleibt die unveränderte, offiziell signierte Mozilla-Binärdatei. Dieses Verfahren erzeugt keinen lokal kompilierten Firefox-Quellfork und verändert keine nativen C++-/Rust-Komponenten. Das Schleim-Branding wird über die native Windows-Anwendung, die WebExtension und das profilbezogene Browser-Chrome-CSS umgesetzt.

Damit entfällt der bisherige ressourcenintensive Firefox-Quellbuild vollständig. Es gibt keinen Artifact-Mode-Preflight und keinen MozillaBuild-Bootstrap mehr im aktiven Workflow.

## Gepinnte Upstream-Version

- Firefox-Version: source-release.txt
- Zugehöriger upstream Quellstand: source-revision.txt
- x64-Quelle: https://ftp.mozilla.org/pub/firefox/releases/<version>/win64/en-US/
- ARM64-Quelle: https://ftp.mozilla.org/pub/firefox/releases/<version>/win64-aarch64/en-US/
- Firefox-SBOM und Lizenzmetadaten werden mit dem Runtime-Paket ausgeliefert.

Die ARM64-Binärdatei wird auf dem x64-Runner nur extrahiert und statisch geprüft. Der x64-Runner führt die ARM64-firefox.exe nicht aus. Ein echter ARM64-Starttest muss auf einem Windows-ARM64-Gerät stattfinden.

## CI-Build

1. Firefox-Versionspin lesen.
2. Offiziellen Mozilla-Installer je Architektur herunterladen.
3. Authenticode-Signatur und Mozilla-Absender prüfen.
4. Firefox mit 7-Zip extrahieren und die PE-Maschinenarchitektur kontrollieren.
5. Mozilla-SBOM speichern und JSON validieren.
6. Firefox-XPI mit Schleim-Manifest und Projektlogo erstellen und unter distribution/extensions installieren.
7. Native Host und .NET-Launcher für dieselbe Architektur publizieren.
8. Native Messaging und x64-Firefox-Start inklusive aktiver Erweiterung smoke-testen.
9. Installer, portable ZIPs und SHA-256-Prüfsummen erzeugen.
10. Erst nach erfolgreichem x64- und ARM64-Paketbau beide Pakete als Alpha-Release veröffentlichen.

## Lokal ausführen

Auf einem Windows-x64-System müssen 7-Zip, .NET 10 SDK, Node.js und Python vorhanden sein:

~~~powershell
choco install 7zip -y
python -m pip install Pillow
python Platforms/Windows/firefox-fork/generate-brand-assets.py --source Platforms/Windows/assets/icon.png --destination Platforms/Windows/assets/generated-branding
./Platforms/Windows/firefox-fork/assemble-official-runtime.ps1 -Architecture x64
~~~

Danach können Native Host und Launcher mit dotnet publish für win-x64 bzw. win-arm64 veröffentlicht und mit Inno Setup paketiert werden.

## Android

Android bleibt separat und verwendet weiterhin GeckoView. Dieser Windows-Paketierungsweg ändert keine Android-Gradle-Abhängigkeit.


## Mozilla-AMO-Signierung

Firefox-Release-Builds akzeptieren nur Mozilla-signierte Erweiterungen. Der Release-Workflow signiert die Schleim-Erweiterung daher als selbst verteilte (unlisted) Erweiterung über `web-ext sign`. Dafür müssen im Repository unter Settings → Secrets and variables → Actions zwei Secrets angelegt werden:

- `AMO_JWT_ISSUER`: AMO-JWT-Issuer/API-Key aus dem AMO Developer Hub.
- `AMO_JWT_SECRET`: dazugehöriges AMO-JWT-Secret.

Die Werte werden nicht in den Quellcode geschrieben. Pull-Request-Builds ohne Release-Signatur testen die Paketierung und das Native Messaging; der vollständige Firefox-Extension-Smoke-Test und die Veröffentlichung laufen nur nach erfolgreicher AMO-Signierung auf Push.
