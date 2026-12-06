# Schleim Browser voor Windows

**Versie 0.2.3 – Chromium-gebaseerde Windows-editie**

De Windows-app gebruikt Electron met ingebouwde Chromium. De Android-app blijft onafhankelijk en blijft GeckoView gebruiken.

## Functies

- Tot twaalf gescheiden browserprofielen en een tijdelijke gastmodus
- Tabbladen, navigatie, adres-/zoekbalk, opgeslagen tabbladen, bladwijzers en geschiedenis
- Downloads, contextmenu's, afdrukken, PDF-export, zoeken op pagina, zoom en volledig scherm
- Profielgebonden wachtwoordkluis met Windows DPAPI via Electron safeStorage
- WireGuard VPN-beheer en versleutelde profielsynchronisatie
- Schleim Cloud met het Android-compatibele versleutelde profielformaat
- Chromium Add-on Store met zoeken en categorieën uit de officiële Chrome Web Store
- Compatibele Chromium-extensies installeren vanuit ZIP-bestanden of uitgepakte mappen
- Extensies per profiel inschakelen, uitschakelen en verwijderen
- Windows-standaardbrowserintegratie, meldingen en updatecontrole
- Installer en portable EXE voor Windows x64 en ARM64

## Chromium Add-on Store

Open **Extensies** vanuit het browsermenu. De ingebouwde store biedt zoeken, categorieën, een koppeling naar de officiële Chrome Web Store en beheer van geïnstalleerde extensies.

Import ondersteunt ZIP-pakketten met een \`manifest.json\` in de hoofdmap of een uitgepakte extensiemap. Installatie blijft beperkt tot het geselecteerde browserprofiel.

**Technische beperking:** Electron ondersteunt slechts een deel van de Chrome Extensions-API's en laadt extensies alleen als uitgepakte mappen. Directe CRX-installatie en volledige compatibiliteit met alle Chrome Web Store-extensies worden niet ondersteund. De store is daarom bedoeld om te ontdekken en te zoeken; compatibele ZIP-/map-pakketten kunnen na controle van de rechten worden geïnstalleerd.

## Schleim Cloud

Windows gebruikt hetzelfde cloudbestand als Android:

\`schleim-browser/profile-v1.enc\`

De back-up bevat bladwijzers, geschiedenis, opgeslagen tabbladen, desktopmodus, wachtwoordkluisgegevens en Windows-extensies. Versleuteling gebruikt het gedeelde AES-256-GCM/PBKDF2-formaat. WireGuard-profielen worden afzonderlijk gesynchroniseerd.

Android blijft GeckoView gebruiken. Windows Chromium-extensies kunnen niet automatisch als Android GeckoView-add-ons worden uitgevoerd.

## Bouwen vanuit de broncode

Vanaf de repository-root:

~~~powershell
cd Platforms/Windows
npm install
npm test
npm run dist:win
~~~

Installer- en portable EXE-bestanden worden gemaakt in \`dist/\`. GitHub Actions bouwt Windows x64 en ARM64 afzonderlijk.
