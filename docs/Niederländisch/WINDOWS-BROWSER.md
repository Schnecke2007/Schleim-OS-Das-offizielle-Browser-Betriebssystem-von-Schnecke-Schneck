# Schleim Browser voor Windows

**Schleim OS 3.22.6 – native Firefox-/Gecko-browser voor Windows x64.**

Schleim Browser is gebaseerd op Mozilla Firefox 161.0.1. De Gecko-browserengine is inbegrepen; Firefox hoeft niet afzonderlijk te worden geïnstalleerd.

## Downloads

- [Windows x64-installatieprogramma (EXE)](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-x64-Installer.exe)
- [Windows x64 portable (EXE)](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-x64-Portable.exe)
- [Schleim OS-releases](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest)

## Installatie en portable gebruik

Het installatieprogramma toont vóór de installatie de officiële algemene voorwaarden van Schnecke Schneck. Acceptatie is verplicht; stille installatie zonder toestemming wordt geblokkeerd.

De portable EXE toont de voorwaarden ook bij de eerste start. Na acceptatie pakt de EXE de browser uit in een naastgelegen map met de naam `Schleim-Browser-Portable`. Het portable Firefox-profiel staat in de submap `profile`. Bij dezelfde build worden de programmabestanden niet opnieuw uitgepakt. Een nieuwere build werkt de browserbestanden bij en behoudt het bestaande profiel.

Verplaats de EXE en de map `Schleim-Browser-Portable` samen om de portable browser te verplaatsen. Een afzonderlijke Firefox-installatie is niet nodig.

## Browserfuncties

- Native Mozilla Firefox-/Gecko-engine.
- Bruin browserontwerp op basis van `#251205`, zonder licht/donker-schakelaar.
- Schleim OS opent bij het starten van de browser en in elk nieuw tabblad.
- Mozilla Accounts en Firefox Sync zijn uitgeschakeld.
- Schleim Account gebruikt GitHub Device Flow voor externe aanmelding.
- NextDNS-over-HTTPS is vastgelegd met een vergrendeld enterprisebeleid en kan niet via de browserinterface worden gewijzigd.
- Het ingebouwde juridische gedeelte bevat de aangeleverde Duitse, Engelse en Nederlandse juridische teksten.

## Schleim Account en gedeelde back-up

Windows gebruikt hetzelfde versleutelde back-uppad `schleim-browser/profile-v1.enc` en hetzelfde gedeelde profielindeling als Android. De versleuteling gebruikt AES-256-GCM en PBKDF2-HMAC-SHA256 met 180.000 iteraties.

Ondersteunde gegevens zijn bladwijzers, geschiedenis (tot 5.000 items), opgeslagen wachtwoorden, normaal geopende HTTP(S)-tabbladen en ondersteunde profielinstellingen. Het cloudwachtwoord moet op elk apparaat door de gebruiker worden ingevoerd en wordt niet opgeslagen.

Afstemming wordt handmatig gestart en is geen realtime-synchronisatie. Websitecookies, actieve websitesessies, privévensters en volledige Firefox-profieldatabases maken geen deel uit van de gedeelde Windows-/Android-back-up. Privévensters, cache en downloads worden niet overgedragen.

## Bekende beperkingen

CI controleert het pakket en start het Firefox-programma om de versie te bevestigen. Dit vervangt geen volledige visuele desktop- en praktijktest op een normale Windows-pc. Windows-bestanden zijn niet ondertekend met een openbaar codeondertekeningscertificaat; SmartScreen kan een waarschuwing tonen.
