# Schleim Browser – Windows-App

Schleim Browser für Windows ist die Desktop-Ausgabe des gemeinsamen Schleim-OS-Projekts. Sie lädt dieselbe Original-Extension aus `extension/` wie die Android-App. Die Windows-Oberfläche ist an Maus, Tastatur, große Bildschirme und mehrere Browserfenster angepasst.

## Windows-Builds

Der GitHub-Actions-Workflow **Build Schleim Browser for Windows** erstellt für jede Architektur zwei eigenständige EXE-Dateien:

| Architektur | Installer | Portable Version |
|---|---|---|
| x64 | `Schleim-Browser-Windows-0.1.2-x64-Installer.exe` | `Schleim-Browser-Windows-0.1.2-x64-Portable.exe` |
| ARM64 | `Schleim-Browser-Windows-0.1.2-arm64-Installer.exe` | `Schleim-Browser-Windows-0.1.2-arm64-Portable.exe` |

**Letzter erfolgreicher Build:** 0.1.2, Build #103 für x64 und ARM64. Beide Jobs bestanden Syntaxprüfung, Unit-Tests, Paketierung und EXE-Prüfung. [Erfolgreichen Build #103 öffnen](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/actions/runs/46436915151). [Neuerer aktuelle Builds im Workflow](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/actions/workflows/windows-browser.yml). Die ZIP-Artefakte aus #103 enthalten Installer und portable EXE und sind bis 30.12.2026 verfügbar. Dies sind CI-Artefakte, noch kein dauerhaftes Release.

## Installation

**Installer:** ZIP für x64 oder ARM64 herunterladen, entpacken und die Datei mit dem Zusatz **Installer** starten. Wähle den Installationsort und starte Schleim Browser anschließend über das Startmenü oder die Desktop-Verknüpfung.

**Portable EXE:** ZIP für deine Architektur herunterladen, entpacken und die Datei mit dem Zusatz **Portable** direkt starten. Eine Installation ist nicht erforderlich.

Die Dateien sind derzeit nicht mit einem öffentlichen Code-Signaturzertifikat signiert. Windows SmartScreen kann deshalb beim ersten Start eine Warnung anzeigen. Prüfe, dass die Datei aus dem offiziellen GitHub-Repository stammt, bevor du sie ausführst.

## Erste Einrichtung und Profile

Beim ersten Start wird die Profilauswahl angezeigt. Du kannst ein Profil erstellen, ein vorhandenes Profil öffnen, dich über **Mit Schleim-Konto anmelden** verbinden oder als Gast starten.

Jedes gespeicherte Profil hat eine eigene Chromium-Sitzung mit separaten Cookies, Website-Daten und Extension-Speicher. Lesezeichen, Verlauf und gespeicherte Tabs werden lokal pro Profil abgelegt. Bis zu zwölf Profile können verwaltet werden. Profile lassen sich über den Startdialog löschen; das Löschen entfernt nach Bestätigung auch die lokalen Profil-Browserdaten.

Der Gastmodus verwendet eine nicht persistente Sitzung. Gast-Cookies, Website-Speicher, Tabs, Lesezeichen und Verlauf werden nicht als dauerhaftes Profil gespeichert und beim Schließen verworfen.

## Browserfunktionen

- Tabs mit Wechseln, Schließen und Wiederherstellung gespeicherter Tabs
- Adressleiste mit Websuche, Zurück, Vorwärts, Neu laden und Startseite
- profilgetrennte Lesezeichen und Verlauf
- Downloads mit Windows-Dateispeicherdialog und Öffnen des Speicherorts
- Kontextmenü für Links, Bilder und Textauswahl
- Drucken über den Windows-Druckdialog und Export einer Seite als PDF
- Seitensuche, Zoom und Vollbild
- gemeinsame Schleim-OS-Extension mit Startseite, Store, Personalisierung, Schleim Account und Foto-/Video-Cloud, soweit die verwendeten Extension-APIs von Electron unterstützt werden

Tastenkürzel: **Strg+T** (neuer Tab), **Strg+W** (Tab schließen), **Strg+F** (Seitensuche), **Strg+D** (Lesezeichen), **Strg+J** (Downloads), **Strg+0** (Zoom zurücksetzen), **F5** (neu laden).

## Schleim Account und Synchronisierung

Für das gemeinsame Schleim-OS-Einstellungsbackup verwendest du auf Windows und Android dasselbe GitHub-Konto und denselben Profilnamen. Das Standardprofil `Standard` behält den vorhandenen Backup-Pfad. Andere Profile verwenden einen Ordner mit normalisiertem Profilnamen im privaten Repository `schleim-os-cloud`.

Die Schleim-OS-Einstellungen werden im Schleim Account bewusst gespeichert und wiederhergestellt. Das ist keine Live-Synchronisierung jeder geöffneten Seite. Lesezeichen, Verlauf und lokale Tabs dieser Windows-Ausgabe bleiben zunächst lokal auf dem jeweiligen Gerät. Website-Cookies und Browser-Anmeldesitzungen werden nicht unverschlüsselt in das Cloud-Backup hochgeladen.

## Unterschiede zur Android-App

Beide Apps verwenden dieselbe Schleim-OS-Extension, aber nicht dieselbe Browser-Engine: Android verwendet Mozilla GeckoView, Windows Electron mit Chromium. Deshalb sind nicht alle Browserfunktionen identisch.

- **Passwortmanager:** Windows speichert Login-Daten profilgetrennt mit Electron `safeStorage` (Windows-DPAPI). Einträge können manuell gespeichert, angezeigt, kopiert und gelöscht werden. Die Android-Gerätesperre und GeckoView-Autofill/automatisches Speichern sind nicht enthalten.
- **WireGuard VPN:** Importierte `.conf`-Profile werden mit Windows-sicherer Verschlüsselung gespeichert. Zum Verbinden muss [WireGuard für Windows](https://www.wireguard.com/install/) installiert sein. Der WireGuard-Dienst kann Administratorrechte verlangen. Anders als Android `VpnService` ist der Windows-Tunnel systemweit und routet nach `AllowedIPs`; er ist kein appgebundener Browser-VPN-Tunnel.
- **Schleim-Konto:** Die Browserleiste öffnet die gemeinsame Schleim-OS-Extension-Kontoseite. Android hat zusätzlich native Kontosynchronisierung in den Einstellungen; Anmeldung und lokaler Token-Speicher erfolgen je Plattform.
- Der Windows-Browser nutzt Windows-Dateidialoge, Windows-Druckfunktionen und eine desktopoptimierte Tab- und Werkzeugleiste.
- Electron unterstützt nicht sämtliche Chrome-Extension-APIs. Deshalb können native Messaging-, Offscreen- und Hintergrund-Medienfunktionen abweichen.

Die Windows-App ist eine gemeinsame Desktop-Ausgabe der Schleim-OS-Oberfläche, aber noch keine vollständige 1:1-Portierung aller Android-Systemintegrationen.

## Entwicklung und eigener Build

Voraussetzungen: Node.js 24 und npm.

```powershell
cd windows-browser
npm install
npm test
npm start
```

Beide Windows-Pakete lokal bauen:

```powershell
npm run dist:win
```

Getrennte Builds:

```powershell
npm run dist:win:installer
npm run dist:win:portable
```

Die Dateien werden in `windows-browser/dist/` abgelegt. GitHub Actions prüft die JavaScript-Syntax, führt die Windows-Browser-Unit-Tests aus und baut beide Ziele auf x64 und ARM64.

## Datenschutz und Fehlerbehebung

- Profile werden getrennt gespeichert. Schütze dein Windows-Benutzerkonto vor unbefugtem Zugriff.
- Die Windows-Version synchronisiert keine Cookies oder aktiven Website-Anmeldungen.
- Wenn eine Extension-Funktion fehlschlägt, prüfe, ob die Seite direkt in einem neuen Tab geöffnet werden kann. Manche Chrome-APIs werden von Electron nicht vollständig bereitgestellt.
- Bei SmartScreen-Warnungen prüfe die Herkunft der Datei. Installiere keine Builds aus unbekannten Quellen.

[Zum Hauptprojekt](../../README.md) · [Android-App](ANDROID-BROWSER.md) · [GitHub-Projekt](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck)
