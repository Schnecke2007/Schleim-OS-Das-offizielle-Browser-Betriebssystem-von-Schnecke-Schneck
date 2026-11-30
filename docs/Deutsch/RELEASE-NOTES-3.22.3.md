# Schleim OS 3.22.3

Diese koordinierte Veröffentlichung aktualisiert die drei Schleim-OS-Varianten und den gemeinsamen Update-Katalog.

## Neu und verbessert

- **Windows 0.1.3:** Das Browserfenster bleibt beim Öffnen eines Profils oder im Gastmodus sichtbar. Für x64 und ARM64 werden aktualisierte Installer und portable Ausgaben bereitgestellt.
- **Gemeinsame Update-Prüfung:** Extension, Android und Windows lesen ihre Versions- und Downloadinformationen aus `Updates/manifest.json`. Windows prüft beim Start und danach regelmäßig; Android prüft beim Start; die Extension prüft automatisch beim Öffnen des Update-Centers.
- **Android Alpha 34:** Der Browser prüft die APK-Prüfsumme vor der Installation. Die Android-Version bleibt eine separate App mit eigener Bestätigung durch Android.
- **Extension 3.22.1:** Die Update-Anzeige nutzt den gemeinsamen Versionskatalog und prüft beim Öffnen automatisch auf eine neuere Version.
- **Neue Erweiterungs-Details:** Die Release-Pakete enthalten die aktualisierte Original-Extension und die gepflegten Projektvorlagen.

## Windows-Downloads

- [Windows x64 Installer](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.3-x64-Installer.exe)
- [Windows ARM64 Installer](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.3-arm64-Installer.exe)
- [Windows x64 Portable](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.3-x64-Portable.exe)
- [Windows ARM64 Portable](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.3-arm64-Portable.exe)
- [Gemeinsamer Update-Katalog](../../Updates/manifest.json)

Der Windows-Browser öffnet einen verfügbaren Installer zur Bestätigung. Er installiert keine Updates still im Hintergrund. Android-Installationen benötigen weiterhin die Bestätigung des Android-Installers.
