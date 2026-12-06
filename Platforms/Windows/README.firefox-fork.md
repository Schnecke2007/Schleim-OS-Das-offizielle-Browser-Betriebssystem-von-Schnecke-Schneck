# Schleim Browser – nativer Firefox-/Gecko-Fork für Windows

Schleim Browser ist ein eigener Desktop-Browser auf Basis des Mozilla-Firefox-Quellcodes. Er verwendet Mozillas Gecko-Engine und die native Firefox-Browseroberfläche. Schleim OS wird als eingebautes Firefox-Add-on mit fester ID mitgeliefert und übernimmt die Neuer-Tab-Seite. Der native Browser startet weder Electron noch eine separat installierte Firefox-Kopie.

## Was im nativen Fork integriert ist

- **Eigene Marke und Schnecken-Logo:** „Schleim Browser“, Schleim-Symbole, Produkttexte und die Browseroberfläche werden aus einem eigenen Branding-Verzeichnis gebaut. `Platforms/Windows/assets/icon.png` ist die Quelle für Firefox-Programm- und Fenstersymbole (ICO/PNG), Installer-Markierungen und About-Dialog. Fluent-Produktnamen sowie Support- und Update-Hilfelinks verweisen ebenfalls auf Schleim.
- **Mozilla Gecko als Browser-Engine:** Navigation, Tabs, Webstandards, Sicherheitsmodell, Erweiterungsverwaltung und Browserprofile stammen weiterhin aus dem Mozilla-Firefox-Quellcode. Entfernt werden Mozilla-Kontodienste, nicht die Gecko-Engine selbst.
- **Schleim-Braun als natives Browser-Theme:** Firefox' Browser-Chrome wird beim Build direkt mit einer integrierten Farbpalette in Braun `#251205`, dunklen Eingabefeldern, warmen Akzentfarben und hellen Texten versehen. Werkzeugleisten, Tabs, Adressleiste, Menüs und Panels verwenden nicht mehr das Standard-Farbschema von Firefox.
- **Schleim-Konto statt Mozilla-Konto:** Mozilla Accounts und Firefox Sync sind über `identity.fxaccounts.enabled=false` und `services.sync.enabled=false` deaktiviert. Ein Schnecken-Icon in der Firefox-Werkzeugleiste öffnet die native Schleim-OS-Konto-/Cloud-Ansicht.
- **Anmeldung und Schleim Cloud:** Die Kontoanmeldung verwendet den GitHub-Device-Flow der Schleim-OS-GitHub-App. Das Konto verwaltet die private Cloud `schleim-os-cloud`, Schleim-OS-Einstellungen und Cloud-Dateien. GitHub bleibt der externe Identitätsanbieter; ein eigener Schleim-Authentifizierungsserver ist nicht Teil dieses Builds.
- **Native Firefox-Sicherung und Wiederherstellung:** Im Schleim-Konto gibt es getrennte Aktionen zum Sichern, Wiederherstellen und manuellen Geräteabgleich. Der native Adapter erfasst Lesezeichen, bis zu 5.000 HTTP(S)-Verlauf-URLs mit Besuchszeiten, reguläre Cookies einschließlich Firefox-Container, bis zu 20.000 gespeicherte Passwörter und bis zu 1.000 geöffnete HTTP(S)-Tabs. Privates Browsen wird nicht exportiert.
- **Verschlüsselung:** Die Browserdaten werden vor dem Upload lokal mit AES-256-GCM verschlüsselt; der Schlüssel wird mit PBKDF2-HMAC-SHA256 und 180.000 Iterationen aus einem separaten Cloud-Passwort abgeleitet. Das Passwort muss mindestens 12 Zeichen haben und wird nicht gespeichert. Die verschlüsselte Sicherung liegt unter `schleim-browser/firefox-native-v1.enc` im privaten Repository.
- **Zusammenführen statt Löschen:** Die Wiederherstellung löscht keine vorhandenen lokalen Lesezeichen, Verlaufseinträge oder Tabs pauschal. Fehlende Einträge werden ergänzt. Ein Cloud-Passwort ersetzt ein abweichendes lokales Passwort nur bei neuerem Änderungszeitpunkt; ein Cookie bleibt lokal erhalten, wenn es neuer verwendet wurde als die Cloud-Kopie. Container werden anhand ihres Namens zugeordnet bzw. bei Bedarf angelegt.
- **Manuelle Synchronisierung:** Sichern, Wiederherstellen und Geräteabgleich werden bewusst vom Nutzer gestartet. Das ist keine Hintergrund- oder Echtzeit-Synchronisierung. Das gleiche Cloud-Passwort muss auf jedem Gerät eingegeben werden; Löschungen werden nicht auf andere Geräte übertragen.
- **Schleim OS als integrierte Start- und Neuer-Tab-Seite:** Der vorhandene Schleim-OS-Frontendcode wird in Mozillas `browser.jar` als eingebautes Firefox-Add-on aufgenommen. `browser.startup.homepage=about:newtab` und `browser.startup.page=1` setzen die Startseite; ein integriertes Startskript leitet zusätzlich ein anfängliches `about:home`- oder `about:welcome`-Fenster zu Schleim OS um. Firefox' `chrome_url_overrides.newtab` lädt Schleim OS außerdem bei jedem neuen Tab. Der Add-on-Manager registriert das Add-on bereits beim Browserbuild.
- **Offizielle AGB in drei Sprachen:** Die AGB werden beim Build direkt aus `legal/Deutsch/AGB.md`, `legal/Englisch/TERMS-AND-COMMUNITY-GUIDELINES.md` und `legal/Niederländisch/ALGEMENE-VOORWAARDEN-EN-COMMUNITYRICHTLIJNEN.md` in das Add-on eingebettet. Im Bereich „Rechtliches“ lässt sich zwischen Deutsch, Englisch und Niederländisch umschalten.
- **Browser-Wartung in den Einstellungen:** Das native Wartungsfeld zeigt die installierte Firefox-/Build-Version, prüft GitHub-Releases und bietet den Windows-Installer des neueren Builds an. Die Updateprüfung vergleicht Buildnummern der Schleim-Browser-Releases.
- **Reparatur und Deinstallation:** „Installation reparieren / neu installieren“ lädt den aktuellen Installer herunter, der nach dem Schließen des Browsers über der vorhandenen Installation ausgeführt werden kann. Die Deinstallationsaktion öffnet die Windows-App-Verwaltung; dort wird „Schleim Browser“ entfernt. Es gibt keinen separaten In-App-Deinstallationsprozess.
- **Eigenes Update-Verfahren:** Mozillas automatische Produktupdates sind in diesem Fork deaktiviert, damit kein unverändertes Mozilla-Firefox-Update das Schleim-Branding und die integrierte Startseite ersetzt. Updates kommen über geprüfte Schleim-Browser-Releases.
- **Eigenständige Erweiterungsidentität:** Das eingebaute Add-on verwendet `schleim-os-firefox@schneckeschneck.de`, die Firefox-WebExtension-APIs und einen `moz-extension://`-Ursprung. Es läuft nicht als privilegiertes `chrome://`-Dokument.
- **Direkter Foto-/Video-Upload:** Firefox verwendet für diese Funktion den direkten Uploadpfad der Schleim-OS-Oberfläche und benötigt dafür keinen Chrome-Service-Worker oder Offscreen-Prozess.
- **Signaturprüfung bleibt aktiv:** Es wird keine unsignierte Erweiterung nachgeladen und Mozillas Add-on-Signaturprüfung wird nicht umgangen.
- **Android bleibt unverändert:** Der native Desktop-Fork ersetzt oder ändert nicht die Android-Anwendung mit GeckoView. Gemeinsame Frontend-Skripte erkennen die Android- und Firefox-Add-on-IDs getrennt.

## Noch nicht aus dem bisherigen Electron-Client übernommen

Dieser native Firefox-Fork ersetzt nicht automatisch jede bisherige Windows-Electron-Funktion:

- Die bisherigen separaten VPN-Steuerungen und Windows-spezifischen Native-Messaging-Aktionen sind noch nicht in Gecko portiert.
- **Keine automatische Echtzeit-Synchronisierung:** Der native Gecko-Adapter ist integriert, aber der Geräteabgleich ist nur manuell. Der separate Cloud-Schlüssel wird absichtlich nicht gespeichert. Es gibt keine Lösch-Synchronisierung und keine vollständige Kopie des gesamten Firefox-Profilordners (z. B. Cache, Erweiterungsdatenbanken oder Downloads).
- **Passwortmanager-Schutz:** Der Adapter verwendet Firefox' nativen Login Manager über eine privilegierte, in den Browser eingebaute Experiment-API. Ein eventuell eingerichtetes Firefox-Hauptpasswort wird nicht umgangen; Firefox kann es abfragen. Wenn der Passwortmanager gesperrt bleibt, muss der Vorgang fehlschlagen, statt ein unvollständiges Backup als erfolgreich zu melden.
- **Cookie-Grenze:** Cookies aus privaten Fenstern werden nicht gesichert. Container-Cookies bleiben getrennt, wenn ihre Container auf dem Zielgerät wiedergefunden oder erstellt werden können.
- Das bisherige Windows-Profilmenü ist noch nicht mit Mozillas Profilverwaltung verbunden. Verlauf, Cookies, Passwörter, Lesezeichen und andere Browserdaten werden weiterhin lokal von Firefox verwaltet; zusätzliche Firefox-Profile lassen sich zunächst über `about:profiles` anlegen.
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

Bei erfolgreichem Build werden zwei Windows-Pakete und zwei Prüfdateien ausgegeben:

- `artifacts/firefox-windows-x64/Schleim-Browser-Windows-x64.zip`: das von Mozilla paketierte Browser-Verzeichnis. Das ZIP enthält die Firefox-Laufzeit mit `firefox.exe`, Gecko-/XUL-Bibliotheken, Browserressourcen und das eingebettete Schleim-Add-on. Nach dem Entpacken liegt die Anwendung im Ordner `firefox`; gestartet wird sie über `firefox/firefox.exe`.
- `artifacts/firefox-windows-x64/Schleim-Browser-Windows-x64-Installer.exe`: der von `mach package` erzeugte Windows-Installer, der aus demselben gebrandeten Distributionspaket stammt und vom Build-Skript unter diesem Namen mitkopiert wird. Die Paketgenerierung ist erfolgreich; Installation, Deinstallation, Dateizuordnungen und Update-Verhalten sind damit noch nicht auf einem normalen Windows-System vollständig abgenommen.
- `schleim-build-info.json`: Version, Upstream-Revision, Zielplattform und Integrationsinformationen.
- `binary-check.json`: SHA-256-Prüfsummen für Browser-Binary, ZIP und Installer.

Der Wartungsbereich befindet sich in Schleim OS unter **Einstellungen**. Er vergleicht die beim Build eingebettete Buildnummer mit den öffentlichen GitHub-Releases und lädt bei einem neueren Release dessen Windows-Installer. Die Reparatur wird durch erneutes Ausführen dieses Installers über der bestehenden Installation durchgeführt. Die Deinstallation erfolgt über Windows „Installierte Apps“. Die AGB-Sprachen werden aus den genannten Repository-Dateien generiert; Änderungen an diesen Dateien landen beim nächsten Build automatisch im Add-on.

Das native Browser-Theme wird auf `browser/themes/shared/browser-shared.css` angewendet. Mozilla Accounts und Firefox Sync werden abgeschaltet; die eigene Werkzeugleistenaktion „Schleim-Konto“ öffnet `pages/newtab.html?desktopOpenAccount=1` und damit das vorhandene Schleim-OS-Kontopanel. Die Anmeldung erfolgt über den GitHub-Device-Flow. Das ist eine Schleim-OS-Kontooberfläche, aber noch kein eigener Authentifizierungsdienst.

**Wichtig zur Synchronisierung:** Native Firefox-Daten werden jetzt über den Gecko-Adapter verschlüsselt in der Schleim Cloud gesichert und auf ausdrücklichen Wunsch eines Nutzers wiederhergestellt bzw. zwischen Geräten zusammengeführt. Das ist manuell und nicht in Echtzeit. Firefox Sync bleibt deaktiviert. Das Cloud-Passwort wird nicht gespeichert und muss auf jedem Gerät eingegeben werden.

Die automatische Firefox-Produktaktualisierung ist deaktiviert, damit Mozilla-Updates nicht versehentlich den gebrandeten Fork durch ein unverändertes Firefox-Paket ersetzen. Die Update-Prüfung innerhalb von Schleim Browser verwendet deshalb die eigenen GitHub-Releases.

Der GitHub-Actions-Download ist eine äußere ZIP-Datei, die diese vier Dateien zusammenfasst. Nach dem Entpacken dieser äußeren ZIP kann entweder das innere Browser-Verzeichnis-ZIP entpackt oder der Windows-Installer gestartet werden.

Vor dem Verpacken prüft das Skript, dass `firefox.exe` existiert, dass `browser/omni.ja` das eingebaute Schleim-Add-on, seine `pages/newtab.html` und die verschachtelten Symbolressourcen enthält und dass `built_in_addons.json` das Add-on mit seiner festen Firefox-ID registriert. Zusätzlich werden SHA-256-Prüfsummen geschrieben und im CI-Artefakt mitgeliefert.

## Technische Grundlage

- Mozilla Firefox Quellcode: `https://github.com/mozilla-firefox/firefox`
- Festgesetzter Commit: `Tools/FirefoxFork/UPSTREAM_REVISION` (Firefox 161.0.1 Release)
- Quellvorbereitung: `Tools/FirefoxFork/prepare-firefox-source.py`
- Windows Build: `Tools/FirefoxFork/build-windows.sh`
- Windows Bootstrap: `Tools/FirefoxFork/bootstrap-windows.sh`
- Eingebautes Add-on: `browser/extensions/schleim` im vorbereiteten Firefox-Quellbaum

## Lizenz und Marken

Der Mozilla-Firefox-Quellcode steht unter der Mozilla Public License 2.0. Der Fork verwendet eigenes Schleim-Branding und kennzeichnet Mozilla Firefox als Quellcode- und Engine-Basis. Mozilla- und Firefox-Marken werden nicht als eigene Schleim-Marken ausgegeben.
