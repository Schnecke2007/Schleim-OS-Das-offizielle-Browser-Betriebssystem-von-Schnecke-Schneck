# Schleim Browser voor Windows

**Versie 0.2.0 – Firefox-uitgave**

Schleim Browser voor Windows beheert gescheiden profielen en start de geïnstalleerde Mozilla Firefox-desktopbrowser met een eigen Firefox-profiel. Webpagina's worden door het native Firefox-proces weergegeven; Electron wordt alleen gebruikt voor profielbeheer en het afzonderlijke Schleim-accountvenster. Firefox moet apart worden geïnstalleerd via https://www.mozilla.org/firefox/new/.

## Functies
- Maximaal twaalf gescheiden Firefox-profielen en een tijdelijk gastprofiel
- Tabbladen, navigatie, adres-/zoekbalk, opgeslagen tabbladen, bladwijzers en geschiedenis
- Bladwijzerbalk onder de navigatie; browserhulpmiddelen staan gegroepeerd in het menu naast de profielknop
- Wachtwoordbeheer per profiel, versleuteld met Windows DPAPI via Electron `safeStorage`
- Downloads, Windows-bestandsvensters, contextmenu's, afdrukken, PDF-export, zoeken op pagina, zoom en volledig scherm
- Native Firefox-WebExtensions en add-ons installeren via de Mozilla Add-ons-catalogus
- Afzonderlijk Schleim-accountvenster voor GitHub Device Flow, Firefox-profielback-up/-herstel en WireGuard-VPN-back-up/-herstel
- Actieve tabselectie wordt bij tabwissel en direct vóór cloudback-ups opgeslagen
- Afzonderlijke versleutelde synchronisatie van WireGuard-profielen
- Instellingen voor desktop-/mobiele websiteweergave, Windows-appinstellingen, testmelding en updatecontrole
- Onderhoudsvenster bij deïnstallatie: reparatie-installer openen, updates controleren of verwijderen
- Het Android-browserpictogram wordt gebruikt voor venster, installer en portable versie

## Cloudback-up en herstel
De Windows Firefox-versie bewaart het volledige versleutelde Firefox-profiel apart in `schleim-browser/firefox-profile-v1.enc`. Het bestaande Android-/legacybestand `schleim-browser/profile-v1.enc` wordt niet overschreven.

Firefox-profielback-ups bevatten Firefox-instellingen, bladwijzers, geschiedenis, cookies, websiteopslag, opgeslagen aanmeldingen en geïnstalleerde add-ons, met uitzondering van caches en tijdelijke gegevens. Firefox moet volledig zijn afgesloten voordat je een back-up maakt of herstelt. WireGuard-profielen worden afzonderlijk versleuteld opgeslagen onder `schleim-browser/VPN/Server/*.conf.enc`.

De nieuwe Firefox-back-up overschrijft niet de bestaande Android-browserback-up of het afzonderlijke Schleim OS-startpagina-/extensiebestand `schleim-os-backup.json`. Het Firefox-profielarchief is beperkt tot 44 MiB profielgegevens.

## Firefox-add-ons
Open **Mozilla Add-ons** in de manager om https://addons.mozilla.org/firefox/ in Firefox te openen. Installeer en beheer add-ons via de native Firefox-interface. De bestaande Chromium-extensie van Schleim OS wordt niet automatisch in Firefox geïnstalleerd; daarvoor is een afzonderlijke Firefox-port nodig.

## Windows-downloads
| Architectuur | Installer | Portable |
|---|---|---|
| x64 | [Installer 0.1.6](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.6-x64-Installer.exe) | [Portable 0.1.6](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.6-x64-Portable.exe) |
| ARM64 | [Installer 0.1.6](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.6-arm64-Installer.exe) | [Portable 0.1.6](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.6-arm64-Portable.exe) |

De pakketten worden na validatie via de gezamenlijke GitHub-release gepubliceerd. De portable versie vereist geen installatie. Niet-ondertekende pakketten kunnen een Windows SmartScreen-waarschuwing tonen.

## Bouwen uit de broncode
Vanaf de repository-root:

```powershell
cd Platforms/Windows
npm install
npm test
npm run dist:win
```

Installer- en portable-EXE's worden in `dist/` geplaatst. De release-workflow bouwt x64 en ARM64 afzonderlijk.

## Documentatie
- [Windows-browserhandleiding](../../docs/Niederländisch/WINDOWS-BROWSER.md)
- [Duitse handleiding](../../docs/Deutsch/WINDOWS-BROWSER.md)
- [Engelse handleiding](../../docs/Englisch/WINDOWS-BROWSER.md)
- [Windows-browsertemplate](../../Templates/Windows/README.md)
