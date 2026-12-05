# Schleim Browser voor Windows

**Schleim Browser voor Windows 0.2.3** toont websites in het eigen Schleim Browser-venster. De webweergave gebruikt de Chromium-engine die met Electron wordt gebundeld. Firefox of Chrome hoeft niet apart te worden geïnstalleerd.

GeckoView is een inbedding van Gecko voor Android-apps en wordt niet als Windows-engine gebruikt. Firefox-exclusieve extensies zijn niet automatisch compatibel met Chromium/Electron.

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

Installeer Schleim Browser of start de portable EXE. Bij de eerste start verschijnt de profielkeuze. Na het selecteren van een profiel opent het eigen Schleim Browser-venster. Er wordt geen extern Firefox-venster gestart.

De Chromium-engine wordt met het Electron-pakket meegeleverd. Een extra browserinstallatie is niet nodig.

## Engine en extensies

De Windows-editie gebruikt Electron met de meegeleverde Chromium-webengine. Mozilla GeckoView is Android-specifiek en wordt hier niet gebruikt. Firefox-exclusieve XPI-add-ons kunnen niet ongewijzigd worden geladen. De app ondersteunt Chromium-compatibele extensies met Manifest V2/V3 voor zover de API's door Electron worden ondersteund.

De ingebouwde Schleim OS-extensie wordt geladen uit de meegeleverde resources-map. Als een Electron-versie de extensie niet volledig ondersteunt, blijft het normale browservenster beschikbaar en gebruikt het de gehoste Schleim OS-startpagina.

## Profielen

Elk Schleim-profiel krijgt een eigen persistente Electron-sessie. Cookies, websitegegevens en lokale browsergegevens zijn gescheiden. De gastmodus gebruikt een niet-persistente sessie die wordt verwijderd wanneer het venster wordt gesloten.

Ook het laatste opgeslagen profiel kan worden verwijderd. Het verwijderen van een profiel verwijdert de bijbehorende lokale gegevens.

## Schleim-account en cloud

Open **Schleim-account** via het browsermenu. Het afzonderlijke accountvenster ondersteunt GitHub Device Flow voor de privérepository `schleim-os-cloud`, een lokaal via Windows DPAPI beschermd cloudwachtwoord en gedeelde Android-/Windows-back-ups.

De gedeelde back-up staat op `schleim-browser/profile-v1.enc`. Deze bevat `profile.json` met browserinstellingen, bladwijzers, geschiedenis, geopende tabbladen en opgeslagen Schleim-wachtwoorden. De versleuteling gebruikt AES-256-GCM en PBKDF2-HMAC-SHA256 met 180.000 iteraties. Native Firefox-profieldatabases, cookies en Firefox-exclusieve add-ongegevens maken geen deel uit van dit formaat. WireGuard-profielen worden afzonderlijk versleuteld.

## DNS-opmerking

De eerdere Firefox-specifieke DNS-instellingen worden niet door de Chromium-engine gebruikt. De Windows-editie stelt geen systeembreed DNS-beleid in en gebruikt momenteel de DNS-resolver die door Windows is geconfigureerd. Een geïsoleerde NextDNS DoH-integratie voor de Chromium-engine moet afzonderlijk worden ontwikkeld en getest.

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
