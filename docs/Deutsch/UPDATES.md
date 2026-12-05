# Schleim OS aktualisieren

Das Update-Center in Schleim OS lädt die Original-Extension direkt aus dem neuesten [GitHub-Release](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest). Du musst die Release-Seite zum Herunterladen nicht selbst öffnen.

## Windows-Firefox-Fork

Der neue Windows-Schleim-Browser basiert auf einem eigenständig gebrandeten Firefox-Quellfork mit Gecko. Er wird als vollständiges Paket mit integrierter Schleim-XPI, nativem Launcher und Native Host für Windows x64 und ARM64 veröffentlicht. Android bleibt bei GeckoView. **Solange der vollständige Quellbuild und die Paketprüfungen nicht erfolgreich sind, wird kein Download angeboten.** Die bisherige Windows-Version 0.2.x bleibt eine Legacy-Version. Details stehen in den [Änderungsnotizen zu Schleim OS 3.23.0](RELEASE-NOTES-3.23.0.md).

## Update herunterladen

1. Öffne in Schleim OS **Einstellungen → Schleim OS aktualisieren**.
2. Wähle **Nach Updates suchen**.
3. Wenn eine neuere Version verfügbar ist, wähle **Original-Extension-ZIP herunterladen**.
4. Der Browser lädt **Schleim-OS-Extension.zip** direkt aus dem neuesten Release herunter. Alternativ kannst du [die Original-Extension direkt aus Releases herunterladen](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-OS-Extension.zip).

## Update im Browser installieren

1. **Entpacke die ZIP-Datei nicht.** Die Datei muss unverändert bleiben.
2. Öffne die Erweiterungsverwaltung eines Browsers, der lokale ZIP-Erweiterungen importieren kann.
3. Aktiviere bei Bedarf den Entwicklermodus.
4. Wähle **+ (from .zip/.crx/.user.js)** oder die entsprechende Import-Funktion deines Browsers.
5. Wähle die heruntergeladene **Schleim-OS-Extension.zip** aus.
6. Bestätige den Import beziehungsweise das Update im Browser.

Der Download wird von Schleim OS gestartet. Die Installation wird aus Sicherheitsgründen nicht automatisch ausgeführt: Den ZIP-Import und die anschließende Bestätigung musst du selbst anstoßen.

## Browser-Unterstützung

Diese Anleitung ohne Entpacken gilt für Browser, deren Erweiterungsverwaltung einen lokalen ZIP-Import anbietet. Normales Google Chrome für Android unterstützt keine Erweiterungen. Desktop-Chrome bietet keinen direkten ZIP-Import; dort lädt **Entpackte Erweiterung laden** einen Ordner. Ein Browser ohne ZIP-Import kann die ZIP-Datei nicht auf diesem Weg installieren.

## Wichtige Hinweise

- Alle Produkte lesen ihre Versionen und Download-Adressen aus dem gemeinsamen [`Updates/manifest.json`](../../Updates/manifest.json). Der Release-Workflow aktualisiert den Katalog samt Prüfsummen.
- Vor einer neuen Original-Extension-Veröffentlichung muss die Version in `extension/manifest.json` erhöht und eine passende Release-Notes-Datei angelegt werden.
- Das Update-Center lädt nur das öffentliche Original-Extension-ZIP. Es erhält keine GitHub-Anmeldedaten.
- Die Browser-Bestätigung bleibt manuell. Ein Download allein installiert das Update nicht.
- Falls du Schleim OS vollständig entfernst und lokale Einstellungen verlierst, kannst du sie über **Einstellungen → Schleim-Konto** aus deinem privaten Cloud-Backup wiederherstellen.

[Zur GitHub-Releases-Seite](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest) · [Installationsanleitung](INSTALLATION.md) · [Leichte Sprache](../Leichte-Sprache/Deutsch/UPDATES.md)

## Android-App aktualisieren

Schleim Browser prüft beim Start automatisch auf Updates. Du kannst die Prüfung auch über **Browser-Menü → Einstellungen → Nach Updates suchen** starten. Wenn ein Update verfügbar ist, lade zuerst die APK im Update-Fenster herunter. Wähle danach **Alte App deinstallieren** und bestätige die Abfrage von Android. Installiere anschließend die heruntergeladene APK aus deinem Download-Ordner.

Die Release-APK nutzt den normalen Android-Debug-Schlüssel. Der Schlüssel kann sich zwischen Builds ändern. Eine direkte Aktualisierung ist deshalb nicht garantiert. Erstelle vor der Deinstallation nach Möglichkeit unter **Browser-Menü → Einstellungen → Schleim-Konto** eine verschlüsselte Profil-Sicherung. Nach der Neuinstallation kannst du sie mit demselben GitHub-Konto und deinem Backup-Passwort wiederherstellen. Ohne vorherige Sicherung können Verlauf, gespeicherte Tabs und andere lokale App-Daten verloren gehen.

## Windows-App aktualisieren

Der Windows-Browser prüft beim Start und anschließend etwa alle sechs Stunden automatisch den gemeinsamen Update-Katalog. Wenn eine neuere Version für deine Architektur verfügbar ist, kannst du die Installationsdatei auf der GitHub-Release-Seite öffnen. Der Browser installiert sie nicht im Hintergrund. Lade den Windows-Installer herunter und führe ihn aus; deine Profile bleiben dabei erhalten. Für Windows ARM64 wird der ARM64-Installer, für übliche Intel- und AMD-PCs der x64-Installer angeboten. Die portable Ausgabe wird nicht automatisch ersetzt und muss separat heruntergeladen werden.

