# Schleim Browser – Windows-app

Schleim Browser voor Windows is de desktopversie van het gedeelde Schleim OS-project. De app laadt dezelfde oorspronkelijke extensie uit `extension/` als de Android-app. De Windows-interface is aangepast voor muis, toetsenbord, grote schermen en meerdere browservensters.

## Windows-builds

De GitHub Actions-workflow **Build Schleim Browser for Windows** maakt voor elke architectuur twee afzonderlijke EXE-bestanden:

| Architectuur | Installer | Portable versie |
|---|---|---|
| x64 | `Schleim-Browser-Windows-0.1.2-x64-Installer.exe` | `Schleim-Browser-Windows-0.1.2-x64-Portable.exe` |
| ARM64 | `Schleim-Browser-Windows-0.1.2-arm64-Installer.exe` | `Schleim-Browser-Windows-0.1.2-arm64-Portable.exe` |

**Laatst geslaagde build:** 0.1.2, build #103 voor x64 en ARM64. Beide jobs slaagden voor syntaxcontrole, unit-tests, packaging en EXE-verificatie. [Open geslaagde build #103](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/actions/runs/46436915151). [Nieuwere de actuele workflow-run](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/actions/workflows/windows-browser.yml). De ZIP-artefacten van #103 bevatten een installer en portable EXE en zijn beschikbaar tot 30 december 2026. Dit zijn CI-artefacten, geen permanente release.

## Installatie

**Installer:** Download het ZIP-bestand voor x64 of ARM64, pak het uit en start het bestand met de toevoeging **Installer**. Kies de installatiemap en start Schleim Browser daarna via het Startmenu of de bureaubladsnelkoppeling.

**Portable EXE:** Download en pak het ZIP-bestand voor je architectuur uit. Start daarna het bestand met de toevoeging **Portable**. Installatie is niet nodig.

De EXE-bestanden zijn momenteel niet ondertekend met een openbaar codeondertekeningscertificaat. Windows SmartScreen kan daarom bij de eerste start een waarschuwing tonen. Controleer of het bestand uit de officiële GitHub-repository komt voordat je het uitvoert.

## Eerste start en profielen

Bij de eerste start verschijnt de profielkeuze. Je kunt een profiel maken, een bestaand profiel openen, aanmelden via **Met Schleim-account aanmelden** of als gast verdergaan.

Elk opgeslagen profiel heeft een eigen Chromium-sessie met aparte cookies, websitegegevens en extensieopslag. Bladwijzers, geschiedenis en opgeslagen tabbladen worden lokaal per profiel bewaard. Er kunnen maximaal twaalf profielen worden beheerd. Voor het verwijderen van een profiel is bevestiging nodig; daarna worden ook de lokale browsergegevens verwijderd.

De gastmodus gebruikt een tijdelijke sessie die niet op schijf wordt opgeslagen. Gastcookies, websiteopslag, tabbladen, bladwijzers en geschiedenis worden niet als permanent profiel bewaard en verdwijnen wanneer het venster wordt gesloten.

## Browserfuncties

- tabbladen wisselen, sluiten en herstellen
- adresbalk met zoeken op internet, terug, vooruit, vernieuwen en startpagina
- bladwijzers en geschiedenis per profiel
- downloads met het Windows-opslagvenster en de optie om de map te openen
- contextmenu's voor links, afbeeldingen en geselecteerde tekst
- afdrukken via het Windows-afdrukvenster en opslaan als PDF
- zoeken op de pagina, zoom en volledig scherm
- de gedeelde Schleim OS-extensie met startpagina, Store, personalisatie, Schleim-account en foto-/videocloud, voor zover Electron de extensie-API's ondersteunt

Sneltoetsen: **Ctrl+T** (nieuw tabblad), **Ctrl+W** (tabblad sluiten), **Ctrl+F** (zoeken op pagina), **Ctrl+D** (bladwijzer), **Ctrl+J** (downloads), **Ctrl+0** (zoom herstellen), **F5** (vernieuwen).

## Schleim-account en synchronisatie

Gebruik voor de gedeelde Schleim OS-instellingenback-up op Windows en Android hetzelfde GitHub-account en dezelfde profielnaam. Het standaardprofiel `Standard` behoudt het bestaande back-uppad. Andere profielen gebruiken een genormaliseerde profielnaammap in de privérepository `schleim-os-cloud`.

Schleim OS-instellingen worden bewust opgeslagen en hersteld via Schleim-account. Dit is geen live-synchronisatie van elke geopende pagina. Bladwijzers, geschiedenis en lokale tabbladen in deze Windows-versie blijven voorlopig op het apparaat. Websitecookies en actieve websitesessies worden niet onversleuteld naar de cloudback-up geüpload.

## Verschillen met de Android-app

Beide apps gebruiken dezelfde Schleim OS-extensie, maar niet dezelfde browserengine: Android gebruikt Mozilla GeckoView en Windows gebruikt Electron met Chromium. Niet alle browserfuncties zijn daarom identiek.

- **Wachtwoordmanager:** Windows bewaart logins per profiel met Electron `safeStorage` (Windows DPAPI). Items kunnen handmatig worden opgeslagen, bekeken, gekopieerd en verwijderd. Android-schermvergrendeling en GeckoView-autofill/automatisch opslaan zijn niet inbegrepen.
- **WireGuard VPN:** Geïmporteerde `.conf`-profielen worden met Windows-veilige opslag versleuteld. [WireGuard voor Windows](https://www.wireguard.com/install/) moet geïnstalleerd zijn. De tunnelservice kan administratorrechten vereisen. Anders dan Android `VpnService` is de Windows-tunnel systeemwijd en routeert deze volgens `AllowedIPs`; dit is geen VPN die alleen de browser-app gebruikt.
- **Schleim-account:** De browserwerkbalk opent de gedeelde accountpagina van de Schleim OS-extension. Android heeft daarnaast native accountsynchronisatie in Instellingen; aanmelden en lokale tokenopslag blijven platformgebonden.
- De Windows-browser gebruikt Windows-bestandsvensters, Windows-afdrukfuncties en een desktopgerichte tab- en werkbalk.
- Electron ondersteunt niet elke Chrome-extensie-API. Vooral native messaging, offscreen-documenten en achtergrondfuncties voor media kunnen anders werken.

De Windows-app is dus een gedeelde desktopversie van de Schleim OS-interface, maar nog geen volledige 1-op-1-portering van alle Android-systeemintegraties.

## Ontwikkeling en lokaal bouwen

Vereisten: Node.js 24 en npm.

```powershell
cd windows-browser
npm install
npm test
npm start
```

Beide Windows-pakketten lokaal bouwen:

```powershell
npm run dist:win
```

De doelen afzonderlijk bouwen:

```powershell
npm run dist:win:installer
npm run dist:win:portable
```

De bestanden worden opgeslagen in `windows-browser/dist/`. GitHub Actions controleert de JavaScript-syntaxis, voert de unit-tests uit en bouwt beide doelen voor x64 en ARM64.

[Hoofdproject](../../README.nl.md) · [Android-app](ANDROID-BROWSER.md) · [GitHub-project](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck)
