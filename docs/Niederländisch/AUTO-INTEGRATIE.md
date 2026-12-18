# Auto-integratie: Android Auto en Android Automotive OS

**Status: 18 december 2026 · Schleim OS 3.22.6**

> **Belangrijk: autofuncties zijn niet beschikbaar in Schleim OS 3.22.6.** De huidige Android-app is een smartphonebrowser. Er is nog geen Android Auto-media-integratie of Android Automotive OS-browser aanwezig. Deze handleiding beschrijft de gecontroleerde platformstatus en de eisen voor een toekomstige implementatie. Dit is geen installatiehandleiding voor een bestaande auto-app.

## 1. Status van Schleim OS

| Platform | Status in 3.22.6 |
|---|---|
| Android-smartphone | Zelfstandige GeckoView-browser, APK Alpha 34 |
| Android Auto | Geen Schleim OS-app of audio-integratie uitgebracht |
| Android Automotive OS | Geen Schleim Browser-build, voertuiggoedkeuring of parkeerblokkering geïmplementeerd |

Er is momenteel geen download die je in een auto kunt installeren of in Android Auto kunt activeren. Er is ook geen specifiek voertuigmodel getest met Schleim Browser.

## 2. Android Auto en Android Automotive OS zijn verschillend

### Android Auto

Android Auto projecteert geselecteerde functies van smartphone-apps op het voertuigd display. De app draait in principe op de telefoon. Google staat alleen bepaalde app-categorieën en interfaces toe die voor gebruik in de auto zijn ontworpen.

**Een algemene webbrowser is geen ondersteunde Android Auto-appcategorie.** Vanaf Android 15 kan Android Auto bepaalde uitdrukkelijk ondersteunde geparkeerde appcategorieën rechtstreeks op het autoscherm uitvoeren. De browsercategorie hoort daar uitdrukkelijk niet bij. Android Auto sluit een geparkeerde app zodra voertuigbeweging wordt gedetecteerd. Audio-/media-apps vormen een aparte categorie en kunnen ook tijdens het rijden audio afspelen. Schleim Browser mag daarom niet worden vermomd als media-app. Een volledige adresbalk, tabbladen, vrij webbrowsen en vrije tekstinvoer mogen niet via een zelfgebouwde Android Auto-interface worden aangeboden.

Een toekomstige Schleim OS-begeleidende modus is uitsluitend gepland als echte audio-app, bijvoorbeeld om opgeslagen artikelen voor te lezen. Daarvoor is een Android-mediaarchitectuur nodig met `MediaBrowserService` of `MediaLibraryService` en `MediaSession`. Weergave, wachtrij, metadata en voertuigbediening moeten voldoen aan de regels en kwaliteitseisen voor media-apps. Deze integratie is nog niet geïmplementeerd.

### Android Automotive OS (AAOS)

Android Automotive OS is een op Android gebaseerd infotainmentsysteem dat rechtstreeks in het voertuig draait. Een AAOS-app wordt op het voertuigsysteem geïnstalleerd; het is geen projectie van de smartphone-app.

Google vermeldt browsers als een aparte categorie voor geparkeerde apps op Android Automotive OS. Deze browsercategorie bevindt zich momenteel in bèta en geldt niet voor Android Auto. Een toekomstige Schleim Browser-build voor deze categorie moet onder andere een geëxporteerde Activity-ingang met `android.intent.category.APP_BROWSER` declareren en voldoen aan de eisen voor geparkeerde apps.

Beschikbaarheid in Google Play is afhankelijk van het toepasselijke bèta-/early-accessprogramma en de goedkeuringsstatus. Dat een APK technisch kan worden geïnstalleerd, betekent niet automatisch dat een voertuig of een openbare Play-track de app accepteert.

## 3. Veiligheidslogica voor een toekomstige AAOS-browser

De volledige browser mag alleen bruikbaar zijn wanneer het voertuigsysteem dit toestaat. De app mag de parkeerstatus niet afleiden uit snelheid, GPS, de versnellingsstand of verstreken tijd.

De geplande implementatie moet de officiële voertuig-UX-interface gebruiken:

- `CarUxRestrictionsManager`: haalt de actuele afleidingsbeperkingen van het voertuig op en maakt het mogelijk wijzigingen te volgen.
- `CarUxRestrictions`: bevat de beperkingsstatus die door het voertuigsysteem wordt geleverd.
- `isRequiresDistractionOptimization()`: geeft aan of de huidige situatie alleen afleidingsgeoptimaliseerde activiteiten toestaat.

**Gepland gedrag:**

1. Bij het starten en bij elke statuswijziging leest de app de actuele UX-status uit het voertuigsysteem.
2. Wanneer afleidingsoptimalisatie niet vereist is, kan de browserinterface in de parkeerstand worden vrijgegeven.
3. Zodra afleidingsbeperkingen actief zijn, wordt de volledige browserinterface onmiddellijk geblokkeerd. Adresbalk, tekstinvoer, navigatie, tabbladen, bladwijzers, downloads en alle andere interactieve browserfuncties zijn dan niet beschikbaar.
4. Een beperking van het besturingssysteem mag niet worden opgeheven door een app-instelling of een eigen snelheidstest.
5. De app mag de browseractiviteit niet markeren met `distractionOptimized=true` om gebruik tijdens het rijden af te dwingen.
6. Nadat het voertuigsysteem opnieuw toegang verleent, kan de app de vorige sessie herstellen wanneer de profielstatus nog beschikbaar is.

Waar het voertuigplatform dit toestaat, moet het blokkeringsbericht uitleggen dat browsergebruik tijdens het rijden om veiligheidsredenen niet beschikbaar is. Een eigen bericht mag een native veiligheidsbeperking niet verbergen of omzeilen.

## 4. Privacy op gedeelde voertuigschermen

Een voertuig kan door meerdere personen worden gebruikt. Een toekomstige AAOS-build mag daarom geen persoonlijke browserinformatie zonder controle tonen.

Minimaal zijn de volgende maatregelen nodig:

- Profielontgrendeling met geschikte gebruikersauthenticatie.
- Geen automatische weergave van opgeslagen wachtwoorden of betaalgegevens zonder profieltoestemming.
- Duidelijke toestemming voordat persoonlijke browsergegevens naar het voertuig worden overgebracht of daar worden opgeslagen.
- Scheiding tussen het voertuigprofiel en het smartphoneprofiel.
- Geen overdracht van cookies, actieve websitesessies of geheime tokens zonder een expliciet beoordeeld en veilig mechanisme.

## 5. Autofabrikanten en voertuigplatforms

De naam van een fabrikant of de aanduiding “Google built-in” is niet voldoende om compatibiliteit met een Android-app vast te stellen. Het daadwerkelijke besturingssysteem in het specifieke voertuig, de versie, Play Store-beschikbaarheid, markt, goedkeuring door de fabrikant en de ondersteunde appcategorie zijn allemaal van belang.

### Polestar

Polestar heeft officieel de Vivaldi-browser voor de Polestar 2 met Android Automotive OS aangekondigd. Later beschreef Polestar ook de introductie van Chrome, aanvankelijk in bèta en uitdrukkelijk bedoeld voor gebruik wanneer het voertuig geparkeerd staat. Dit laat zien dat browsers op bepaalde AAOS-voertuigen mogelijk zijn. Het is geen goedkeuring of compatibiliteitsverklaring voor Schleim Browser.

- [Polestar: Vivaldi-browser voor Polestar 2 (22 dec 2021)](https://investors.polestar.com/news-releases/news-release-details/polestar-brings-vivaldi-web-browser-polestar-2)
- [Polestar: Chrome en browsen in de auto (CES 2024)](https://www.polestar.com/global/news/what-polestar-did-at-ces-2024/)

### Volvo

Volvo documenteert Android Automotive OS met Google-diensten in voertuigen en modelgeneraties, waaronder de introductie in de elektrische XC40 en de latere uitbreiding naar andere modellen. Dat betekent niet dat elk Volvo-model, elk modeljaar en elke markt de Android Automotive-browsercategorie of een browser van derden ondersteunt.

- [Volvo: Android-infotainment met ingebouwde Google-functies (9 okt 2019)](https://www.volvocars.com/intl/media/press-releases/45E5CBD77D1A95FD/)
- [Volvo: samenwerking met Google en Android Automotive (21 mei 2025)](https://www.volvocars.com/intl/media/press-releases/D82A543235AC4F26/)

### Mercedes-Benz

Mercedes-Benz mag niet algemeen worden aangemerkt als een Android Automotive OS-voertuig. Mercedes-Benz beschrijft MB.OS als het eigen besturingssysteem voor voertuigen. De samenwerking met Google omvat onder andere kaart- en AI-functies, maar maakt MB.OS niet tot Android Automotive OS. Oudere MBUX-versies hadden in bepaalde voertuigen en uitvoeringen een browser; beschikbaarheid en blokkeringsgedrag zijn voertuigspecifiek.

- [Mercedes-Benz: eigen MB.OS en samenwerking met Google (22 feb 2023)](https://group.mercedes-benz.com/company/news/mercedes-benz-and-google.html)
- [Mercedes-Benz: MB.OS in de nieuwe CLA](https://media.mercedes-benz.com/en/press-kit/512dd185-9ea7-49cb-89b5-c24a2be1b257/article/864f744f-0589-41e3-ad39-bc20c057ec4d)
- [Mercedes-Benz MBUX-handleiding – browser afhankelijk van uitvoering; weergave geblokkeerd tijdens het rijden](https://www.mbusa.com/content/dam/mb-nafta/us/owners/manuals/2021/Operators/MY21_GLB%20SUV_OM.pdf#page=259)

**Geen van deze fabrikantreferenties bevestigt compatibiliteit met Schleim Browser.** Controleer voor uitspraken over een specifiek voertuig afzonderlijk het model, modeljaar, de infotainmentversie, het land en de manier waarop apps worden geïnstalleerd.

## 6. Geplande technische implementatie

Voor publicatie moeten minimaal de volgende werkzaamheden zijn afgerond:

1. AAOS-productvariant of afzonderlijk voertuigartefact op basis van de bestaande GeckoView-app.
2. Officiële browsercategorie in het manifest en naleving van de kwaliteitsregels voor geparkeerde apps.
3. Registratie en betrouwbare observatie van `CarUxRestrictionsManager`.
4. Onmiddellijke blokkering van alle browserinteracties wanneer UX-beperkingen actief worden.
5. Veilig hervatten van de vorige sessie nadat het voertuig opnieuw geparkeerd gebruik toestaat.
6. Beschermde toegang tot persoonlijke profielen, wachtwoorden en betaalgegevens.
7. Afzonderlijke Android Auto-audiomodus met MediaSession en MediaBrowser-/MediaLibrary-service; geen browserinterface.
8. Tests op AAOS-emulators, Android Auto Desktop Head Unit en compatibele echte hardware.
9. Controle van de actuele Google Play-bèta- en early-accessvereisten voordat distributie buiten interne tests plaatsvindt.

Dit is een ontwikkelplan en geen beschrijving van bestaande functies.

## 7. Test- en goedkeuringschecklist

Voor een toekomstige release moeten minimaal de volgende punten worden gedocumenteerd en getest:

- Installatie en starten op een geschikte AAOS-emulator.
- Browsernavigatie, tabbladen, bladwijzers en profielbeheer wanneer parkeren is toegestaan.
- Wijzigingen in de UX-status tijdens een open browsersessie.
- Onmiddellijke blokkering van alle browserbediening wanneer beperkingen actief zijn.
- Geen ontgrendeling op basis van GPS-, snelheids- of versnellingsstandschattingen.
- Hervatten nadat het voertuig opnieuw toestemming geeft.
- Behoud van geopende tabbladen zonder gevoelige gegevens bloot te stellen.
- Android Auto-audio, wachtrij, voorlezen, pauzeren/hervatten en voertuigbediening.
- Gedrag zonder aanmelding, zonder netwerk en bij verbroken verbindingen.
- Google Play-kwaliteits- en bèta-goedkeuringen.

## 8. Officiële technische bronnen

- [Android for Cars – overzicht](https://developer.android.com/training/cars)
- [Android Auto](https://developer.android.com/training/cars/platforms/android-auto)
- [Geparkeerde apps voor Android Auto en Android Automotive OS](https://developer.android.com/training/cars/parked)
- [Browsers voor Android Automotive OS](https://developer.android.com/training/cars/parked/browser)
- [Android Automotive OS](https://developer.android.com/training/cars/parked/automotive-os)
- [Kwaliteitsrichtlijnen voor auto-apps](https://developer.android.com/docs/quality-guidelines/car-app-quality)
- [Media-apps voor auto's: MediaBrowserService/MediaLibraryService en MediaSession](https://developer.android.com/training/cars/media)
- [CarUxRestrictions API](https://developer.android.com/reference/android/car/drivingstate/CarUxRestrictions)
- [Android for Cars parked-apps developerskill](https://github.com/android/skills/tree/main/cars/android-for-cars-parked-apps)

---

[Terug naar documentatieoverzicht](../README.md) · [Android-handleiding](ANDROID-BROWSER.md)
