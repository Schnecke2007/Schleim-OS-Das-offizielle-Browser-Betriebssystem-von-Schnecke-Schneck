# Schleim Browser voor Windows

**Ontwikkelstatus – de nieuwe Firefox-fork en downloadpakketten worden gebouwd en gevalideerd.**

Schleim Browser voor Windows gebruikt een zelfstandig gebrandmerkte Firefox-sourcebuild. De start- en profielinterface is een native .NET 10-applicatie. Firefox/Gecko rendert alle browserpagina's en de browserinterface. Electron, Chromium en WebView2 maken geen deel uit van de nieuwe actieve browserruntime.

## Functies

- Lokale profielen, privé-gaststart en toestemming bij de eerste start
- Native Firefox WebExtensions en XPI-add-ons; de Schleim-extensie wordt in de Firefox-sourcebuild geïntegreerd
- GitHub-apparaatverificatie en versleutelde SchleimCloud-profielback-up
- Gedeeld back-upformaat met de Android-app op basis van GeckoView
- Back-up van bladwijzers, geschiedenis, tabbladen en wachtwoorden
- Lokale wachtwoordbeheerder met Windows-DPAPI-bescherming en expliciete acties voor opslaan/invullen
- WireGuard-configuraties importeren, verbinden, verbreken, verwijderen, back-uppen en herstellen
- Registratieoptie als Windows-standaardbrowser en testmelding
- Afzonderlijke weergave van de Firefox-engineversie; Android blijft onafhankelijk GeckoView gebruiken

## Beveiliging

De GitHub-sessie, het cloudwachtwoord, de lokale wachtwoordkluis en WireGuard-configuraties worden door de Native Host met DPAPI beschermd. Back-ups tussen apparaten gebruiken daarnaast PBKDF2-HMAC-SHA256 en AES-256-GCM. Cookies en actieve websitesessies worden niet gesynchroniseerd.

**Overstappen vanaf Windows 0.2.x:** Lokale Electron-profielen worden niet automatisch naar Firefox-profielen gekopieerd. Maak vóór de overstap een versleutelde cloudback-up in de oude versie en herstel deze daarna in de Firefox-fork. Cookies en actieve sessies worden niet meegenomen.

Lokale DPAPI-versleuteling is gekoppeld aan het Windows-gebruikersaccount. Gebruik de versleutelde cloudback-up bij een overstap naar een ander apparaat.

## Build en downloads

De Firefox-broncode is vastgepind op versie **161.0.1**. GitHub Actions bouwt Windows x64- en ARM64-pakketten uit dezelfde bronrevisie. Per architectuur worden een installer (EXE) en een portable ZIP gemaakt.

De release wordt pas gepubliceerd nadat de enginebuilds en de Native Host- en XPI-smoke-tests succesvol zijn. De eerdere Windows-editie 0.2.x blijft een afzonderlijke Electron/Chromium-legacybuild en is niet de nieuwe Firefox-fork.

## Nog open

- volledige sourcebuild en installatie-/portable-validatie op echte x64- en ARM64-apparaten
- end-to-end cloudherstel met de Android-app
- echte WireGuard-tunneltests
- automatische in-app-updates van de Firefox-engine; nieuwe enginebuilds worden voorlopig afzonderlijk gepubliceerd

Android blijft GeckoView gebruiken. De oude Electron-implementatie blijft alleen als inactieve legacycode in de repository staan.
