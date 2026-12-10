# Schleim Browser voor Windows

**Native Windows-x64-versie op basis van Mozilla Firefox 161.0.1 / Gecko.** De browserengine is inbegrepen; een afzonderlijke Firefox-installatie is niet nodig.

## Downloads

- [Windows x64-installatieprogramma (EXE)](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-x64-Installer.exe)
- [Windows x64 portable (EXE)](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-x64-Portable.exe)
- [Windows-handleiding](../../docs/Niederländisch/WINDOWS-BROWSER.md)
- [Nieuwste releases](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest)

## Installatieprogramma

Het installatieprogramma toont vóór de installatie de algemene voorwaarden van Schnecke Schneck. De installatie kan pas doorgaan nadat de gebruiker deze uitdrukkelijk heeft geaccepteerd. Stille installaties zonder toestemming worden geblokkeerd.

## Portable EXE

De portable EXE toont de voorwaarden ook bij de eerste start. Na acceptatie pakt het programma de browser uit in een map naast de EXE met de naam `Schleim-Browser-Portable`. Het Firefox-profiel wordt opgeslagen in de submap `profile`. Bij volgende starts wordt dezelfde map gebruikt; een nieuwere build werkt de programmabestanden bij en behoudt het bestaande profiel.

Verplaats de EXE en de map `Schleim-Browser-Portable` samen om de portable browser te verplaatsen. Een afzonderlijke Firefox-installatie is niet nodig.

## Browserfuncties

- Vergrendelde NextDNS-over-HTTPS-configuratie.
- Bruin Schleim-thema zonder licht/donker-schakelaar.
- Schleim OS als startpagina en nieuw-tabbladpagina.
- Ingebouwd Schleim Account met GitHub Device Flow.
- Versleutelde, handmatig gestarte browserback-up met het Android-compatibele profielindeling.

Cloudafstemming is geen automatische realtime-synchronisatie. Ondersteunde profielgegevens en back-upbeperkingen staan in de [Windows-handleiding](../../docs/Niederländisch/WINDOWS-BROWSER.md).

## Technische opmerkingen

De native versie wordt in eerste instantie voor Windows x64 gebouwd. De Windows-bestanden zijn niet ondertekend met een openbaar codeondertekeningscertificaat; Windows SmartScreen kan daarom een waarschuwing tonen.
