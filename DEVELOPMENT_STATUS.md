# DEVELOPMENT_STATUS.md

> **Zweck:** Verbindlicher Checkpoint für die fortlaufende Entwicklung von Schleim OS.
> Dieser Bericht beschreibt den überprüften Ist-Stand vom **18. Dezember 2026**. Er ist ausdrücklich **kein Abschlussbericht** und erklärt keine unimplementierten Funktionen für fertig.

## Deutsch

### 1. Repositories und zuletzt geprüfter Stand

- Hauptprojekt: [Schleim OS](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck)
- Cloud-Repository: [schleim-os-cloud](https://github.com/Schnecke2007/schleim-os-cloud) (privat)
- Standardbranch des Hauptprojekts: `main`
- Letzter vor diesem Checkpoint verifizierter Commit auf `main`: `a49fef144fe0ca0132c72e0c0a113247505c9da0` — `chore: update official release asset checksums`.
- Die Datei `DEVELOPMENT_STATUS.md` war vor diesem Commit nicht vorhanden.

### 2. Windows / Firefox-Fork / Release

**Öffentliches Stable Release**

- `v3.22.6` / **Schleim OS 3.22.6** ist bereits öffentlich veröffentlicht.
- `draft=false`, `prerelease=false`; Veröffentlichungszeit: 2026-12-18 13:28:28 UTC.
- Quellcommit des Releases: `4188a89a7024b8e2a55160b3c1131fe1a504e6a2`.
- Vorhandene Assets umfassen Windows-x64-Installer und Portable-EXE, Android APK `0.1.0-alpha34`, Extension, Templates, Build-Metadaten, Binärprüfung, Manifest und SHA-256-Prüfsummen.
- Die Windows-Portable-Datei heißt `Schleim-Browser-Windows-x64-Portable.exe`. Die alte Windows-ZIP ist nicht Teil der Asset-Liste von `v3.22.6`.
- Kein zweites Release `3.22.6` erstellen.

**Windows-PR #39**

- PR: [#39 – Schleim Browser / Firefox 161.0.1 für Windows x64](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/pull/39)
- Branch: `feature/native-gecko-windows-2026-12`
- Head: `4188a89a7024b8e2a55160b3c1131fe1a504e6a2`
- Status beim Check: offen, nicht gemergt; 45 geänderte Dateien, 173 Commits.
- Vergleich Branch zu aktuellem `main`: diverged; der Branch ist 173 Commits voraus und 39 Commits hinter `main` (gemeinsamer Merge-Base `6cb7e1bc98144305464ab465c1dfe75acd964901`).
- Keine Review-Threads wurden zurückgegeben.
- **Nicht blind mergen oder den Branch zurücksetzen.** Zuerst 39 neue Main-Commits und die Release-Änderungen einzeln abgleichen; die bereits veröffentlichte Stable-Version darf nicht beschädigt werden.

**Nachgewiesene erfolgreiche Prüfungen**

- Native Firefox PR-Workflows für Commit `4188a89...`:
  - Run `50297694072`: nativer Windows-x64-Firefox-Build erfolgreich.
  - Run `50297694085`: native Integration/Validierung erfolgreich.
  - Run `50297694013`: Windows-Paket-Builds x64 und ARM64 erfolgreich.
- Im nativen x64-Build wurden Bootstrap, Kompilierung, Paketierung, Paketprüfung, Portable-EXE-Entpacktest samt Profilordner und Start-/Versionsprüfung ausgeführt.
- Der Verifikationslauf `50307543307` war erfolgreich. Job `155177103683` hat den nativen Windows-Build (Build 104, Firefox 161.0.1) als Stable-Download übernommen und das gemeinsame Update-Manifest auf `main` aktualisiert.
- Release-Finalisierer-Läufe, darunter `50305284419`, meldeten Fehler. Für `50305284419` lieferte die Jobs-Abfrage keine Job-Einträge; eine konkrete Fehlerursache ist daher noch nicht belegt. Der spätere Verifikations-/Asset-Lauf war erfolgreich.
- CI-Starttests ersetzen keinen vollständigen visuellen Desktop- und Praxistest unter normalem Windows.

### 3. Android-Bestand

- Android-Quellprojekt: `Platforms/Android/`; native App mit Mozilla GeckoView, keine WebView-Verpackung.
- Aktuelle im Manifest/Gradle gefundene Paketkennung: `de.schneckeschneck.schleimbrowser`.
- Gradle-Versionseinträge: VersionCode `34`, VersionName `0.1.0-alpha34`; minSdk 26, targetSdk 35, compileSdk 36, Java 17.
- Das Stable-Release `v3.22.6` enthält weiterhin die APK `Schleim-Browser-Android-0.1.0-alpha34.apk`; ein neuer Android-Build wurde in dieser Prüfung nicht ausgelöst oder getestet.
- `Platforms/Android/README.md` ist erkennbar veraltet: Kopf nennt Alpha 33 und verweist noch auf Windows 0.1.2. Vor Veröffentlichung einer neuen Android-Version aktualisieren.

### 4. Schleim-Account und Cloud-Backup

**Bereits vorhanden**

- Android enthält einen nativen Konto-Dialog in `MainActivity.kt`, GitHub Device Flow, Anmeldung/Abmeldung, automatische Sicherungsoption und Cloud-Upload/-Download.
- GitHub-Tokensitzung wird über `SecureProfileStore` mit Android Keystore verschlüsselt.
- Gemeinsame Backup-Verschlüsselung: AES-256-GCM, PBKDF2-HMAC-SHA256, 180.000 Iterationen; verschlüsselte Datei verwendet den Pfad `schleim-browser/profile-v1.enc`.
- Das private Cloud-Repository enthält `schleim-browser/profile-v1.enc` (Dateigröße beim Check: 12.546.465 Byte). Die Datei wurde nicht heruntergeladen oder entschlüsselt; dafür ist das persönliche Backup-Passwort erforderlich.

**Offene Punkte / Risiken**

- Der aktuelle Android-Backup-Dialog bietet ein Browser-App-Profilbackup. Das ZIP enthält dabei auch Add-on-Metadaten und verfügbare XPI-Pakete. Zwei unabhängig steuerbare Sicherungsbereiche für Browser und Extension sind damit noch nicht nachgewiesen.
- `startProfileRestore` entschlüsselt und validiert ZIP, Profilformat und Konto-Eigentümer. Anschließend werden Profilwerte und Passwortdaten geschrieben und Add-ons asynchron abgeglichen. In diesem Ablauf ist keine vollständige transaktionale Staging-/Rollback- und abschließende Datenmengenprüfung ersichtlich. Add-on-Fehler werden teilweise nur protokolliert.
- Ein echter Ende-zu-Ende-Restore mit dem persönlichen Cloud-Passwort, einschließlich Lesezeichen und Passwörtern, wurde in dieser Sitzung nicht durchgeführt. Keine Erfolgsmeldung oder Dokumentation darf diesen Test behaupten.
- Windows-Account-Einstellungen werden im Firefox-`about:preferences`-Bereich über einen Frame auf eine integrierte Extension-Seite geladen. Prüfen, ob dies alle Anforderungen an eine native Account-Oberfläche erfüllt.

### 5. Android Auto und Android Automotive OS

**Repository-Befund**

- In der vorhandenen Android-Manifest-/Quellcodebasis wurden keine Treffer für `CarUxRestrictionsManager`, `CarUxRestrictions`, `android.intent.category.APP_BROWSER`, `CAR_LAUNCHER` oder eine MediaSession-Service-Integration gefunden.
- Kein separates Android-Automotive-Modul und keine Automotive-Installations-/Nutzungsdokumentation in DE/EN/NL im geprüften Release-Baum nachgewiesen.
- Keine Android-Auto-Audiointegration mit Wiedergabewarteschlange und Fahrzeugbedienelementen nachgewiesen.

**Aktuelle Plattformgrenzen**

- Google führt Browser als geparkte App-Kategorie für Android Automotive OS; die Kategorie ist Beta und nicht für Android Auto verfügbar.
- Android Auto ist Smartphone-Projektion, Android Automotive OS läuft direkt im Fahrzeug. Ein vollständiger Browser darf nicht als Android-Auto-Medien-App ausgegeben werden.
- Für AAOS sind Browser-Intent-Kategorie, Fahrzeug-Qualitätsanforderungen, Profil-Schutz für Passwörter/Zahlungsdaten und eine konsequente Sperre bei aktiven UX-Beschränkungen zu berücksichtigen.
- Offizielle Referenzen:
  - https://developer.android.com/training/cars/parked
  - https://developer.android.com/training/cars/parked/browser
  - https://developer.android.com/training/cars/parked/automotive-os
  - https://developer.android.com/training/cars/platforms/android-auto
  - https://developer.android.com/docs/quality-guidelines/car-app-quality
  - https://developer.android.com/reference/android/car/drivingstate/CarUxRestrictions

**Status:** nicht implementiert und nicht getestet. Google-Beta-/Early-Access- und Verteilungsbedingungen vor Implementierung erneut prüfen. Kein Umgehen von Fahrzeug-UX-Beschränkungen.

### 6. Dokumentationsbestand

- PR #39 enthält aktualisierte Root-README-Dateien sowie Windows-README und Windows-Browser-Anleitungen in DE/EN/NL auf dem PR-Branch. Diese Änderungen sind nicht gleichbedeutend mit einer Aktualisierung aller Dokumente auf `main`.
- Die auf `main` gelesene Root-README nennt noch Version 3.22.5 und verlinkt weiterhin ein Windows-x64-ZIP.
- Die Android-README nennt noch Alpha 33 und Windows 0.1.2.
- Für Android Auto / Android Automotive OS fehlen die vollständigen Benutzer-, Installations-, Sicherheits- und Fehlerbehebungsanleitungen.
- Die Stable-Release-Beschreibung v3.22.6 enthält Deutsch, Englisch und Niederländisch, jedoch keine eigene Fassung in Leichter Sprache.
- Die vorhandenen Dokumentationsdateien in `docs/Deutsch`, `docs/Englisch`, `docs/Niederländisch` und `docs/Leichte-Sprache` müssen gegen tatsächliche Features und aktuelle Downloads geprüft werden. Keine Funktion dokumentieren, solange sie nicht implementiert ist.

### 7. Nächste konkrete Arbeitsschritte

1. Main-Branch- und PR-39-Differenz kontrolliert auflösen. Alle 39 Main-Commits seit dem Merge-Base berücksichtigen; nicht neu beginnen und den veröffentlichten Tag nicht verschieben.
2. Gemeinsames Backup-Schema sowie Android-/Windows-Importpfade vergleichen. Browser- und Extension-Backup fachlich trennen, ohne `profile-v1.enc` inkompatibel zu ersetzen.
3. Restore sicher machen: erst in temporären Bereich entschlüsseln, vollständige Struktur und Daten validieren, Wiederherstellung atomar übernehmen, erwartete Daten (insbesondere Lesezeichen/Passwörter) nach dem Import prüfen; Fehler müssen Rollback auslösen.
4. Android-Account-/Backup-Tests ergänzen und den APK-Build tatsächlich ausführen. Debug-Signierung und notwendige Deinstallation bei Updates klar dokumentieren oder eine stabile Release-Signatur einführen.
5. AAOS-Browserflavor bzw. getrennte Artefakte anhand offizieller Anforderungen planen, Parkmodus-Sperre mit offiziellen Car-UX-Informationen implementieren und Android-Auto-Audio als eigene zulässige Medienintegration behandeln.
6. Android-, AAOS-, Android-Auto- und Cloud-Dokumentation in Deutsch, Englisch und Niederländisch erstellen/aktualisieren; Leichte Sprache ergänzen. Root-README, Links, Manifest und Fehlerbehebung synchronisieren.
7. Dokumentationsprüfung und Build-/Test-Workflows ergänzen. Auf Emulatoren und, soweit verfügbar, realer Hardware testen. Ungetestete Hardware-/Google-Freigaben ausdrücklich als Einschränkungen nennen.
8. Erst nach bestandenen Prüfungen eine neue Versionsnummer oberhalb `3.22.6` festlegen und ein Stable Release veröffentlichen. Keine Vorabveröffentlichung als Pre-Release.

### 8. Statuskennzeichnung

- **Fertig / in CI nachgewiesen:** Windows-x64-Firefox-Build, Paketvalidierung und Portable-EXE-Smoke-Test für Quellcommit `4188a89...`; öffentliches Stable Release 3.22.6 mit Installer und Portable-EXE.
- **Vorhanden, aber noch nicht vollständig abgenommen:** Android-GeckoView-App Alpha 34, GitHub-Account-Flow und verschlüsselte Profil-Cloud-Sicherung.
- **Offen / nicht nachgewiesen:** getrennte Backup-Bereiche, transaktionale vollständige Wiederherstellung, neuer Android-Fork-Build, AAOS-Browser, Parkmodus-Sperre, Android-Auto-Audio, komplette Dokumentationsaktualisierung in allen Sprachfassungen.
- **Nicht tun:** Release 3.22.6 duplizieren; `profile-v1.enc` ersetzen oder veröffentlichen; Stable veröffentlichen, wenn zugehörige Features nicht getestet sind; Fahrzeugbeschränkungen umgehen.

---

## English

### Snapshot — 18 December 2026

This is a continuation checkpoint, not a completion report.

- The public stable release **Schleim OS 3.22.6** already exists (`v3.22.6`, not draft, not prerelease). It includes a Windows x64 installer and portable EXE. Do not create a duplicate 3.22.6 release.
- Release source commit: `4188a89a7024b8e2a55160b3c1131fe1a504e6a2`. Native Windows build, package verification, portable extraction/profile smoke test and version-start check passed in CI. The complete visual desktop test is still outstanding.
- PR [#39](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/pull/39) remains open. Its branch has 173 commits and is 39 commits behind current `main`; reconcile the divergence before merging. Do not restart the work or reset the branch blindly.
- Android already has a GeckoView app (APK alpha34), a native account dialog, GitHub Device Flow and encrypted cloud profile backups. The current backup combines profile data and add-on metadata/packages; separate browser and extension backup controls are not established. Restore has no verified transactional rollback and final data-completeness check.
- The encrypted cloud object `schleim-browser/profile-v1.enc` exists in the private cloud repository. It was not downloaded or decrypted.
- No AAOS/Android Auto browser implementation was found: no Car UX restriction APIs, browser-category manifest entry or MediaSession vehicle integration. Google currently lists browsers as parked apps in beta on Android Automotive OS and does not support browsers on Android Auto. Follow official safety and distribution requirements.
- Documentation is stale in places: root README still shows 3.22.5 and a Windows ZIP; Android README still shows alpha33 and Windows 0.1.2; the 3.22.6 release notes do not include a separate Easy Language section. Full AAOS/Android Auto guides are missing.
- Next: safely reconcile PR #39 with main; harden and test restore; separate browser/extension backup; implement AAOS parked browser and compliant Android Auto audio separately; update DE/EN/NL and Easy Language docs; run actual Android and vehicle tests; only then select a version above 3.22.6 and publish stable.

**Verified:** Windows build/release assets and CI checks for commit `4188a89...`.  
**Present but not fully accepted:** Android alpha34 and encrypted account/cloud code.  
**Open / unverified:** full restore, independent backup domains, new Android build, AAOS, parked-mode lock, Android Auto media, complete multilingual documentation.

---

## Nederlands

### Momentopname — 18 december 2026

Dit bestand is een voortgangscheckpoint, geen eindrapport.

- De openbare stabiele release **Schleim OS 3.22.6** bestaat al (`v3.22.6`, geen concept en geen prerelease). Er zijn een Windows x64-installatieprogramma en een portable EXE aanwezig. Maak geen tweede release 3.22.6.
- Broncommit van de release: `4188a89a7024b8e2a55160b3c1131fe1a504e6a2`. De native Windows-build, pakketcontrole, portable-uitpak-/profieltest en start-/versiecontrole zijn geslaagd in CI. Een volledige visuele desktoptest moet nog worden uitgevoerd.
- PR [#39](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/pull/39) staat nog open. De branch bevat 173 commits en loopt 39 commits achter op de huidige `main`. Los dit verschil zorgvuldig op voordat je samenvoegt. Begin niet opnieuw en reset de branch niet blind.
- Android heeft al een GeckoView-app (APK alpha34), een native accountvenster, GitHub Device Flow en versleutelde cloudback-ups. De huidige back-up combineert profielgegevens en add-onmetadata/-pakketten. Afzonderlijke back-ups voor browser en extensie zijn niet aangetoond. Voor herstel ontbreekt een bewezen transactionele rollback en een definitieve controle op volledigheid.
- Het versleutelde cloudbestand `schleim-browser/profile-v1.enc` bestaat in de private cloudrepository. Het bestand is niet gedownload of ontsleuteld.
- Er is geen AAOS-/Android Auto-browserintegratie aangetroffen: geen Car UX-restrictie-API's, geen browsercategorie in het manifest en geen MediaSession-voertuigintegratie. Google biedt browsers momenteel als geparkeerde apps in bèta op Android Automotive OS aan; browsers worden niet ondersteund op Android Auto. Volg de officiële veiligheids- en distributie-eisen.
- De documentatie is op meerdere plaatsen verouderd: de hoofd-README vermeldt nog 3.22.5 en een Windows-ZIP; de Android-README vermeldt alpha33 en Windows 0.1.2; de releasetekst 3.22.6 heeft geen aparte versie in eenvoudige taal. Volledige AAOS-/Android Auto-handleidingen ontbreken.
- Volgende stappen: PR #39 veilig afstemmen op main; herstel beveiligen en testen; browser- en extensieback-ups scheiden; AAOS-browser voor parkeren en toegestane Android Auto-audio apart implementeren; documentatie in DE/EN/NL en eenvoudige taal bijwerken; echte Android- en voertuigtests uitvoeren; pas daarna een hogere versie dan 3.22.6 kiezen en als stable publiceren.

**Bewezen:** Windows-build-/releasebestanden en CI-controles voor commit `4188a89...`.  
**Aanwezig maar nog niet volledig goedgekeurd:** Android alpha34 en versleutelde account-/cloudcode.  
**Open / niet geverifieerd:** volledig herstel, afzonderlijke back-upgebieden, nieuwe Android-build, AAOS, parkeerblokkering, Android Auto-media en volledige meertalige documentatie.
