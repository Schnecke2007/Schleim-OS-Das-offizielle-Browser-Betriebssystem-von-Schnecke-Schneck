# Schleim Browser voor Windows

**Schleim Browser voor Windows 0.1.2** is de installeerbare desktopversie van Schleim OS. De browser is gebouwd met Electron en Chromium en laadt de gedeelde oorspronkelijke extensie uit de map `extension/`. De interface is ontworpen voor muis, toetsenbord en grote beeldschermen.

## Windows-downloads

Kies het pakket dat past bij de processorarchitectuur van je pc. x64 is bedoeld voor de meeste Intel- en AMD-pc's; ARM64 is voor Windows-apparaten met een ARM-processor.

| Architectuur | Installer | Portable versie |
|---|---|---|
| Windows x64 | [Installer downloaden](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.2-x64-Installer.exe) | [Portable EXE downloaden](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.2-x64-Portable.exe) |
| Windows ARM64 | [Installer downloaden](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.2-arm64-Installer.exe) | [Portable EXE downloaden](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.2-arm64-Portable.exe) |

Alle vier bestanden maken deel uit van de Windows-publicatie in [GitHub Releases](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest). Installer-bestanden eindigen op `-Installer.exe`; de uitvoeringen zonder installatie eindigen op `-Portable.exe`.

## Installeren en starten

**Installer:** Download de installer voor x64 of ARM64 en start de EXE. Volg de installatiewizard en kies indien nodig een andere installatiemap. Daarna kun je Schleim Browser openen via het Startmenu of de bureaubladsnelkoppeling.

**Portable versie:** Download de portable EXE voor jouw architectuur en start deze direct. Installatie is niet nodig. Gebruik het bestand dat past bij de architectuur van jouw Windows-apparaat.

De pakketten zijn momenteel niet ondertekend met een openbaar codeondertekeningscertificaat. Windows SmartScreen kan daarom bij de eerste start een waarschuwing tonen. Controleer vóór het starten of het bestand afkomstig is uit de officiële Schleim OS GitHub-release.

## Browserfuncties

Bij het starten en daarna ongeveer elke zes uur controleert de app de gedeelde updatecatalogus. Als er een nieuwere Windows-versie beschikbaar is, opent de app de passende x64- of ARM64-installer op de GitHub-Releases-pagina. Je bevestigt download en installatie zelf; updates worden nooit ongemerkt geïnstalleerd.

- Maximaal twaalf afzonderlijke lokale browserprofielen en een gastmodus met een tijdelijke sessie.
- Een aparte Chromium-sessie per profiel, met gescheiden cookies, websitegegevens en extensieopslag.
- Tabbladen, adres- en zoekbalk, terug, vooruit, vernieuwen en startpagina.
- Bladwijzers, geschiedenis en opgeslagen tabbladen per profiel.
- Downloads met het Windows-opslagvenster en een optie om de downloadmap te openen.
- Contextmenu's voor links, afbeeldingen en geselecteerde tekst.
- Afdrukken via het Windows-afdrukvenster, PDF-export, zoeken op pagina, zoom en volledig scherm.
- Gedeelde Schleim OS-extensie met startscherm, Store, personalisatie, Schleim-account en foto-/videocloud, voor zover Electron de vereiste extensie-API's ondersteunt.

## Profielen, account en cloud

Elk opgeslagen profiel heeft een eigen Chromium-opslaggebied. Gastgegevens worden verwijderd wanneer het gastvenster wordt gesloten. Gebruik voor de gedeelde Schleim OS-instellingenback-up hetzelfde GitHub-account en dezelfde profielnaam op Windows en Android in Schleim-account. Back-ups worden bewust door de gebruiker gestart; dit is geen live-synchronisatie van elke geopende webpagina. Bladwijzers, geschiedenis en lokale tabbladen van deze Windows-versie blijven op het apparaat. Cookies en actieve website-aanmeldsessies worden niet als onversleutelde cloudgegevens geüpload.

## Wachtwoordbeheer en WireGuard

De wachtwoordkluis bewaart items afzonderlijk per profiel met Electron `safeStorage` en Windows DPAPI. Opslaan, tonen, kopiëren en verwijderen gebeurt handmatig. GeckoView-autofill en automatisch opslaan uit de Android-app zijn geen Windows-functies.

De WireGuard-profielbeheerder bewaart geïmporteerde configuratieprofielen versleuteld. Om verbinding te maken, moet [WireGuard voor Windows](https://www.wireguard.com/install/) zijn geïnstalleerd. De Windows-tunnel werkt systeemwijd volgens `AllowedIPs`; hij is niet beperkt tot de browser. Administratorrechten kunnen nodig zijn. Dit verschilt van Android `VpnService`, dat aan de app is gekoppeld.

## Systeemvereisten en platformverschillen

- Windows 10 of nieuwer.
- x64- of ARM64-processor; gebruik het passende pakket.
- Android gebruikt Mozilla GeckoView; Windows gebruikt Electron en Chromium.
- Android Keystore-biometrie, GeckoView-autofill en app-specifieke Android-VPN-routing zijn geen identieke Windows-functies.
- Electron biedt niet alle Chrome-extensie-API's. Sommige extensiefuncties kunnen zich daarom per platform anders gedragen.

## Ontwikkeling en lokaal bouwen

Vereisten: Windows 10 of nieuwer, Node.js 24 en npm.

```powershell
cd Windows
npm install
npm test
npm start
```

Installers en portable EXE's voor beide architecturen bouwen:

```powershell
npm run dist:win
```

Pakkettypen afzonderlijk bouwen:

```powershell
npm run dist:win:installer
npm run dist:win:portable
```

De gemaakte bestanden worden opgeslagen in `Windows/dist/`. GitHub Actions controleert de syntaxis en unit-tests, bouwt x64 en ARM64 en publiceert de gecontroleerde pakketten in GitHub Releases.

## Broncode en template

- [Windows-app en broncode](../../Windows/README.md)
- [Neutraal Windows-browsertamplet voor eigen projecten](../../Windows%20Template/README.md)
- [Hoofdproject](../../README.nl.md)
- [Android-app](ANDROID-BROWSER.md)
