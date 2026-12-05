# Schleim Browser voor Windows

**Versie 0.2.3 – zelfstandig browservenster met ingebouwde webengine**

Schleim Browser voor Windows opent websites in zijn eigen browservenster met de bruine Schleim-interface, tabbladen, adresbalk, bladwijzerbalk en profielbeheer. Webpagina's gebruiken de Chromium-engine die met Electron in de Windows-pakketten wordt meegeleverd. **Firefox of Chrome hoeft niet apart te worden geïnstalleerd.**

GeckoView is de Android-inbedding van Gecko en wordt niet als Windows-engine gebruikt. Firefox-add-ons die afhankelijk zijn van exclusieve Firefox-API's zijn daarom niet automatisch compatibel.

## Vereisten

- Windows x64 of Windows ARM64
- Er is geen aparte browserinstallatie nodig.
- Optioneel: WireGuard voor Windows voor VPN-tunnelfuncties.

## Functies

- Zelfstandig Schleim Browser-venster met de meegeleverde Chromium-webengine
- Maximaal twaalf gescheiden gebruikersprofielen en een tijdelijk gastprofiel
- Tabbladen, navigatie, adres-/zoekbalk, opgeslagen tabbladen, bladwijzers, geschiedenis en downloads
- Afzonderlijke Chromium-sessies per profiel, inclusief cookies en websitegegevens
- Wachtwoordbeheer lokaal versleuteld via Windows DPAPI / Electron safeStorage
- Chromium-compatibele extensies (Manifest V2/V3), geïmporteerd als extensiemap of compatibel pakket
- Afzonderlijk Schleim-accountvenster met GitHub Device Flow en privécloudback-up
- Gedeelde Android-/Windows-back-up voor instellingen, bladwijzers, geschiedenis, tabbladen en opgeslagen Schleim-wachtwoorden
- Versleutelde WireGuard-profielback-up
- Windows-testmelding en registratie als HTTP-/HTTPS-standaardbrowser
- Installer en portable EXE voor x64 en ARM64

## Engine en extensies

De Windows-app gebruikt de Chromium-webengine die met Electron wordt gebundeld. Webpagina's worden direct in het Schleim Browser-venster weergegeven; de app start niet langer een extern Firefox-proces.

De Windows-editie gebruikt geen GeckoView. Mozilla GeckoView is bedoeld voor Android-apps. Firefox-exclusieve XPI-add-ons kunnen niet ongewijzigd als Windows-browserextensies worden gebruikt. Installeer alleen extensies die compatibel zijn met Chromium en Electron. De bestaande Schleim OS Chromium-extensie kan als ingebouwde extensie worden geladen voor zover de API's door de Electron-versie worden ondersteund.

## Profielen en gastmodus

Elk profiel gebruikt een eigen persistente Electron-sessie en lokale gegevensmap. Cookies, websitegegevens en browsergegevens zijn per profiel gescheiden. De gastmodus gebruikt een niet-persistente sessie en wordt verwijderd wanneer het venster wordt gesloten.

Ook het laatste opgeslagen profiel kan worden verwijderd. Een bevestiging legt uit dat de bijbehorende lokale profielgegevens worden verwijderd.

## Schleim-account en cloud

Open **Schleim-account** via het browsermenu. Het afzonderlijke accountvenster ondersteunt:

1. Aanmelden bij de privérepository `schleim-os-cloud` via de officiële GitHub Device Flow.
2. Instellen van een Schleim Cloud-wachtwoord (minimaal 12 tekens). Het wachtwoord wordt lokaal beschermd via Windows DPAPI en niet naar GitHub verzonden.
3. Back-up en herstel van het gedeelde Android-/Windows-browserprofiel.
4. Afzonderlijke versleutelde back-up en herstel van lokale WireGuard-profielen.

Windows gebruikt het gedeelde Android-back-upformaat op `schleim-browser/profile-v1.enc`. Het ZIP-archief bevat `profile.json` en is versleuteld met AES-256-GCM en PBKDF2-HMAC-SHA256 (180.000 iteraties). Native Firefox-profieldatabases en Firefox-cookies maken geen deel uit van dit gedeelde gegevensformaat.

## DNS-opmerking

De vroegere Firefox-specifieke DNS-instellingen worden niet door de Chromium-engine gebruikt. Deze Windows-editie past geen systeembreed DNS-beleid toe. De webengine gebruikt momenteel de DNS-resolutie van Windows. Een app-geïsoleerde NextDNS DoH-integratie moet afzonderlijk worden gebouwd en getest.

## Windows-instellingen

Onder **Instellingen** kun je een Windows-testmelding sturen. **Als standaardbrowser instellen** registreert Schleim Browser voor HTTP en HTTPS en opent Windows Standaard-apps. Selecteer Schleim Browser voor beide protocollen. Windows 10/11 vereist deze expliciete bevestiging.

## Windows-pakketten

De release-workflow maakt installer- en portable-EXE-pakketten voor x64 en ARM64. De webengine wordt met de Electron-app meegeleverd; een extra browserinstallatie is niet nodig.

Na een geslaagde build worden de pakketten toegevoegd aan [GitHub Releases](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest).

## Bouwen vanuit de broncode

```powershell
cd Platforms/Windows
npm install
npm test
npm run dist:win
```

Installer- en portable-EXE's worden in `dist/` geplaatst. GitHub Actions bouwt x64 en ARM64 afzonderlijk.
