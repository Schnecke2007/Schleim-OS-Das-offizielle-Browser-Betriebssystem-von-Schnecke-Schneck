# Schleim Browser – nativer Firefox-/Gecko-Fork für Windows

Schleim Browser ist ein eigener Desktop-Browser auf Basis des Mozilla-Firefox-Quellcodes. Er verwendet Mozillas Gecko-Engine und die native Firefox-Browseroberfläche. Schleim OS wird als eingebautes Firefox-Add-on mit fester ID mitgeliefert und übernimmt die Neuer-Tab-Seite. Der native Browser startet weder Electron noch eine separat installierte Firefox-Kopie.

## Was im nativen Fork integriert ist

- **Eigene Marke:** „Schleim Browser“, Schleim-Symbole, Produkttexte und die Browseroberfläche werden aus einem eigenen Branding-Verzeichnis gebaut. Fluent-Produktnamen, About-Dialog und manuelle Update-Hilfelinks verweisen ebenfalls auf Schleim.
- **Mozilla Gecko als Browser-Engine:** Navigation, Tabs, Webstandards, Sicherheitsmodell, Erweiterungsverwaltung und Browserprofile stammen aus dem Mozilla-Firefox-Quellcode.
- **Schleim OS als integrierte Startseite:** Der vorhandene Schleim-OS-Frontendcode wird in Mozillas `browser.jar` als eingebautes Firefox-Add-on aufgenommen. Firefox' `chrome_url_overrides.newtab` lädt Schleim OS bei jedem neuen Tab. Der Add-on-Manager registriert das Add-on bereits beim Browserbuild.
- **Eigenständige Erweiterungsidentität:** Das eingebaute Add-on verwendet `schleim-os-firefox@schneckeschneck.de`, die Firefox-WebExtension-APIs und einen `moz-extension://`-Ursprung. Es läuft nicht als privilegiertes `chrome://`-Dokument.
- **Direkter Foto-/Video-Upload:** Firefox verwendet für diese Funktion den direkten Uploadpfad der Schleim-OS-Oberfläche und benötigt dafür keinen Chrome-Service-Worker oder Offscreen-Prozess.
- **Signaturprüfung bleibt aktiv:** Es wird keine unsignierte Erweiterung nachgeladen und Mozillas Add-on-Signaturprüfung wird nicht umgangen.
- **Android bleibt unverändert:** Der native Desktop-Fork ersetzt oder ändert nicht die Android-Anwendung mit GeckoView. Gemeinsame Frontend-Skripte erkennen die Android- und Firefox-Add-on-IDs getrennt.

## Noch nicht aus dem bisherigen Electron-Client übernommen

Dieser native Firefox-Fork ersetzt nicht automatisch jede bisherige Windows-Electron-Funktion:

- Die bisherigen separaten VPN-Steuerungen und Windows-spezifischen Native-Messaging-Aktionen sind noch nicht in Gecko portiert.
- Das bisherige Windows-Profilmenü ist noch nicht mit Mozillas Profilverwaltung verbunden. Verlauf, Cookies, Passwörter, Lesezeichen und andere Browserdaten werden von Firefox verwaltet; zusätzliche Firefox-Profile lassen sich zunächst über `about:profiles` anlegen.
- Das Schleim-OS-Profilmenü kann weiterhin Schleim-OS-Einstellungen lokal trennen. Es ersetzt keine Isolation vollständiger Firefox-Profile einschließlich Cookies, Verlauf oder Passwörtern.
- Hintergrund-Uploads, die zwingend den bisherigen MV3-Service-Worker oder Offscreen-Dokumente benötigen, laufen im nativen Gecko-Fork nicht. Die Fotos-/Video-App nutzt ihren synchronen Direkt-Uploadpfad, wenn die Seite innerhalb des Schleim-Firefox-Add-ons läuft.
- Der erste native Build ist **Windows x64**. ARM64 wird erst freigegeben, wenn MozillaBuild, Toolchain und erzeugtes Paket dafür separat erfolgreich getestet wurden.

## Voraussetzungen

- Windows 10/11 x64
- Aktuelles MozillaBuild (offizieller Einstieg: `https://firefox-source-docs.mozilla.org/setup/windows_build.html`)
- Visual Studio Build Tools und Windows SDK gemäß Mozillas Windows-Buildanleitung
- mindestens 40 GB freier Speicherplatz, empfohlen 50 GB oder mehr
- mindestens 8 GB RAM, empfohlen 16 GB

Mozilla nennt mindestens 40 GB freien Speicher und verlangt für Windows-Builds die Ausführung aus der MozillaBuild-Shell. Artifact Mode ist für Änderungen an Frontend-Code und Ressourcen gedacht, nicht für Änderungen an Gecko-C++- oder Rust-Backendcode.

## Einrichtung und Build

Alle Befehle in der MozillaBuild-Shell ausführen.

1. MozillaBuild installieren und `C:\\mozilla-build\\start-shell.bat` öffnen.
2. Im Schleim-OS-Repository den festgesetzten Mozilla-Firefox-Quellstand holen und Mozillas Artifact-Mode-Bootstrap starten:

   ~~~bash
   bash Tools/FirefoxFork/bootstrap-windows.sh
   ~~~

   Standardmäßig wird der Quellbaum nach `$HOME/mozilla-source/firefox` geholt. Ein anderer Ort kann mit `SCHLEIM_FIREFOX_SOURCE` angegeben werden.
3. Den nativen Browser bauen und verpacken:

   ~~~bash
   bash Tools/FirefoxFork/build-windows.sh
   ~~~

   Oder mit einem ausdrücklich gesetzten Quellpfad:

   ~~~bash
   SCHLEIM_FIREFOX_SOURCE="$HOME/mozilla-source/firefox" bash Tools/FirefoxFork/build-windows.sh
   ~~~

Die Vorbereitung bricht ab, wenn der Mozilla-Quellstand nicht exakt mit `Tools/FirefoxFork/UPSTREAM_REVISION` übereinstimmt. Sie prüft außerdem, ob die erwarteten Mozilla-Quellstellen weiterhin vorhanden sind und die angegebene Mozilla-Version 161.0.1 ist.

## Ausgabe und Paketprüfung

Bei erfolgreichem Build wird das native Firefox-Programm als portables Verzeichnis-ZIP ausgegeben:

`artifacts/firefox-windows-x64/Schleim-Browser-Windows-x64.zip`

Das ZIP enthält die vollständige von Mozilla paketierte Browser-Laufzeit. Es ist ein portables Paket, kein Setup-Installer. Ein eigener Installer wird erst ergänzt, wenn Installation, Deinstallation, Dateizuordnungen und Update-Verhalten separat getestet sind.

Vor dem Verpacken prüft das Skript, dass `firefox.exe` existiert, dass `omni.ja` das eingebaute Schleim-Add-on, seine `pages/newtab.html` und die verschachtelten Symbolressourcen enthält und dass `built_in_addons.json` das Add-on mit seiner festen Firefox-ID registriert. Zusätzlich werden SHA-256-Prüfsummen für Binärdatei und ZIP geschrieben.

## Technische Grundlage

- Mozilla Firefox Quellcode: `https://github.com/mozilla-firefox/firefox`
- Festgesetzter Commit: `Tools/FirefoxFork/UPSTREAM_REVISION` (Firefox 161.0.1 Release)
- Quellvorbereitung: `Tools/FirefoxFork/prepare-firefox-source.py`
- Windows Build: `Tools/FirefoxFork/build-windows.sh`
- Windows Bootstrap: `Tools/FirefoxFork/bootstrap-windows.sh`
- Eingebautes Add-on: `browser/extensions/schleim` im vorbereiteten Firefox-Quellbaum

## Lizenz und Marken

Der Mozilla-Firefox-Quellcode steht unter der Mozilla Public License 2.0. Der Fork verwendet eigenes Schleim-Branding und kennzeichnet Mozilla Firefox als Quellcode- und Engine-Basis. Mozilla- und Firefox-Marken werden nicht als eigene Schleim-Marken ausgegeben.
