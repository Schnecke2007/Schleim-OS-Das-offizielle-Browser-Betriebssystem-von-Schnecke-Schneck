# Schleim Browser für Windows

**Version 0.2.3 – mitgelieferte Mozilla-Firefox-Laufzeit**

Schleim Browser für Windows verwendet die offizielle Mozilla-Firefox-Laufzeit, die direkt im Installer und in der portablen EXE enthalten ist. Firefox wird mit einem eigenen Schleim-Profil in einem nativen Browserfenster gestartet. Die Firefox-Oberfläche erhält das Schleim-Farbschema und eine eigene Markenkennzeichnung über `userChrome.css`. **Firefox muss nicht separat installiert werden.**

Windows verwendet die vollständige Firefox-Desktop-Laufzeit. GeckoView bleibt die Engine der Android-App. Die Windows-Version unterstützt Firefox-WebExtensions und XPI-Add-ons über die native Firefox-Erweiterungsverwaltung.

## Voraussetzungen

- Windows x64 oder Windows ARM64
- Für den Browser selbst ist keine weitere Browserinstallation erforderlich.
- Optional: WireGuard für Windows für die VPN-Tunnelfunktionen.

## Funktionen

- Eigene Schleim-Profile in der mitgelieferten Mozilla-Firefox-Desktop-Laufzeit
- Bis zu zwölf getrennte Benutzerprofile und ein temporärer Gastmodus
- Tabs, Navigation, Adress-/Suchleiste, gespeicherte Tabs, Lesezeichen, Verlauf und Downloads
- Eigene Firefox-Profilordner pro Benutzerprofil mit getrennten Cookies und Website-Daten
- Passwortmanager mit lokaler Verschlüsselung über Windows DPAPI / Electron safeStorage
- Native Firefox-WebExtensions und XPI-Add-ons über die Firefox-Erweiterungsverwaltung
- Separate Schleim-Konto-Oberfläche mit GitHub Device Flow und privater Cloud-Sicherung
- Gemeinsames Android-/Windows-Backup für Einstellungen, Lesezeichen, Verlauf, Tabs und gespeicherte Schleim-Passwörter
- Verschlüsselte WireGuard-Profil-Sicherung
- Windows-Testbenachrichtigung und Registrierung als HTTP-/HTTPS-Standardbrowser
- Installer und portable EXE für x64 und ARM64

## Schleim-Design der Browseroberfläche

Beim ersten Start wird das bestehende Schleim-Browser-Profil automatisch gestaltet. Die verwaltete `userChrome.css` übernimmt die Windows-Farbpalette (`#251205`, `#59351d`, `#d5a66d`), die Segoe-UI-Schriftfamilie, abgerundete Tabs und Adressleiste, passende Menüfarben sowie das vorhandene Schleim-Browser-Logo. Die Logo-Datei wird automatisch in den Chrome-Ordner des Profils kopiert. Bereits außerhalb des verwalteten CSS-Abschnitts gespeicherte eigene Regeln bleiben erhalten.

Die Firefox-Programmdateien werden nicht gepatcht. Deshalb können interne Mozilla-Seiten wie `about:about` weiterhin Mozilla-/Firefox-Kennzeichnungen zeigen; das Windows-Prozess- und Taskleisten-Symbol stammt ebenfalls weiterhin aus der unveränderten Firefox-Datei. Mozilla weist darauf hin, dass `userChrome.css` eine fortgeschrittene, nicht offiziell unterstützte Anpassung ist und nach Engine-Updates nachjustiert werden kann.

## Engine und Erweiterungen

Der Windows-Installer lädt Firefox direkt von Mozilla. Die Download-Datei wird auf eine gültige Mozilla-Code-Signatur geprüft, in ein temporäres Build-Verzeichnis installiert und auf die Zielarchitektur geprüft. Nur die unveränderte Firefox-Laufzeit wird anschließend mit dem Schleim Browser ausgeliefert. Im Betrieb wird diese mitgelieferte `firefox.exe` mit einem eigenen Firefox-Profil gestartet.

Die Windows-Version verwendet Firefox Desktop und unterstützt dessen native Add-on-Verwaltung. Firefox-Erweiterungen können über die offizielle [Mozilla Add-ons-Seite](https://addons.mozilla.org/firefox/) installiert und verwaltet werden. GeckoView wird weiterhin nur in der Android-App eingesetzt. Die Schleim-OS-Chromium-Extension ist nicht automatisch mit Firefox kompatibel; ihre APIs und Manifest-Einstellungen müssen für Firefox separat geprüft werden.

## Unabhängige Mozilla-Firefox-Updates

Der Browser prüft zusätzlich zur Schleim-Browser-App-Version die Version der gebündelten Mozilla-Firefox-Laufzeit. Der Versionsstand stammt aus der beim Paketbau signaturgeprüften Datei `firefox-runtime.json`.

Ein täglicher CI-Prüflauf vergleicht die bereitgestellte Firefox-Stable-Version von Mozilla mit der im gemeinsamen Update-Katalog veröffentlichten Laufzeit. Bei einer neueren Firefox-Version wird nach Freigabe ein neuer Windows-Paketbuild für x64 und ARM64 erstellt. Die laufende Anwendung erkennt das Engine-Update auch dann, wenn die Schleim-Browser-Version gleich bleibt.

Da Firefox hier als mitgelieferte Laufzeit in einer Schleim-Browser-Installation liegt, wird nicht der Mozilla Maintenance Service der separaten Firefox-Installation verwendet. Stattdessen wird die neue, signaturgeprüfte Mozilla-Laufzeit als Teil eines aktualisierten Installer- oder Portable-Pakets bereitgestellt. Die Installation wird vom Nutzer bestätigt.

Die automatische Veröffentlichung der angepassten Firefox-Distribution bleibt bis zur dokumentierten Distributionsfreigabe durch Mozilla gesperrt.

## Profile und Gastmodus

Jedes Profil verwendet einen eigenen Firefox-Profilordner. Cookies, Website-Daten, Add-ons und Firefox-Einstellungen bleiben dadurch getrennt. Der Gastmodus startet mit einem temporären privaten Firefox-Profil; nicht benötigte Gastdaten werden nach Ende der Sitzung oder beim nächsten App-Start entfernt.

Ein Profil kann auch dann gelöscht werden, wenn es das letzte gespeicherte Profil ist. Vor dem Löschen wird bestätigt, dass die zugehörigen lokalen Daten entfernt werden.

## Schleim-Konto und Cloud

Öffne **Schleim-Konto** im Browsermenü. Die separate Konto-Oberfläche unterstützt:

1. Anmeldung am privaten GitHub-Repository `schleim-os-cloud` über den offiziellen GitHub Device Flow.
2. Festlegen des Schleim-Cloud-Passworts (mindestens 12 Zeichen). Das Passwort wird lokal über Windows DPAPI geschützt und nicht an GitHub übertragen.
3. Sichern und Wiederherstellen des gemeinsamen Android-/Windows-Browserprofils.
4. Separate verschlüsselte Sicherung und Wiederherstellung lokaler WireGuard-Profile.

Windows verwendet das gemeinsame Android-Backupformat in `schleim-browser/profile-v1.enc`. Es enthält `profile.json` im ZIP-Archiv und wird mit AES-256-GCM sowie PBKDF2-HMAC-SHA256 (180.000 Iterationen) verschlüsselt. Native Firefox-Profil-Datenbanken und Firefox-Cookies sind kein Bestandteil dieses gemeinsamen Datenformats.

## DNS-Hinweis

Jedes Firefox-Profil erhält die gleiche verschlüsselte DNS-Konfiguration wie die Android-App. Firefox verwendet `network.trr.mode = 3` und den fest hinterlegten DNS-over-HTTPS-Endpunkt. Die Anbieterbezeichnung wird in der Browseroberfläche nicht angezeigt. Die Einstellung gilt nur für Firefox und ändert nicht die systemweite Windows-DNS-Konfiguration.

## Windows-Einstellungen

Unter **Einstellungen** kannst du eine Testbenachrichtigung auslösen. Über **Als Standardbrowser festlegen** registriert sich Schleim Browser für HTTP und HTTPS und öffnet die Windows-Standardeinstellungen. Wähle dort Schleim Browser selbst für beide Protokolle aus. Windows 10/11 verlangt diese Bestätigung ausdrücklich.

## Windows-Pakete

Der Release-Workflow erzeugt Installer und portable EXE für x64 und ARM64. Die vollständige Firefox-Desktop-Laufzeit wird als Ressource in beide Pakete eingebettet. Electron wird für Profilwahl, Einstellungen und Schleim-Konto verwendet; Webseiten werden in Firefox gerendert.

Die Pakete werden nach erfolgreichem Build an die [GitHub Releases](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest) angehängt.

## Aus dem Repository bauen

```powershell
cd Platforms/Windows
.\scripts\prepare-firefox.ps1 -Architecture x64
npm install
npm test
npm run dist:win
```

Die Installer- und Portable-EXE-Dateien werden im Ordner `dist/` erzeugt. GitHub Actions baut x64 und ARM64 separat.
