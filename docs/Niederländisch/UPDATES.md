# Schleim OS bijwerken

Het updatecentrum in Schleim OS downloadt de oorspronkelijke Extension rechtstreeks uit de nieuwste [GitHub-release](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest). Je hoeft de Releases-pagina niet zelf te openen om de download te starten.

## Windows-Firefox-fork

De nieuwe Schleim Browser voor Windows is gebaseerd op een zelfstandig gebrandmerkte Firefox-sourcefork met Gecko. Hij wordt gepubliceerd als volledig pakket met de geïntegreerde Schleim-XPI, native launcher en Native Host voor Windows x64 en ARM64. Android blijft GeckoView gebruiken. **Er wordt geen download aangeboden totdat de volledige sourcebuilds en pakketcontroles zijn geslaagd.** De vorige Windows 0.2.x-versie blijft een legacyversie. Lees de [release-opmerkingen van Schleim OS 3.23.0](RELEASE-NOTES-3.23.0.md) voor meer informatie.

## De update downloaden

1. Open **Instellingen → Schleim OS bijwerken** in Schleim OS.
2. Kies **Controleren op updates**.
3. Is er een nieuwere versie beschikbaar? Kies dan **Oorspronkelijke Extension-ZIP downloaden**.
4. De browser downloadt **Schleim-OS-Extension.zip** rechtstreeks uit de nieuwste release. Je kunt ook [de oorspronkelijke Extension rechtstreeks via Releases downloaden](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-OS-Extension.zip).

## De update in je browser installeren

1. **Pak het ZIP-bestand niet uit.** Laat het archief ongewijzigd.
2. Open het extensiebeheer van een browser die lokale ZIP-extensies kan importeren.
3. Schakel zo nodig Ontwikkelaarsmodus in.
4. Kies **+ (from .zip/.crx/.user.js)** of de vergelijkbare importoptie van je browser.
5. Selecteer het gedownloade bestand **Schleim-OS-Extension.zip**.
6. Bevestig de import of update in je browser.

Schleim OS start de download voor je. Om veiligheidsredenen wordt de installatie niet automatisch uitgevoerd: je moet de ZIP-import en de bevestiging in de browser zelf starten.

## Browserondersteuning

Deze handleiding zonder uitpakken geldt voor browsers waarvan het extensiebeheer lokale ZIP-import aanbiedt. De gewone Google Chrome voor Android ondersteunt geen extensies. Desktop-Chrome biedt geen rechtstreekse ZIP-import; **Uitgepakte extensie laden** laadt een map. Een browser zonder ZIP-import kan de ZIP niet via deze methode installeren.

## Belangrijke opmerkingen

- Alle producten lezen hun versies en downloadadressen uit het gedeelde [`Updates/manifest.json`](../../Updates/manifest.json). De releaseworkflow werkt de catalogus en controlesommen bij.
- Verhoog vóór een nieuwe release van de oorspronkelijke Extension het versienummer in `extension/manifest.json` en voeg bijpassende release-opmerkingen toe.
- Het updatecentrum downloadt alleen het openbare ZIP-bestand van de oorspronkelijke Extension. Het ontvangt geen GitHub-aanmeldgegevens.
- De browserbevestiging blijft handmatig. Alleen het downloaden van de ZIP installeert de update niet.
- Als je Schleim OS volledig verwijdert en lokale instellingen verliest, kun je die herstellen vanuit je privécloudback-up via **Instellingen → Schleim-account**.

[GitHub-Releases-pagina](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest) · [Installatiehandleiding](INSTALLATIE.md) · [Eenvoudige taal](../Leichte-Sprache/Niederländisch/UPDATES.md)

## De Android-app bijwerken

Schleim Browser controleert bij het starten automatisch op updates. Je kunt de controle ook openen via **Browsermenu → Instellingen → Controleren op updates**. Als er een update beschikbaar is, download je eerst de APK via het updatevenster. Kies daarna **Oude app verwijderen** en bevestig de melding van Android. Installeer vervolgens de gedownloade APK vanuit de map Downloads.

De release-APK gebruikt de standaard Android-debugondertekening. De sleutel kan per build veranderen. Een directe update is daarom niet gegarandeerd. Maak vóór het verwijderen indien mogelijk een versleutelde profielback-up via **Browsermenu → Instellingen → Schleim-account**. Na de herinstallatie kun je deze herstellen met hetzelfde GitHub-account en je back-upwachtwoord. Zonder back-up kunnen de geschiedenis, opgeslagen tabbladen en andere lokale appgegevens verloren gaan.

## De Windows-app bijwerken

De Windows-browser controleert bij het starten en daarna ongeveer elke zes uur automatisch de gedeelde updatecatalogus. Als er een nieuwere versie voor jouw architectuur beschikbaar is, kun je het installatiebestand op de GitHub-Releases-pagina openen. De browser installeert de update niet op de achtergrond. Download de Windows-installer en voer deze uit; je profielen blijven beschikbaar. Kies de ARM64-installer voor Windows op ARM of de x64-installer voor de meeste Intel- en AMD-pc's. De portable versie wordt niet automatisch vervangen en moet afzonderlijk worden gedownload.

