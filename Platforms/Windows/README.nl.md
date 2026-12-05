# Schleim Browser voor Windows

**Versie 0.2.2 – gedeelde back-up en Windows-integratie**

Schleim Browser voor Windows beheert gescheiden profielen en start de geïnstalleerde Mozilla Firefox-desktopbrowser met een eigen Firefox-profiel. Webpagina's worden door het native Firefox-proces weergegeven; Electron wordt alleen gebruikt voor profielbeheer en het afzonderlijke Schleim-accountvenster. Firefox moet apart worden geïnstalleerd via https://www.mozilla.org/firefox/new/.

## Functies
- Maximaal twaalf gescheiden Firefox-profielen en een tijdelijk gastprofiel
- Tabbladen, navigatie, adres-/zoekbalk, opgeslagen tabbladen, bladwijzers en geschiedenis
- Bladwijzerbalk onder de navigatie; browserhulpmiddelen staan gegroepeerd in het menu naast de profielknop
- Wachtwoordbeheer per profiel, versleuteld met Windows DPAPI via Electron `safeStorage`
- Downloads, Windows-bestandsvensters, contextmenu's, afdrukken, PDF-export, zoeken op pagina, zoom en volledig scherm
- Native Firefox-WebExtensions en add-ons installeren via de Mozilla Add-ons-catalogus
- Afzonderlijk Schleim-accountvenster voor GitHub Device Flow, Android-compatibele gedeelde browserback-up/-herstel en WireGuard-VPN-back-up/-herstel
- Actieve tabselectie wordt bij tabwissel en direct vóór cloudback-ups opgeslagen
- Afzonderlijke versleutelde synchronisatie van WireGuard-profielen
- Instellingen bevatten een Windows-testmelding en registratie als kandidaat voor de HTTP-/HTTPS-standaardbrowser
- Binnenkomende weblinks worden in Firefox in het standaard Schleim-profiel geopend
- Windows 10/11 vereist dat de gebruiker de definitieve standaardapp-keuze in Instellingen bevestigt
- Onderhoudsvenster bij deïnstallatie: reparatie-installer openen, updates controleren of verwijderen
- Het Android-browserpictogram wordt gebruikt voor venster, installer en portable versie

## Cloudback-up en herstel
Het Windows-accountvenster gebruikt nu exact hetzelfde Android-cloudformaat en hetzelfde pad: `schleim-browser/profile-v1.enc` (voor afzonderlijke profielen wordt dezelfde padconventie als op Android gebruikt). Het ZIP-bestand bevat Android-compatibele `profile.json`-gegevens en wordt versleuteld met AES-256-GCM en PBKDF2-HMAC-SHA256 (180.000 iteraties, salt van 16 bytes en IV van 12 bytes). Gedeelde gegevens zijn browserinstellingen, bladwijzers, geschiedenis, geopende tabbladen en opgeslagen Schleim-wachtwoorden.

Native Firefox-profieldatabases, cookies en interne Firefox-add-ondatabestanden maken geen deel uit van het Android-profielmodel en worden daarom niet in dit gedeelde archief geplaatst. WireGuard-profielen blijven afzonderlijke versleutelde bestanden onder `schleim-browser/VPN/Server/*.conf.enc`. Het oude Firefox-specifieke bestand `schleim-browser/firefox-profile-v1.enc` wordt niet meer bijgewerkt; bestaande bestanden blijven onaangeroerd. `schleim-os-backup.json` blijft eveneens apart.

## Windows-instellingen

De actie **Testmelding weergeven** stuurt een Windows-melding via Electron. **Als standaardbrowser instellen** registreert Schleim Browser voor de HTTP- en HTTPS-protocollen en opent Windows Standaard-apps. Kies Schleim Browser daar voor beide protocollen; Windows beheert deze definitieve keuze en de toepassing kan deze niet stilzwijgend overschrijven. Binnenkomende links worden in Firefox geopend met het eerste/standaard Schleim-profiel.

## Firefox-add-ons
Open **Mozilla Add-ons** in de manager om https://addons.mozilla.org/firefox/ in Firefox te openen. Installeer en beheer add-ons via de native Firefox-interface. De bestaande Chromium-extensie van Schleim OS wordt niet automatisch in Firefox geïnstalleerd; daarvoor is een afzonderlijke Firefox-port nodig.

## Windows-downloads
| Architectuur | Installer | Portable |
|---|---|---|
| x64 | [Installer 0.2.2](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.2.2-x64-Installer.exe) | [Portable 0.2.2](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.2.2-x64-Portable.exe) |
| ARM64 | [Installer 0.2.2](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.2.2-arm64-Installer.exe) | [Portable 0.2.2](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.2.2-arm64-Portable.exe) |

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
