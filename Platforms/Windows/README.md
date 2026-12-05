# Schleim Browser für Windows

**Entwicklungsstand – Firefox-Fork, Installer und Portable-Build werden über GitHub Actions erzeugt.**

Die Windows-Version verwendet einen nativen .NET-10-Launcher und einen eigenständig gebrandeten Firefox-Quellbuild. Webseiten, Tabs, Add-ons und Browseroberfläche laufen in Firefox/Gecko. Der aktive Windows-Unterbau verwendet weder Electron noch Chromium oder WebView2.

## Architektur

- **Windows:** Firefox Desktop aus Mozilla-Quellcode mit eigenem Schleim-Branding und Gecko-Engine
- **Native Oberfläche:** .NET-Profilmanager; Firefox selbst stellt Tabs, Adressleiste, Add-on-Manager und Browser-Chrome bereit
- **Native Messaging:** separater Windows-Prozess für GitHub-Konto, Cloud, Passwortspeicher und WireGuard
- **Android:** bestehende Android-App bleibt auf GeckoView; die Android-Version wird unabhängig gebaut und aktualisiert
- **Engine-Version:** wird aus `firefox-runtime.json` gelesen und getrennt von der Schleim-Extension-Version angezeigt

## Implementierte Funktionen

- Bis zu zwölf lokale Browserprofile mit getrennten Firefox-Profilordnern
- Temporärer privater Gaststart
- Einwilligungsdialog beim ersten Start; bei Ablehnung wird der Browser geschlossen. Es findet keine automatische Selbstdeinstallation statt.
- Eigenes Produktbranding und in Firefox integriertes Schleim-Farbschema
- Native Firefox-WebExtensions/XPI-Add-ons; die Schleim-WebExtension wird im Firefox-Quellpaket unter `distribution/extensions` mitgeliefert
- GitHub-Geräteanmeldung und Zugriff auf das private Schleim-Cloud-Repository
- Gemeinsame, plattformübergreifende Profilsicherung mit PBKDF2-HMAC-SHA256 und AES-256-GCM
- Lesezeichen-, Verlauf- und Tab-Sicherung; Firefox-Lesezeichen werden in einem Android-kompatiblen Format exportiert
- DPAPI-geschützter lokaler Passwortmanager mit bewusster Speichern-/Ausfüllen-Aktion auf Webseiten
- WireGuard-Konfigurationen importieren, verschlüsselt speichern, verbinden, trennen, entfernen, sichern und wiederherstellen (setzt WireGuard for Windows voraus)
- Registrierung als Windows-Standardbrowser-Option; die endgültige Auswahl erfolgt in den Windows-Einstellungen
- Windows-Testbenachrichtigung über das Infobereichssymbol
- Portable Datenablage im Ordner `Data`

## Sicherheit und Datenschutz

GitHub-Zugangsdaten, das Cloud-Passwort, lokale Passwörter und WireGuard-Konfigurationen werden vom Native Host mit Windows DPAPI verschlüsselt. Für geräteübergreifende Sicherungen wird zusätzlich das gemeinsame Cloud-Passwort verwendet. Dieses Passwort muss auf allen Geräten identisch sein.

Der lokale DPAPI-Speicher ist an das Windows-Benutzerkonto gebunden. Für einen Gerätewechsel muss die verschlüsselte Cloud-Sicherung verwendet werden. Cookies, aktive Website-Sitzungen und Betriebssystem-Geheimnisse werden nicht synchronisiert.

**Wichtig für den Wechsel von Windows 0.2.x:** Lokale Electron-Profile werden nicht automatisch in Firefox-Profile kopiert. Erstelle vor dem Wechsel in der alten Version eine verschlüsselte Cloud-Sicherung und stelle sie anschließend im Firefox-Fork wieder her. Cookies und aktive Sitzungen sind nicht Bestandteil dieser Sicherung.

## Firefox-Quellstand und Build

- Upstream: https://github.com/mozilla-firefox/firefox
- Gepinnte Firefox-Version: **161.0.1**
- Quellrevision: siehe `firefox-fork/source-revision.txt`
- Lizenzhinweise und Third-Party-Notices werden in das Laufzeitpaket übernommen
- MozillaBuild: 4.2.1
- Windows x64 und ARM64 werden als separate Ziele auf einem Windows-x64-Buildhost gebaut

Lokaler Build auf Windows 10/11 x64:

```powershell
# Quellcode auschecken, Schleim-Branding anwenden und mozconfig setzen:
.\Platforms\Windows\firefox-fork\prepare-source.ps1 -Architecture x64

# MozillaBuild-Bootstrap, passende Rust-/Windows-App-SDK-Toolchain,
# Firefox-Quellbuild und Paket-Staging ausführen:
.\Platforms\Windows\firefox-fork\build-on-mozillabuild.ps1 -Architecture x64
```

Für ARM64 beide Befehle mit `-Architecture arm64` ausführen. Das Build-Skript startet MozillaBuild selbst, führt das nicht-interaktive Firefox-Bootstrap aus und lädt die zur Zielarchitektur passende Windows-App-SDK-Toolchain. Ein separater interaktiver Bootstrap-Schritt ist nicht erforderlich.

Die GitHub-Actions-Pipeline erstellt pro Architektur:
- einen per-user Windows-Installer (EXE)
- ein portables ZIP mit Firefox-Laufzeit, Schleim-XPI, Native Host und Launcher

Der vollständige Firefox-Quellbuild benötigt erheblich mehr Speicherplatz und Buildzeit als ein normaler .NET-Compile. Der Release wird erst nach erfolgreichem x64- und ARM64-Build sowie den Smoke-Tests veröffentlicht.

## CI-Prüfungen

Die schnelle Windows-CI kompiliert den Native Host und den Launcher für x64 und ARM64 und prüft die Firefox-Erweiterung auf JavaScript-Syntax. Die vollständige Release-Pipeline baut zusätzlich Firefox selbst, prüft das geladene XPI im Headless-Test und testet das Native-Messaging-Protokoll.

## Noch nicht als Release nachgewiesen

- vollständiger Firefox-Quellbuild für beide Architekturen
- Installation und Start der Installer- und Portable-Pakete auf echten x64- und ARM64-Geräten
- Ende-zu-Ende-Test der Cloud-Wiederherstellung zwischen realer Android-App und Windows-Fork
- WireGuard-Tunnelbetrieb mit einer realen Windows-WireGuard-Installation
- Prüfung des Firefox-Add-on-Verhaltens auf typischen Webseiten und aller vorhandenen Schleim-OS-Web-Apps

Automatische In-App-Updates für den Firefox-Unterbau sind noch nicht aktiv. Die Engine-Version wird separat angezeigt; neue Engine-Builds werden als eigene Firefox-Fork-Releases veröffentlicht. Die alte Electron-Implementierung bleibt vorerst als nicht aktiver Altbestand im Repository und wird nicht in die neue Windows-Distribution gepackt.
