# Schleim OS 3.23.0 – Firefox-gebaseerde Schleim Browser voor Windows

## Nieuwe Windows-browserengine

- De nieuwe Schleim Browser voor Windows wordt gebouwd als een zelfstandig gebrandmerkte Firefox-sourcefork met de Gecko-engine.
- De actieve Windows-versie gebruikt een native .NET-launcher en vereist geen afzonderlijk geïnstalleerde Firefox.
- De Schleim WebExtension wordt geïntegreerd als Firefox-XPI.
- Afzonderlijke x64- en ARM64-pakketten worden gepubliceerd nadat beide volledige builds en pakketcontroles zijn geslaagd.
- Android blijft als afzonderlijke app Mozilla GeckoView gebruiken.

## Browserfuncties en integratie

- Native Windows-profielbeheer met afzonderlijke Firefox-profielen en gastmodus.
- Native Messaging voor Windows-integratie.
- Gedeelde versleutelde profielback-up en herstel tussen Android en Windows.
- Lokale wachtwoordkluis beschermd met Windows DPAPI.
- WireGuard-profielbeheer; WireGuard for Windows moet afzonderlijk worden geïnstalleerd.
- Firefox-engineversie en bronrevisie worden afzonderlijk van de Schleim OS-versie weergegeven.

## Templates en documentatie

- Nieuw Firefox-gebaseerd Windows-browsertemplate onder `Templates/Windows-Firefox`.
- Het bestaande `Templates/Windows` blijft beschikbaar als expliciet gemarkeerd Electron-template.
- Windows-handleidingen en release-informatie worden aangepast aan de nieuwe architectuur.

## Publicatiestatus

Deze opmerkingen beschrijven de wijzigingen in de ontwikkelbranch en de geplande update. De volledige Firefox-sourcebuilds voor Windows x64 en ARM64 en de installer-/portable-smoketests moeten nog slagen. Er is nog geen Windows-Firefox-download uitgebracht. De vorige Windows 0.2.x-versie blijft een afzonderlijke legacyversie.

## Migratie

- Maak vóór de overstap vanuit Windows 0.2.x in die versie een versleutelde SchleimCloud-back-up.
- Lokale cookies en actieve websitesessies worden niet overgezet.
- Voor herstel op meerdere apparaten is hetzelfde cloudback-upwachtwoord vereist.
