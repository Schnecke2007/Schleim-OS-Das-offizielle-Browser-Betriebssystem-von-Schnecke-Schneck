# Windows-browser – Schleim Browser

De Windows-editie gebruikt Electron met ingebouwde Chromium. Android blijft een afzonderlijke GeckoView-app.

Windows biedt tot twaalf gescheiden profielen, gastmodus, tabbladen, bladwijzers, geschiedenis, downloads, wachtwoordkluis, WireGuard-beheer, versleutelde Schleim Cloud-back-up/herstel, desktop-/mobiele weergave, meldingen en Windows-standaardbrowserintegratie.

## Chromium Add-on Store

Open **Extensies** vanuit het browsermenu. De ingebouwde store biedt zoeken en categorieën voor de officiële Chrome Web Store, ZIP-/uitgepakte-mapimport en profielgebonden extensiebeheer.

Electron ondersteunt slechts een deel van de Chrome Extensions-API's en laadt uitgepakte extensies, geen CRX-pakketten. De winkel is daarom bedoeld om te ontdekken en te zoeken; installeerbare add-ons moeten compatibel zijn en als ZIP met een root-\`manifest.json\` of als uitgepakte map worden aangeleverd. Controleer de rechten voordat je installeert.

Android blijft GeckoView gebruiken en voert geen Windows Chromium-extensies uit. Gedeelde browsergegevens en versleutelde cloudback-ups blijven compatibel waar de profielformaten overlappen.

## Bouwen

~~~powershell
cd Platforms/Windows
npm install
npm test
npm run dist:win
~~~
