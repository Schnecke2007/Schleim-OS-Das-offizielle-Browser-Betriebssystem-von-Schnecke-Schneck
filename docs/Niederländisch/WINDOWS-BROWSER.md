# Schleim Browser voor Windows

**Schleim Browser voor Windows 0.2.2** gebruikt de geïnstalleerde **Mozilla Firefox** als daadwerkelijke browserengine. Electron wordt alleen gebruikt voor profielbeheer en de afzonderlijke Schleim-accountvensters. Webpagina's worden weergegeven door een native Firefox-proces, niet door Chromium of een Electron-WebView.

## Vereisten

- Windows x64 of Windows ARM64
- Mozilla Firefox voor Windows moet apart zijn geïnstalleerd. Firefox wordt niet meegeleverd met het Schleim Browser-installatiepakket.
- Optioneel: WireGuard voor Windows voor VPN-functies.

Firefox downloaden: https://www.mozilla.org/firefox/new/

## Windows-pakketten

De GitHub Release-workflow bouwt een installer en portable EXE voor beide architecturen:

| Architectuur | Installer | Portable versie |
|---|---|---|
| Windows x64 | Installer 0.2.2 | Portable EXE 0.2.2 |
| Windows ARM64 | Installer 0.2.2 | Portable EXE 0.2.2 |

Na een geslaagde build worden de pakketten toegevoegd aan [GitHub Releases](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest). Firefox moet al geïnstalleerd zijn.

## Installeren en starten

Installeer Firefox via Mozilla en start daarna Schleim Browser. De manager zoekt Firefox en maakt een eigen profielmap voor het geselecteerde Schleim-profiel. Kies **Firefox openen** om het native Firefox-proces te starten.

Als Firefox niet wordt gevonden, opent de knop **Firefox installeren** de officiële downloadpagina van Mozilla.

## Firefox en add-ons

Schleim Browser start de echte Firefox-desktopbrowser. De gebruikersinterface, webtechnologie en ondersteunde WebExtensions worden dus door Firefox zelf geleverd.

De knop **Mozilla Add-ons** opent https://addons.mozilla.org/firefox/ in Firefox. Installeer en beheer add-ons daar via de native Firefox-functies. Er is geen Chromium-XPI-loader.

De bestaande Chromium-extensie van Schleim OS wordt niet automatisch in Firefox geïnstalleerd. Deze gebruikt Manifest V3-serviceworkers en Chromium-specifieke API's; een Firefox-versie moet afzonderlijk worden aangepast, getest en gepubliceerd.

## Profielen

Elk Schleim-profiel krijgt een eigen Firefox-profielmap in de lokale toepassingsgegevens. Firefox bewaart daar cookies, websitegegevens, bladwijzers, geschiedenis, opgeslagen aanmeldingen, add-ons en instellingen. Schleim-profielen blijven van elkaar gescheiden.

De gastmodus gebruikt een tijdelijk Firefox-profiel. Dit wordt verwijderd nadat het Firefox-proces is beëindigd en de profielvergrendeling is opgeheven.

## Afzonderlijk Schleim-accountvenster

Kies **Schleim-account en back-up** in de manager. Dit is een afzonderlijk desktopvenster en niet de Cloud-pagina die in de Schleim OS-extensie is ingebouwd.

Meld je via GitHub Device Flow aan bij de privérepository schleim-os-cloud. Stel daarna een Schleim Cloud-wachtwoord van minimaal 12 tekens in. Het wachtwoord wordt lokaal beschermd met Windows DPAPI en wordt niet naar GitHub verzonden.

### Gedeelde Android-/Windows-browserback-up

Windows gebruikt nu hetzelfde back-upbestand en dezelfde gegevensindeling als Android: `schleim-browser/profile-v1.enc`. Het ZIP-bestand bevat `profile.json` met gedeelde browserinstellingen, bladwijzers, geschiedenis, geopende tabbladen en opgeslagen Schleim-wachtwoorden. De versleuteling is identiek: AES-256-GCM met PBKDF2-HMAC-SHA256, 180.000 iteraties, 16 bytes salt en 12 bytes IV. Native Firefox-profieldatabases, cookies en interne Firefox-add-ongegevens maken geen deel uit van het Android-gegevensmodel. VPN-profielen blijven afzonderlijk onder `schleim-browser/VPN/Server/*.conf.enc`. De oude Firefox-specifieke back-up `schleim-browser/firefox-profile-v1.enc` wordt niet meer bijgewerkt; bestaande bestanden blijven ongewijzigd.


### VPN-back-up

WireGuard-profielen worden afzonderlijk opgeslagen als versleutelde bestanden onder schleim-browser/VPN/Server/*.conf.enc. Bij het herstellen worden nieuwe profielen geïmporteerd en bestaande profielen met dezelfde naam vervangen door de cloudversie. Actieve tunnels worden eerst verbroken.

### Andere afzonderlijke back-ups

- `schleim-browser/firefox-profile-v1.enc` – een eventueel bestaand oud Windows-Firefox-archief blijft onaangeroerd.
- `schleim-os-backup.json` – instellingen van de Schleim OS-startpagina/extensie blijven apart.

## Windows-instellingen

De actie **Testmelding weergeven** stuurt een Windows-melding via Electron. **Als standaardbrowser instellen** registreert Schleim Browser voor HTTP en HTTPS en opent Windows Standaard-apps. Kies Schleim Browser daar zelf voor beide protocollen. Windows 10/11 vereist deze expliciete bevestiging; de toepassing kan de beveiligde standaardapp-keuze niet stilzwijgend wijzigen. Binnenkomende weblinks worden daarna in Firefox met het eerste/standaard Schleim-profiel geopend.

## Beveiliging

- Gebruik alleen een privérepository van het aangemelde GitHub-account.
- Bewaar het Schleim Cloud-wachtwoord veilig. Zonder dit wachtwoord kunnen versleutelde back-ups niet worden ontsleuteld.
- Firefox hoeft niet te worden afgesloten voor deze gedeelde databack-up. Native Firefox-profielbestanden zijn geen onderdeel van het Android-compatibele archief.
- Windows-pakketten zijn niet ondertekend met een openbaar codeondertekeningscertificaat; SmartScreen kan een waarschuwing tonen.

## Bouwen vanuit de broncode

~~~powershell
cd Platforms/Windows
npm install
npm test
npm run dist:win
~~~
