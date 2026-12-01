# Gemeinsame Update-Server-Vorlage

Diese Vorlage beschreibt den gemeinsamen JSON-Katalog für Browser-Erweiterung, Android-App und Windows-App. Der Katalog ist eine statische Datei und benötigt keinen eigenen Serverprozess.

## Einrichten mit GitHub Releases

1. Lege `manifest.example.json` als `Updates/manifest.json` im eigenen Repository ab.
2. Ersetze Versionsnummern, Paketnamen und Download-Links durch die Werte deiner Produkte.
3. Erzeuge für jede veröffentlichte Datei einen SHA-256-Prüfwert und trage ihn in das passende Feld ein.
4. Hänge die Installationsdateien und dieselbe JSON-Datei als `Schleim-OS-Update-Manifest.json` an dein GitHub Release.
5. Lasse alle Clients den Release-Anhang über `https://github.com/OWNER/REPOSITORY/releases/latest/download/Schleim-OS-Update-Manifest.json` abrufen. Alternativ kann ein Client `Updates/manifest.json` aus dem `main`-Branch lesen.

Windows unterstützt getrennte x64- und ARM64-Dateien. Erweiterungs- und Android-Installationen brauchen weiterhin die jeweilige Bestätigung durch Browser oder Betriebssystem; der Katalog startet keine stillen Installationen.

Das produktive Schleim-OS-Manifest und sein Generator befinden sich im Ordner [`Updates`](../../Updates/README.md).
