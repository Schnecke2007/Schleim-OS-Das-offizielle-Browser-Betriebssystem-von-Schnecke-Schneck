# Schleim Browser voor Windows

**Schleim Browser voor Windows 0.2.3** bevat de officiële Mozilla Firefox-desktopruntime in de installer en portable EXE. Firefox start met een eigen Schleim-profiel in een native browservenster en krijgt via `userChrome.css` het Schleim-kleurenschema. Firefox hoeft niet afzonderlijk te worden geïnstalleerd.

Windows gebruikt Firefox Desktop, inclusief native Firefox-WebExtensions en XPI-add-ons. GeckoView blijft de engine van de Android-app.

## Vereisten

- Windows x64 of Windows ARM64
- Geen aparte browserinstallatie vereist
- Optioneel: WireGuard voor Windows voor VPN-functies

## Windows-pakketten

De GitHub Release-workflow bouwt een installer en portable EXE voor beide architecturen:

| Architectuur | Installer | Portable versie |
|---|---|---|
| Windows x64 | Installer 0.2.3 | Portable EXE 0.2.3 |
| Windows ARM64 | Installer 0.2.3 | Portable EXE 0.2.3 |

Na een geslaagde build worden de pakketten toegevoegd aan [GitHub Releases](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest).

## Installeren en starten

Installeer Schleim Browser of start de portable EXE. Bij de eerste start verschijnt de profielkeuze. Na het selecteren van een profiel opent een afzonderlijk Firefox-venster met het gekozen Schleim-profiel. De Firefox-interface krijgt het Schleim-kleurenschema; een afzonderlijke Firefox-installatie is niet vereist.

De build downloadt Firefox van Mozilla, controleert de codehandtekening en doelarchitectuur en voegt de runtime toe aan de installer en portable EXE.

## Engine en extensies

Firefox-extensies worden via de native Firefox-add-onbeheerder geïnstalleerd en beheerd. De bestaande Schleim OS Chromium-extensie is niet automatisch compatibel met Firefox en kan een afzonderlijke Firefox-aanpassing vereisen.

De ingebouwde Schleim OS-extensie wordt geladen uit de meegeleverde resources-map. Als een Electron-versie de extensie niet volledig ondersteunt, blijft het normale browservenster beschikbaar en gebruikt het de gehoste Schleim OS-startpagina.

## Profielen

Elk Schleim-profiel krijgt een eigen persistente Electron-sessie. Cookies, websitegegevens en lokale browsergegevens zijn gescheiden. De gastmodus gebruikt een niet-persistente sessie die wordt verwijderd wanneer het venster wordt gesloten.

Ook het laatste opgeslagen profiel kan worden verwijderd. Het verwijderen van een profiel verwijdert de bijbehorende lokale gegevens.

## Schleim-account en cloud

Open **Schleim-account** via het browsermenu. Het afzonderlijke accountvenster ondersteunt GitHub Device Flow voor de privérepository `schleim-os-cloud`, een lokaal via Windows DPAPI beschermd cloudwachtwoord en gedeelde Android-/Windows-back-ups.

De gedeelde back-up staat op `schleim-browser/profile-v1.enc`. Deze bevat `profile.json` met browserinstellingen, bladwijzers, geschiedenis, geopende tabbladen en opgeslagen Schleim-wachtwoorden. De versleuteling gebruikt AES-256-GCM en PBKDF2-HMAC-SHA256 met 180.000 iteraties. Native Firefox-profieldatabases, cookies en Firefox-exclusieve add-ongegevens maken geen deel uit van dit formaat. WireGuard-profielen worden afzonderlijk versleuteld.

## DNS-opmerking

Elk Firefox-profiel krijgt dezelfde DNS-over-HTTPS-configuratie als de Android-app (`network.trr.mode = 3`). Het vaste resolver-eindpunt wordt niet in de browserinterface getoond. Deze instelling geldt alleen voor Firefox en wijzigt de Windows-systeem-DNS niet.

## Windows-instellingen

Een testmelding kan via het browsermenu worden geactiveerd. De standaardbrowserregistratie opent Windows Standaard-apps; selecteer daar Schleim Browser voor HTTP en HTTPS. Windows vereist deze expliciete bevestiging.

## Beveiliging

- Gebruik alleen een privérepository van het aangemelde GitHub-account.
- Bewaar het Schleim Cloud-wachtwoord veilig.
- Windows-pakketten zijn mogelijk niet ondertekend met een openbaar codeondertekeningscertificaat en kunnen een SmartScreen-waarschuwing tonen.

## Bouwen vanuit de broncode

~~~powershell
cd Platforms/Windows
npm install
npm test
npm run dist:win
~~~
