# DEVELOPMENT_STATUS.md

> **Zweck:** Verbindlicher Checkpoint für die fortlaufende Entwicklung von Schleim OS.
> **Stand:** 18. Dezember 2026, nach dem Merge von PR #39 und PR #43; PR #42 und PR #44 sind noch offen.
> Dies ist kein Abschlussbericht. Nicht getestete Funktionen werden ausdrücklich nicht als fertig eingestuft.

## Deutsch

### 1. Repository- und Git-Status

- Hauptprojekt: [Schleim OS](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck)
- Cloud-Repository: [schleim-os-cloud](https://github.com/Schnecke2007/schleim-os-cloud) (privat; muss privat bleiben).
- Hauptbranch: `main`
- Aktueller Main-Stand: `ea0af0b57da0dc9d1f46966572d5588eeb66a823`.
- PR [#39 – Firefox 161.0.1 / nativer Windows-Fork](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/pull/39) wurde nach erfolgreicher Prüfung in `main` gemergt. Merge-Commit: `336a8ef5...`.
- PR [#42 – Native Schleim-Account-Einstellungen reparieren](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/pull/42) ist offen. Branch: `fix/native-account-preferences-navigation`; aktueller Head: `55680ded6e2b7b67cbd576af9a03c579c56627fc`.
- PR [#43 – Android-Backup bei Passwortspeicherfehler abbrechen](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/pull/43) wurde in `main` gemergt. Merge-Commit: `ea0af0b57da0dc9d1f46966572d5588eeb66a823`.
- Dokumentations-PR [#44 – Release- und Plattformdokumentation korrigieren](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/pull/44) ist offen; Branch `docs/correct-v3-22-6-release-downloads`, Head `a41f3b80e553355ebf874603508810a8079c2c6d`.

### 2. Windows / Firefox-Fork / Stable Release

**Öffentliches Stable Release**

- `v3.22.6` / **Schleim OS 3.22.6** ist öffentlich veröffentlicht.
- `draft=false`, `prerelease=false`; veröffentlicht am 18.12.2026 um 13:28:28 UTC.
- Enthält Windows-x64-Installer und Portable-EXE, Android-APK `0.1.0-alpha34`, Extension, Templates, Metadaten und SHA-256-Prüfsummen.
- Portable-Datei: `Schleim-Browser-Windows-x64-Portable.exe`. Die alte Windows-ZIP ist nicht Teil dieses Releases.
- **Kein zweites Release 3.22.6 erstellen.** Ein neues Stable Release erst nach Umsetzung und Prüfung der offenen Anforderungen erstellen.

**PR #39 und Main-Builds**

- PR #39 ist gemergt. Er integriert Mozilla Firefox/Gecko 161.0.1 für Windows x64, die native Preferences-Anpassung, die Build-/Paketierungswerkzeuge und den Portable-EXE-Workflow.
- Die PR-Builds für nativen Firefox, Integration und Verpackung waren erfolgreich. Der Main-Branch-Workflow `50314628315` (nativer Windows-Firefox-Build auf Merge-Commit `336a8ef5...`) war beim letzten historischen Abruf noch aktiv; für den aktuellen Main-Stand muss der neueste Main-Run erneut geprüft werden.
- Die getrennte Windows-App-Buildprüfung `50314628428`, die Navigationsprüfung `50314628476`, der allgemeine Release-Build `50314628350` und der Pages-Deploy `50314628295` waren erfolgreich.
- Ein CI-Smoke-Test ist kein vollständiger visueller Praxistest auf einem normalen Windows-PC.

**Schleim-Account-Fehler in Firefox Preferences**

- Konkrete Ursache: Der injizierte Menüpunkt `category-schleim-account` und die Vorlage `template-paneSchleimAccount` waren vorhanden, aber `paneSchleimAccount` wurde nicht mit Firefox' `register_module()` registriert.
- Firefox' Preferences-Navigation initialisiert nur registrierte In-Content-Kategorien. Ohne Registrierung scheitert `gotoPref()` beim Öffnen der Kategorie mit einem Fehler über eine unbekannte In-Content-Kategorie.
- PR #42 ergänzt die Registrierung vor der Navigation, lädt die Account-Seite über den Pane-Initialisierer, verwaltet den Ladezustand pro iframe, wartet auf das tatsächliche Load-Ereignis und erlaubt erneute Versuche nach Fehlern.
- Regressionstests decken Registrierung, erneuten Versuch nach einem Erweiterungsfehler und ein neu erzeugtes iframe ab.
- GitHub Actions `50316905966` für den aktuellen PR-#42-Head: erfolgreich. Die Prüfung meldete 35 Python-Tests ohne Fehler, 4 Node-Tests ohne Fehler und 31 weitere App-/Extension-Tests ohne Fehler.
- Der vollständige native Windows-Firefox-Build `50316905930` (Job `155209241641`) war beim letzten Abruf noch im Schritt Bootstrap/Kompilierung/Paketierung. Der PR ist deshalb noch nicht gemergt und die Korrektur noch nicht durch einen fertigen nativen Build oder einen GUI-Klicktest bestätigt.

**Release-Finalisierer**

- Mehrere Läufe von `.github/workflows/finalize-official-schleim-os-release.yml` endeten mit `failure`, darunter `50312006749`, `50314625084` und `50315840201`.
- Die Jobs-Abfrage lieferte für diese Läufe keine Job-Einträge. Es liegen daher keine Job-Logs vor, die eine konkrete Ursache belegen. Das Problem ist **offen** und darf nicht als behoben gelten.
- Die aktuelle Datei deklariert `workflow_dispatch` und `workflow_run`; die fehlgeschlagenen Laufdatensätze weisen jedoch `push` als Event aus. Trigger-/Workflow-Konfiguration und GitHub-Laufhistorie müssen gezielt abgeglichen werden.
- Es wurde kein neues Stable Release angelegt. `v3.22.6` bleibt das aktuelle Stable Release.

### 3. Android-Architektur und App

- Android-Projekt: `Platforms/Android/`; die App verwendet GeckoView und ist keine WebView-App.
- Paketkennung: `de.schneckeschneck.schleimbrowser`; VersionCode 34, VersionName `0.1.0-alpha34`; minSdk 26, targetSdk 35, compileSdk 36, Java 17.
- Die aktuelle Architektur ist eine selbst geschriebene Activity mit GeckoView. In Gradle ist GeckoView eingebunden, aber keine vollständige Mozilla-Fenix-/Android-Components-Browserarchitektur nachgewiesen.
- **Damit erfüllt die Android-App den Master-Prompt für einen vollständigen Firefox-Android-Fork noch nicht.** Es darf nicht behauptet werden, dass sie bereits Fenix ist oder die vollständige Firefox-Android-Architektur nutzt.
- Das Release `v3.22.6` enthält weiterhin die APK `0.1.0-alpha34`.
- Release-Builds sind derzeit mit Gradles Debug-Signaturschlüssel konfiguriert. GitHub-Runner können unterschiedliche Schlüssel erzeugen; das beeinträchtigt normale Update-Installationen. Eine stabile Release-Signatur oder eine gesicherte Schlüsselverwaltung ist offen.
- Die Android-README-Dateien im Dokumentationsbranch wurden auf alpha34 und die aktuellen Windows-x64-Downloads aktualisiert. Der dazugehörige Dokumentations-PR ist noch nicht gemergt.

### 4. Schleim-Account, Cloud und Wiederherstellung

**Vorhanden**

- Android enthält einen nativen Account-Dialog, GitHub Device Flow, Sitzungsverwaltung, Cloud-Upload/-Download und automatische Profil-Backups.
- Tokensitzung und Android-Passwortspeicher werden lokal über Android Keystore/AES-GCM geschützt.
- Cross-Device-Backup verwendet AES-256-GCM und PBKDF2-HMAC-SHA256 mit 180.000 Iterationen.
- Das private Cloud-Repository enthält `schleim-browser/profile-v1.enc` (zuletzt dokumentierte Größe: 12.546.465 Byte). Die Datei wurde nicht heruntergeladen oder entschlüsselt; das persönliche Backup-Passwort ist erforderlich.
- Android verwaltet gespeicherte Zugangsdaten über GeckoViews `Autocomplete.StorageDelegate` und `SecureProfileStore`. Windows verwendet den nativen Firefox Login Manager.
- Android speichert das Cloud-Backup-Passwort nach ausdrücklicher Nutzeraktion verschlüsselt im Android Keystore, damit automatische Backups und VPN-Synchronisierung möglich sind. Die Windows-Extension dokumentiert dagegen, dass das Passwort nicht gespeichert wird. Diese plattformübergreifende Verhaltens- und Dokumentationsabweichung muss bewusst vereinheitlicht oder transparent erklärt werden.

**Offen / Risiken**

- Browserprofil, Add-on-Metadaten und verfügbare XPI-Pakete werden im Android-Backup gemeinsam geschrieben. Zwei unabhängig steuerbare Sicherungsschalter für Browser- und Extension-Backup sind nicht belegt.
- **Behoben und gemergt in PR #43:** `startProfileBackup()` ersetzt einen Fehler in `readPasswordEntries()` nicht mehr durch ein leeres JSON-Array. Ein Fehler beim Lesen des Passwortspeichers bricht nun die Sicherung ab, statt eine unvollständige Sicherung hochzuladen.
- PR #43 hat zusätzlich `.github/workflows/android-validation.yml` eingeführt. Der Workflow kompiliert und prüft das APK, veröffentlicht aber ausdrücklich kein Release. Lauf `50317106839` und Unified-Cloud-Validierung `50317106749` waren erfolgreich.
- `startProfileRestore()` prüft Entschlüsselung, ZIP-Pfade, Profilformat und Konto-Eigentümer. Anschließend werden Einstellungen, Passwortdaten und Dateien geschrieben und Add-ons asynchron verarbeitet. Eine vollständige transaktionale Staging-/Rollback-Lösung mit abschließender Vollständigkeitsprüfung ist nicht nachgewiesen.
- Ein echter Ende-zu-Ende-Restore mit dem persönlichen Cloud-Passwort, einschließlich Prüfung wiederhergestellter Lesezeichen und Passwörter im Browser, wurde nicht durchgeführt.
- Die Windows-Account-Seite bleibt technisch eine integrierte Extension-Seite innerhalb einer nativen Firefox-Preferences-Kategorie. PR #42 registriert `paneSchleimAccount` über Firefox `register_module()`, lädt die Seite pro iframe und ermöglicht erneute Ladeversuche.
- Der konkrete lokale Fehler `An unexpected error occurred` bei der Sitzungswiederherstellung ist anhand der Repository-Dateien allein nicht abschließend reproduziert. Die vollständige Diagnose benötigt einen Lauf mit anonymisierten lokalen Firefox-/Extension-Logs. Die vollständige native Account-Funktionsprüfung bleibt offen.

### 5. Android Auto und Android Automotive OS

- Im vorhandenen Manifest und Quellcode wurden keine AAOS-Browser-Intent-Filter, `CarUxRestrictionsManager`-Integration, Fahrzeug-Sperrlogik oder Android-Auto-MediaSession-/MediaBrowserService-Integration nachgewiesen.
- Kein separates AAOS-Modul und kein Android-Auto-Hörmodus sind implementiert oder getestet.
- Google listet Browser als geparkte App-Kategorie für Android Automotive OS in Beta. Browser sind auf Android Auto nicht als geparkte App-Kategorie verfügbar.
- AAOS-Browser müssen als Browser gekennzeichnet sein, Fahrzeug-Qualitätsvorgaben erfüllen und sensible Daten wie Passwörter/Zahlungsinformationen durch ein Profil-Sperrkonzept schützen. Sensible Daten dürfen erst nach einer Authentifizierung synchronisiert werden.
- Die Fahrzeugoberfläche muss offizielle UX-Beschränkungen verwenden und im Zweifel gesperrt bleiben. Keine Berechtigungsgrenzen oder Ablenkungsschutzregeln umgehen.
- Offizielle Referenzen:
  - https://developer.android.com/training/cars/parked
  - https://developer.android.com/training/cars/parked/browser
  - https://developer.android.com/training/cars/parked/automotive-os
  - https://developer.android.com/training/cars/media
  - https://source.android.com/docs/automotive/driver_distraction/consume
- **Status:** nicht implementiert, nicht getestet, keine Google-Play-Freigabe nachgewiesen.

### 6. Dokumentationsstand

- Root-README (DE/EN/NL) und Android-README (DE/EN/NL) werden im Dokumentationsbranch `docs/correct-v3-22-6-release-downloads` aktualisiert: tote ARM64-/alte Windows-0.1.2-Links werden entfernt, aktuelle Windows-x64-Assets verlinkt, und die GeckoView-App wird nicht als Fenix-Fork bezeichnet. PR #44 ist noch offen bzw. in Vorbereitung.
- Die Release-Beschreibung von v3.22.6 enthält Deutsch, Englisch und Niederländisch, aber keine separate Fassung in Leichter Sprache.
- Vollständige Android-, AAOS-, Android-Auto-, Account-/Cloud-, Fehlerbehebungs- und Entwickleranleitungen in DE/EN/NL sind noch nicht vollständig abgeglichen.
- Die Leichte-Sprache-Dokumentation muss parallel aktualisiert werden.
- Keine nicht implementierte Fahrzeug- oder Fenix-Funktion dokumentieren, als sei sie verfügbar.

### 7. Nächste Arbeitsschritte

1. PR #42 und nativen Windows-Build vollständig prüfen. Nach erfolgreicher CI und Review den PR kontrolliert mergen; danach Main-Build und Windows-GUI-Navigation erneut prüfen.
2. Getrennte Browser-/Extension-Backups entwerfen und Restore mit Staging, Rollback und Vollständigkeitsprüfung absichern.
3. Vollständigen Android-Fenix-/Android-Components-Fork planen und implementieren; keine bloße Umbenennung der vorhandenen GeckoView-App.
4. Release-Signatur für Android sicher lösen, Android-Build ausführen und APK auf unterstützten Geräten testen.
5. AAOS-Browser als separaten, regelkonformen Parkmodus-Browser planen und die offizielle Browser-Beta-/Freigabekette berücksichtigen. Android Auto als eigene MediaSession-/Audiointegration umsetzen.
6. Finalisierer-Workflow untersuchen und Fehlerursache anhand von Workflow-Datei, Events und Check-Runs belegen; keine blinden Wiederholungen.
7. README, Benutzerhandbücher, Fehlerbehebung, Entwicklerhandbuch, Changelog und Release-Dokumentation in Deutsch/Englisch/Niederländisch aktualisieren; Leichte Sprache synchronisieren.
8. Erst nach bestandenen Builds und Funktions-/Sicherheitstests eine neue Version oberhalb 3.22.6 festlegen und als Stable veröffentlichen. Keine unfertigen Features als veröffentlicht dokumentieren.

### 8. Statuskennzeichnung

- **In CI nachgewiesen:** PR #39 ist gemergt und der native Windows-Fork ist Bestandteil von `main`; PR #43 ist gemergt und der Android-Release-APK-Build/Signatur-/ABI-Check war erfolgreich; PR #42-Validierung (35 Python-, 4 Node- und 31 App-/Extension-Tests) war erfolgreich.
- **Noch im Build / nicht gemergt:** PR #42 nativer Windows-Firefox-Build; PR #42 Account-Korrektur ist nicht gemergt und noch nicht visuell auf Windows getestet.
- **Vorhanden, aber nicht vollständig abgenommen:** Android-GeckoView-App alpha34, GitHub Device Flow, AES-GCM/PBKDF2-Backup.
- **Offen / nicht nachgewiesen:** vollständiger Fenix-Fork, stabile Android-Release-Signatur, vollständiger Restore, getrennte Backup-Arten, AAOS, Parkmodus-Sperre, Android-Auto-Audio, komplette mehrsprachige Dokumentation und Finalisierer-Fehler.
- **Nicht tun:** Release 3.22.6 duplizieren; private Backups überschreiben oder veröffentlichen; Stable ohne bestandene Tests erstellen; Fahrzeug-UX-Beschränkungen umgehen.

---

## English

### Snapshot — 18 December 2026

This is a continuation checkpoint, not a completion report.

- Main repository head: `ea0af0b57da0dc9d1f46966572d5588eeb66a823`. PR #39, the native Firefox 161.0.1 Windows x64 fork, has been merged. PR #43 is also merged; it makes Android profile backup fail safely when the password vault cannot be read and adds a non-publishing APK validation workflow.
- Public stable release `v3.22.6` exists and is neither draft nor prerelease. It contains the Windows installer and portable EXE plus Android APK alpha34. Do not duplicate this release.
- PR [#42](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/pull/42) fixes native Schleim Account Preferences navigation. The missing `register_module()` registration caused Firefox Preferences to reject the custom pane as an unknown in-content category. The PR adds registration, per-iframe loading state, load/error handling and retry behavior.
- PR #42 validation run `50316905966` passed: 35 Python tests, 4 Node tests and 31 app/extension tests. The native Windows Firefox build `50316905930` (job `155209241641`) was still running at the last check; PR #42 has not yet been merged or verified through a completed Windows GUI test.
- Several stable-finalizer runs failed without job entries or logs, including `50312006749`, `50314625084` and `50315840201`. The specific failure cause is not established.
- Android uses a custom GeckoView Activity, not a WebView, but no complete Fenix/Android Components browser architecture is present. It therefore does not yet satisfy the full Firefox-for-Android requirement. The alpha34 APK is in v3.22.6; release signing currently uses Gradle's debug key.
- Android has GitHub Device Flow, encrypted profile storage and AES-256-GCM/PBKDF2 backups. The Android app stores the backup passphrase encrypted in Android Keystore after explicit user action; the Windows extension states that it does not store it. This cross-platform behavior and documentation mismatch remains open. PR #43 fixes a data-integrity issue: a password-vault read failure now aborts the backup instead of silently substituting an empty password array. The private cloud backup was not downloaded/decrypted. Browser and extension backups are not independently controlled; restore is not yet transactionally verified.
- No AAOS browser/park lock or Android Auto media integration exists. Google currently lists browsers as a beta parked-app category on AAOS, not Android Auto. Follow browser quality, profile-lock and vehicle UX restrictions.
- Root and Android READMEs in DE/EN/NL are being corrected in documentation branch `docs/correct-v3-22-6-release-downloads`: outdated Windows ARM64/0.1.2 links are removed, current x64 assets are linked, and Android is accurately described as a GeckoView app rather than a full Fenix fork. Further DE/EN/NL and Easy Language documentation still needs consistency work.
- Next: finish PR #42's native build and GUI verification; fix backup/password handling and transactional restore; implement a full Fenix/Android Components fork; implement compliant AAOS browser and separate Android Auto audio service; repair finalizer workflow; synchronize documentation; only then publish a higher stable version.

**CI verified:** PR #39 merged; PR #42 validation passed.
**Build pending:** PR #42 native Windows Firefox build.
**Open/unverified:** Fenix architecture, Android signing, end-to-end restore, AAOS, Android Auto, complete documentation, finalizer workflow.

---

## Nederlands

### Momentopname — 18 december 2026

Dit bestand is een voortgangscheckpoint, geen eindrapport.

- De hoofdbranch staat op `ea0af0b57da0dc9d1f46966572d5588eeb66a823`. PR #39 met de native Firefox 161.0.1-fork voor Windows x64 is samengevoegd. Ook PR #43 is gemergd; een fout bij het lezen van de Android-wachtwoordkluis breekt nu de back-up af en er is een APK-validatieworkflow toegevoegd die geen release publiceert.
- De openbare stabiele release `v3.22.6` bestaat al en is geen concept of prerelease. Deze bevat de Windows-installer en portable EXE plus Android-APK alpha34. Maak geen tweede release.
- PR [#42](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/pull/42) herstelt de navigatie naar Schleim Account in Firefox Preferences. De ontbrekende `register_module()`-registratie zorgde ervoor dat Firefox de eigen instellingenpagina als onbekende categorie afwees. De PR voegt registratie, laadstatus per iframe, foutafhandeling en opnieuw proberen toe.
- Validatierun `50316905966` voor PR #42 is geslaagd: 35 Python-tests, 4 Node-tests en 31 app-/extensiontests. De native Windows-Firefox-build `50316905930` (job `155209241641`) liep bij de laatste controle nog; PR #42 is nog niet samengevoegd en de GUI is nog niet volledig getest.
- Meerdere runs van de Stable-finalizer zijn mislukt zonder jobgegevens of logs, waaronder `50312006749`, `50314625084` en `50315840201`. De exacte foutoorzaak is nog niet vastgesteld.
- Android gebruikt een eigen GeckoView-Activity en geen WebView. Een volledige Fenix-/Android-Components-browserarchitectuur ontbreekt echter. De app voldoet dus nog niet aan de eis voor een volledige Firefox-browser op Android. APK alpha34 zit in v3.22.6; de release-build gebruikt momenteel de Gradle-debughandtekening.
- Android heeft GitHub Device Flow, versleutelde profielopslag en AES-256-GCM/PBKDF2-back-ups. De Android-app bewaart het back-upwachtwoord na expliciete gebruikersactie versleuteld in Android Keystore; de Windows-extensie geeft aan dat dit niet wordt opgeslagen. Deze platformafwijking blijft open. PR #43 lost een probleem met gegevensintegriteit op: als de wachtwoordkluis niet kan worden gelezen, wordt de back-up nu afgebroken in plaats van een lege wachtwoordenlijst op te slaan. De private cloudback-up is niet gedownload of ontsleuteld. Browser- en extensieback-ups zijn niet afzonderlijk te bedienen; herstel is nog niet transactioneel getest.
- Er is geen AAOS-browser/parkeerblokkering en geen Android Auto-media-integratie geïmplementeerd. Google vermeldt browsers als bèta-categorie voor geparkeerde apps op AAOS, niet voor Android Auto. Volg de browserkwaliteitseisen, profielvergrendeling en voertuig-UX-beperkingen.
- De hoofd-README en Android-README in DE/EN/NL worden bijgewerkt in branch `docs/correct-v3-22-6-release-downloads`: verouderde Windows-ARM64-/0.1.2-links zijn verwijderd, actuele x64-assets zijn gekoppeld en Android wordt correct als GeckoView-app beschreven, niet als volledige Fenix-fork. Verdere documentatie in DE/EN/NL en eenvoudige taal moet nog worden gesynchroniseerd.
- Volgende stappen: PR #42-build en GUI-test afronden; back-up-/wachtwoordlogica en transactioneel herstel corrigeren; volledige Fenix-/Android-Components-fork realiseren; toegestane AAOS-browser en aparte Android Auto-audiofunctie maken; finalizer herstellen; documentatie synchroniseren; pas daarna een hogere stabiele versie publiceren.

**In CI bewezen:** PR #39 samengevoegd; validatie van PR #42 geslaagd.
**Build nog bezig:** native Windows-Firefox-build van PR #42.
**Open/niet geverifieerd:** Fenix-architectuur, Android-handtekening, volledig herstel, AAOS, Android Auto, volledige documentatie en Finalizer-Workflow.
