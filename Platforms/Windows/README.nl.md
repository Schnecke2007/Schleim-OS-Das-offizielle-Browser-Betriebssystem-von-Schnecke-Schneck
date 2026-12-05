# Schleim Browser voor Windows

**Versie 0.2.3 – meegeleverde Mozilla Firefox-runtime**

Schleim Browser voor Windows gebruikt de officiële Mozilla Firefox-desktopruntime die rechtstreeks wordt meegeleverd in de installer en portable EXE. Firefox start met een eigen Schleim-profiel in een native browservenster. De Firefox-interface krijgt het Schleim-kleurenschema en de eigen merkstijl via `userChrome.css`. **Firefox hoeft niet afzonderlijk te worden geïnstalleerd.**

Windows gebruikt de volledige Firefox-desktopruntime. GeckoView blijft de engine van de Android-app. De Windows-editie ondersteunt Firefox-WebExtensions en XPI-add-ons via de native extensiebeheerder van Firefox.

## Vereisten

- Windows x64 of Windows ARM64
- Er is geen aparte browserinstallatie nodig.
- Optioneel: WireGuard voor Windows voor VPN-tunnelfuncties.

## Functies

- Afzonderlijke Schleim-profielen met de meegeleverde Mozilla Firefox-desktopruntime
- Maximaal twaalf gescheiden gebruikersprofielen en een tijdelijk gastprofiel
- Tabbladen, navigatie, adres-/zoekbalk, opgeslagen tabbladen, bladwijzers, geschiedenis en downloads
- Afzonderlijke Firefox-profielmappen per gebruikersprofiel, inclusief cookies en websitegegevens
- Wachtwoordbeheer lokaal versleuteld via Windows DPAPI / Electron safeStorage
- Native Firefox-WebExtensions en XPI-add-ons via de extensiebeheerder van Firefox
- Afzonderlijk Schleim-accountvenster met GitHub Device Flow en privécloudback-up
- Gedeelde Android-/Windows-back-up voor instellingen, bladwijzers, geschiedenis, tabbladen en opgeslagen Schleim-wachtwoorden
- Versleutelde WireGuard-profielback-up
- Windows-testmelding en registratie als HTTP-/HTTPS-standaardbrowser
- Installer en portable EXE voor x64 en ARM64

## Engine en extensies

De Windows-build downloadt Firefox rechtstreeks van Mozilla. De download wordt gecontroleerd op een geldige Mozilla-codehandtekening, in een tijdelijke buildmap geïnstalleerd en op de doelarchitectuur gecontroleerd. De ongewijzigde Firefox-runtime wordt daarna met Schleim Browser meegeleverd. Tijdens gebruik start de meegeleverde `firefox.exe` met een eigen Firefox-profiel.

De Windows-editie gebruikt Firefox Desktop en ondersteunt de native add-onbeheerder. Installeer en beheer Firefox-extensies via de officiële [Mozilla Add-ons-catalogus](https://addons.mozilla.org/firefox/). GeckoView blijft exclusief voor de Android-app. De bestaande Schleim OS Chromium-extensie is niet automatisch compatibel met Firefox; de API's en het manifest moeten afzonderlijk worden gecontroleerd en aangepast.

## Profielen en gastmodus

Elk profiel gebruikt een eigen Firefox-profielmap. Cookies, websitegegevens, add-ons en Firefox-instellingen blijven gescheiden. De gastmodus start een tijdelijk privé Firefox-profiel; de tijdelijke gegevens worden verwijderd na afloop van de sessie of bij de volgende start van de app.

Ook het laatste opgeslagen profiel kan worden verwijderd. Een bevestiging legt uit dat de bijbehorende lokale profielgegevens worden verwijderd.

## Schleim-account en cloud

Open **Schleim-account** via het browsermenu. Het afzonderlijke accountvenster ondersteunt:

1. Aanmelden bij de privérepository `schleim-os-cloud` via de officiële GitHub Device Flow.
2. Instellen van een Schleim Cloud-wachtwoord (minimaal 12 tekens). Het wachtwoord wordt lokaal beschermd via Windows DPAPI en niet naar GitHub verzonden.
3. Back-up en herstel van het gedeelde Android-/Windows-browserprofiel.
4. Afzonderlijke versleutelde back-up en herstel van lokale WireGuard-profielen.

Windows gebruikt het gedeelde Android-back-upformaat op `schleim-browser/profile-v1.enc`. Het ZIP-archief bevat `profile.json` en is versleuteld met AES-256-GCM en PBKDF2-HMAC-SHA256 (180.000 iteraties). Native Firefox-profieldatabases en Firefox-cookies maken geen deel uit van dit gedeelde gegevensformaat.

## DNS-opmerking

Elk Firefox-profiel krijgt dezelfde versleutelde DNS-configuratie als de Android-app. Firefox gebruikt `network.trr.mode = 3` en het vaste DNS-over-HTTPS-eindpunt. De providernaam wordt niet in de browserinterface getoond. Deze instelling geldt alleen voor Firefox en wijzigt de Windows-systeem-DNS niet.

## Windows-instellingen

Onder **Instellingen** kun je een Windows-testmelding sturen. **Als standaardbrowser instellen** registreert Schleim Browser voor HTTP en HTTPS en opent Windows Standaard-apps. Selecteer Schleim Browser voor beide protocollen. Windows 10/11 vereist deze expliciete bevestiging.

## Windows-pakketten

De release-workflow maakt installer- en portable-EXE-pakketten voor x64 en ARM64. De volledige Firefox-desktopruntime is als applicatiebron in beide pakketten ingebed. Electron wordt gebruikt voor profielkeuze, instellingen en het Schleim-accountvenster; webpagina's worden door Firefox weergegeven.

Na een geslaagde build worden de pakketten toegevoegd aan [GitHub Releases](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest).

## Bouwen vanuit de broncode

```powershell
cd Platforms/Windows
.\scripts\prepare-firefox.ps1 -Architecture x64
npm install
npm test
npm run dist:win
```

Installer- en portable-EXE's worden in `dist/` geplaatst. GitHub Actions bouwt x64 en ARM64 afzonderlijk.
