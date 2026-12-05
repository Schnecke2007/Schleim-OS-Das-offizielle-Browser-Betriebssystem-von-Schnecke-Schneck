# Schleim Browser voor Windows

**Ontwikkelstatus – de Firefox-fork, installer en portable pakketten worden via GitHub Actions gebouwd.**

De Windows-editie gebruikt een native .NET 10-launcher en een zelfstandig gebrandmerkte Firefox-sourcebuild. Webpagina's, tabbladen, add-ons en browserinterface draaien in Firefox/Gecko. De actieve Windows-runtime gebruikt geen Electron, Chromium of WebView2.

## Architectuur

- **Windows:** Firefox Desktop gebouwd uit Mozilla-broncode met eigen Schleim-branding en Gecko-engine
- **Native interface:** .NET-profielbeheer; Firefox levert tabbladen, adresbalk, add-onbeheer en browserinterface
- **Native Messaging:** afzonderlijk Windows-proces voor GitHub-account, cloud, wachtwoordbeheer en WireGuard
- **Android:** de bestaande Android-app blijft GeckoView gebruiken en wordt afzonderlijk gebouwd/bijgewerkt
- **Engineversie:** wordt uit `firefox-runtime.json` gelezen en afzonderlijk van de Schleim Extension-versie getoond

## Geïmplementeerde functies

- Maximaal twaalf lokale browserprofielen met afzonderlijke Firefox-profielmappen
- Tijdelijke privé-gaststart
- Toestemming bij de eerste start; bij weigering wordt de browser gesloten. Er vindt geen automatische zelfde-installatie plaats.
- Eigen productbranding en een Schleim-thema dat in Firefox wordt ingebouwd
- Native Firefox WebExtensions/XPI-add-ons; de Schleim WebExtension wordt onder `distribution/extensions` meegeleverd
- GitHub-apparaatverificatie en toegang tot de privé-Schleim-Cloudrepository
- Gedeelde platformonafhankelijke profielback-up met PBKDF2-HMAC-SHA256 en AES-256-GCM
- Back-up van bladwijzers, geschiedenis en tabbladen; Firefox-bladwijzers worden in een Android-compatibel formaat geëxporteerd
- Lokaal wachtwoordbeheer met DPAPI-versleuteling en expliciete acties voor opslaan/invullen op websites
- WireGuard-configuraties importeren, versleuteld opslaan, verbinden, verbreken, verwijderen, back-uppen en herstellen
- Registratie als Windows-standaardbrowseroptie; de definitieve keuze gebeurt in Windows-instellingen
- Testmelding via het Windows-systeemvak
- Portable gegevensmap onder `Data`

## Beveiliging en privacy

GitHub-toegangstokens, het cloudwachtwoord, lokale wachtwoorden en WireGuard-configuraties worden door de Windows Native Host met DPAPI versleuteld. Back-ups tussen apparaten worden bovendien met het gedeelde cloudwachtwoord versleuteld. Gebruik op alle apparaten hetzelfde wachtwoord.

De lokale DPAPI-opslag is gekoppeld aan het Windows-gebruikersaccount. Gebruik de versleutelde cloudback-up bij een overstap naar een ander apparaat. Cookies, actieve websitesessies en geheimen van het besturingssysteem worden niet gesynchroniseerd.

## Firefox-broncode en build

- Upstream: https://github.com/mozilla-firefox/firefox
- Vastgepinde Firefox-versie: **161.0.1**
- Bronrevisie: zie `firefox-fork/source-revision.txt`
- Licentie- en third-partyvermeldingen worden aan de runtime toegevoegd
- MozillaBuild: 4.2.1
- Windows x64 en ARM64 worden als aparte doelen vanaf een Windows-x64-buildhost gebouwd

Lokale build op Windows 10/11 x64:

```powershell
# Broncode ophalen, Schleim-branding toepassen en mozconfig instellen:
.\Platforms\Windows\firefox-fork\prepare-source.ps1 -Architecture x64

# MozillaBuild-bootstrap, de juiste Rust-/Windows App SDK-toolchain,
# de Firefox-sourcebuild en het verpakken uitvoeren:
.\Platforms\Windows\firefox-fork\build-on-mozillabuild.ps1 -Architecture x64
```

Voer voor ARM64 beide opdrachten uit met `-Architecture arm64`. Het buildscript start MozillaBuild zelf, voert de niet-interactieve Firefox-bootstrap uit en downloadt de Windows App SDK-toolchain voor de gekozen doelarchitectuur. Een afzonderlijke interactieve bootstrapstap is niet nodig.

De GitHub Actions-pipeline maakt per architectuur:
- een Windows-installer voor één gebruiker (EXE)
- een portable ZIP met Firefox-runtime, Schleim-XPI, Native Host en launcher

Een volledige Firefox-sourcebuild vereist veel meer schijfruimte en bouwtijd dan een gewone .NET-compile. De release wordt pas gepubliceerd nadat beide builds en smoke-tests succesvol zijn.

## CI-validatie

De snelle Windows-CI compileert Native Host en launcher voor x64 en ARM64 en controleert de JavaScript-syntaxis van de Firefox-extensie. De volledige releasepipeline bouwt ook Firefox zelf, controleert het laden van de XPI in een headless test en test het Native Messaging-protocol.

## Nog niet als release bewezen

- volledige Firefox-sourcebuilds voor beide architecturen
- installatie en start van installer en portable pakket op echte x64- en ARM64-apparaten
- end-to-end profielherstel tussen de echte Android-app en de Windows-fork
- WireGuard-tunnelwerking met een echte Windows WireGuard-installatie
- Firefox-add-onwerking op gangbare websites en alle bestaande Schleim OS-webapps

Automatische in-app-updates voor de Firefox-engine zijn nog niet actief. De engineversie wordt afzonderlijk getoond; nieuwe enginebuilds worden als aparte Firefox-fork-releases gepubliceerd. De oude Electron-implementatie blijft als inactieve legacycode in de repository staan en wordt niet in de nieuwe Windows-distributie opgenomen.
