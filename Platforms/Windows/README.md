# Schleim Browser für Windows

**Native Windows-x64-Version auf Basis von Mozilla Firefox 161.0.1 / Gecko.** Die Browser-Engine ist enthalten; eine separate Firefox-Installation ist nicht erforderlich.

## Downloads

- [Windows x64 Installer (EXE)](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-x64-Installer.exe)
- [Windows x64 Portable (EXE)](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-x64-Portable.exe)
- [Windows-Anleitung](../../docs/Deutsch/WINDOWS-BROWSER.md)
- [Aktuelle Releases](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest)

## Installer

Der Installer zeigt vor der Installation die Allgemeinen Geschäftsbedingungen von Schnecke Schneck. Die Installation kann erst nach ausdrücklicher Annahme fortgesetzt werden. Silent-Installationen ohne AGB-Annahme werden blockiert.

## Portable EXE

Beim ersten Start zeigt die portable EXE ebenfalls die AGB an. Nach der Zustimmung entpackt sie den Browser in den Ordner `Schleim-Browser-Portable` neben der EXE. Das Firefox-Profil wird darin unter `profile` gespeichert. Beim nächsten Start wird derselbe Browserordner wiederverwendet; ein neuer Build aktualisiert die Programmdateien und erhält das vorhandene Profil.

Zum Verschieben müssen die EXE und der Ordner `Schleim-Browser-Portable` gemeinsam verschoben werden. Die portable Ausgabe benötigt keine separate Firefox-Installation.

## Browserfunktionen

- Fest eingestelltes und gesperrtes NextDNS-over-HTTPS.
- Braunes Schleim-Design ohne Hell-/Dunkel-Umschalter.
- Schleim OS als Startseite und Neuer-Tab-Seite.
- Integriertes Schleim-Konto mit GitHub Device Flow.
- Verschlüsselte, manuell gestartete Browser-Sicherung im Android-kompatiblen Profilformat.

Der Cloud-Abgleich läuft nicht automatisch in Echtzeit. Unterstützte gemeinsame Profildaten und die Grenzen der Sicherung sind in der [Windows-Anleitung](../../docs/Deutsch/WINDOWS-BROWSER.md) beschrieben.

## Technische Hinweise

Die native Ausgabe wird zunächst für Windows x64 gebaut. Die Windows-Dateien sind nicht mit einem öffentlichen Code-Signaturzertifikat signiert; Windows SmartScreen kann deshalb eine Warnung anzeigen.
