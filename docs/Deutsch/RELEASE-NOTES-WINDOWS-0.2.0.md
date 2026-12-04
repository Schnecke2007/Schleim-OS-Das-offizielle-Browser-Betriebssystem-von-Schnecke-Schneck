# Schleim Browser für Windows 0.2.0

## Neue Firefox-basierte Windows-Ausgabe

Die Windows-App startet jetzt den installierten Mozilla Firefox als echten Browserprozess. Electron bleibt für die Profilverwaltung und die eigenständigen Schleim-Konto-Fenster zuständig; Webseiten werden nicht mehr in einer Chromium-WebView dargestellt.

- Eigener Firefox-Profilordner pro Schleim-Profil
- Firefox-Installationsprüfung und Link zum offiziellen Mozilla-Download
- Direkter Einstieg in den Mozilla-Add-ons-Katalog
- Installation und Verwaltung von Add-ons direkt über Firefox
- Schleim OS wird als Startseite des verwalteten Firefox-Profils konfiguriert

Firefox wird nicht mit dem Schleim-Browser-Installer ausgeliefert und muss separat installiert werden.

## Eigenständiges Schleim-Konto-Fenster

Das Schleim-Konto öffnet sich in einem eigenen Fenster, unabhängig von der in der Schleim-OS-Erweiterung eingebetteten Schleim Cloud.

- GitHub Device Flow für das private Repository schleim-os-cloud
- Lokales Schleim-Cloud-Passwort, geschützt über Windows DPAPI
- Vollständige verschlüsselte Firefox-Profil-Sicherung und -Wiederherstellung
- Separates verschlüsseltes WireGuard-VPN-Backup und Restore
- Gleichnamige lokale VPN-Profile werden beim Restore mit der Cloud-Version aktualisiert

## Neue Cloud-Dateien und Sicherheit

- Firefox-Profil: schleim-browser/firefox-profile-v1.enc
- WireGuard-Profile: schleim-browser/VPN/Server/*.conf.enc

Firefox muss vor dem Profilbackup und der Wiederherstellung vollständig geschlossen sein. Die Profilsperre wird geprüft. Firefox-Profileinträge werden vor dem Restore validiert und zunächst in einem temporären Verzeichnis vorbereitet. Cache-, Crash- und temporäre Dateien werden ausgelassen; die Profildaten sind auf 44 MiB begrenzt.

Die vorhandene Android-/Legacy-Sicherung schleim-browser/profile-v1.enc und die Schleim-OS-Startseitensicherung schleim-os-backup.json bleiben getrennt und werden nicht überschrieben.

## Add-on-Kompatibilität

Firefox-Add-ons werden nativ über Mozilla Firefox installiert. Die bestehende Schleim-OS-Chromium-Erweiterung wird nicht automatisch in Firefox installiert; eine Firefox-Portierung muss separat angepasst und veröffentlicht werden.

## Pakete

Die Windows-Pipeline baut Installer und Portable-EXE für x64 und ARM64. Mozilla Firefox ist eine separate Voraussetzung.