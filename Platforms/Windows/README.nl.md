# Schleim Browser voor Windows

**Versie 0.1.5 – volgende Windows-release**

Schleim Browser is de Windows-desktopversie van Schleim OS. De app gebruikt Electron en Chromium en laadt de gedeelde Schleim OS-extensie uit de map `extension/` van de repository.

## Functies
- Maximaal twaalf gescheiden browserprofielen en een tijdelijke gastsessie
- Tabbladen, navigatie, adres-/zoekbalk, opgeslagen tabbladen, bladwijzers en geschiedenis
- Bladwijzerbalk onder de navigatie; browserhulpmiddelen staan gegroepeerd in het menu naast de profielknop
- Wachtwoordbeheer per profiel, versleuteld met Windows DPAPI via Electron `safeStorage`
- Downloads, Windows-bestandsvensters, contextmenu's, afdrukken, PDF-export, zoeken op pagina, zoom en volledig scherm
- Compatibele uitgepakte Chromium-extensies per profiel installeren, activeren, deactiveren en verwijderen
- Versleutelde Schleim Cloud-back-up en herstel met het Android-compatibele `schleim-browser-profile`-formaat
- Actieve tabselectie wordt bij tabwissel en direct vóór cloudback-ups opgeslagen
- Afzonderlijke versleutelde synchronisatie van WireGuard-profielen
- Instellingen voor desktop-/mobiele websiteweergave, Windows-appinstellingen, testmelding en updatecontrole
- Onderhoudsvenster bij deïnstallatie: reparatie-installer openen, updates controleren of verwijderen
- Het Android-browserpictogram wordt gebruikt voor venster, installer en portable versie

## Cloudback-up en herstel
Windows gebruikt hetzelfde cloudbestand als Android: `schleim-browser/profile-v1.enc`.

Het archief bevat `profile.json` met Android-compatibele velden voor bladwijzers, geschiedenis, opgeslagen tabbladen, actieve tab, desktopmodus en wachtwoorden. De versleutelingsenvelop gebruikt hetzelfde AES-256-GCM/PBKDF2-formaat. WireGuard-profielen worden afzonderlijk gesynchroniseerd onder `schleim-browser/VPN/Server/*.conf.enc`.

Windows-extensies worden in een extra Windows-specifiek archiefgedeelte opgeslagen. Android kan Chromium-extensies niet als GeckoView-XPI-add-ons installeren; bij herstel van een Windows-back-up blijven bestaande Android-XPI-add-ons behouden.

## Extensies
Open **Extensies** via het browsermenu en selecteer een map met een uitgepakte compatibele Chromium-extensie en `manifest.json`. Electron ondersteunt alleen de extensie-API's die het implementeert. Directe installatie vanuit de Chrome Web Store of van `.crx`-bestanden is niet beschikbaar.

## Windows-downloads
| Architectuur | Installer | Portable |
|---|---|---|
| x64 | [Installer 0.1.5](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.5-x64-Installer.exe) | [Portable 0.1.5](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.5-x64-Portable.exe) |
| ARM64 | [Installer 0.1.5](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.5-arm64-Installer.exe) | [Portable 0.1.5](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.5-arm64-Portable.exe) |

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
