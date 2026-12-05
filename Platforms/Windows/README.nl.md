# Schleim Browser voor Windows

**Ontwikkelstatus – nog geen releasebuild**

De Windows-editie wordt omgebouwd naar een zelfstandig gebrandmerkte Firefox-sourcebuild. De actieve startinterface is een native .NET 10 Windows Forms-applicatie. Deze start de meegeleverde Firefox-desktopruntime als afzonderlijk proces. Webpagina's en de browserinterface draaien dus in Firefox zelf, niet in Electron, Chromium of WebView2.

**Belangrijk:** De native launcher en de configuratie voor de Firefox-sourcebuild staan in de repository. Een volledige Firefox-sourcebuild voor x64 en ARM64, de pakketintegratie en end-to-endtests zijn nog niet aangetoond. Er is daarom nog geen nieuwe Windows-installer of portable release beschikbaar.

## Huidige architectuur

- **Windows:** native .NET-launcher plus zelfstandig gebrandmerkte Firefox-sourcebuild (Gecko)
- **Android:** de bestaande Android-app blijft GeckoView gebruiken
- **Branding:** de productnaam “Schleim Browser”, eigen merkbestanden en het Schleim-kleurenschema
- **Extensies:** Firefox Desktop levert de eigen WebExtension/add-onbeheerder. De bestaande Schleim OS Chromium-extensie is niet automatisch compatibel met Firefox en moet afzonderlijk worden gecontroleerd en aangepast.
- **Licentie:** Firefox-broncode valt onder MPL 2.0; distributiepakketten moeten licentievermeldingen en de overeenkomstige bronrevisie documenteren.

## Reeds aanwezige bouwstenen

- Native profielbeheer met afzonderlijke lokale Firefox-profielmappen
- Profielen aanmaken en verwijderen, ook het laatste profiel
- Tijdelijke privé-gaststart met opruiming achteraf
- Eerste-starttoestemming voor het Schleim-ontwerp; bij weigering wordt de launcher gesloten. Er vindt geen automatische zelfde-installatie plaats.
- Vastgepinde Mozilla Firefox-bronrevisie
- Eigen Firefox-brandingconfiguratie, productteksten en pictogramgenerator
- Schleim-kleurenthema voor de native Firefox-browserinterface
- Afzonderlijke buildconfiguraties voor Windows x64 en Windows ARM64
- Windows-CI compileert de native launcher voor beide doelarchitecturen. De volledige Firefox-engine wordt nog niet gebouwd.

## Nog niet gemigreerd of getest

De voormalige Windows-Electron-functies zijn niet automatisch overgezet naar de native launcher. Onder meer deze onderdelen moeten nog worden gemigreerd:

- Schleim-account, GitHub Device Flow en SchleimCloud-synchronisatie/herstel
- Gedeelde Android-/Windows-back-up
- Lokale wachtwoordbeheerder en Windows DPAPI-integratie
- WireGuard-profielbeheer en VPN-besturing
- Registratie als HTTP-/HTTPS-standaardbrowser en Windows-meldingen
- Volledige installer- en portable-pakketten
- Compatibiliteit van de Schleim OS-extensie met Firefox Desktop en GeckoView

Oude Electron-bronbestanden blijven tijdelijk als niet-actieve code in de repository staan. Het actieve Windows-pakket en de nieuwe Windows-CI gebruiken ze niet. De oude automatische Windows-releaseworkflow is uitgeschakeld, zodat niet per ongeluk een Chromium-pakket als nieuwe fork wordt gepubliceerd.

## Buildvereisten

Mozilla documenteert Windows x64 als ondersteunde Windows-buildhost. Windows x64 en Windows ARM64 zijn Firefox-doelarchitecturen; beide doelen moeten vanaf een geschikte x64-host worden gebouwd. Mozilla noemt minimaal 40 GB vrije schijfruimte en adviseert 8 GB RAM of meer.

- Windows 10/11 x64
- MozillaBuild volgens de [officiële Firefox Windows-buildhandleiding](https://firefox-source-docs.mozilla.org/setup/windows_build.html)
- Git en Python
- .NET 10 SDK
- Voldoende vrije schijfruimte voor de volledige Firefox-sourcebuild

## Firefox-sourcebuild voorbereiden

Voer vanuit de repository-root in PowerShell uit:

```powershell
./Platforms/Windows/firefox-fork/prepare-source.ps1 -Architecture x64
# Voor ARM64:
./Platforms/Windows/firefox-fork/prepare-source.ps1 -Architecture arm64
```

Open daarna de MozillaBuild-shell, ga naar de voorbereide Firefox-sourcemap en stel eerst de Mozilla-buildtoolchain in:

```bash
./mach bootstrap
```

Kies Firefox voor Desktop in de interactieve setup en bekijk de licentievoorwaarden. Ga terug naar de repository-root en start daarna:

```bash
./Platforms/Windows/firefox-fork/build-firefox.sh x64
# of:
./Platforms/Windows/firefox-fork/build-firefox.sh arm64
```

Het script voert `mach configure`, `mach build` en `mach package` uit en plaatst de Firefox-runtime daarna onder `Platforms/Windows/vendor/firefox`. De vastgepinde Mozilla-bronrevisie staat in `firefox-fork/source-revision.txt`.

## Native launcher compileren

Na het klaarzetten van de Firefox-runtime:

```powershell
dotnet publish ./Platforms/Windows/NativeLauncher/SchleimBrowser.Launcher.csproj -c Release -r win-x64 --self-contained true -o ./Platforms/Windows/dist/x64
dotnet publish ./Platforms/Windows/NativeLauncher/SchleimBrowser.Launcher.csproj -c Release -r win-arm64 --self-contained true -o ./Platforms/Windows/dist/arm64
```

De launcher verwacht de Firefox-runtime in een submap `Firefox` naast `SchleimBrowser.exe`. Het project kopieert de runtime die bij de Runtime Identifier hoort uit `Platforms/Windows/vendor/firefox/win-x64` of `Platforms/Windows/vendor/firefox/win-arm64`.

## Validatie en release

De huidige CI controleert de native launcher voor x64 en ARM64 en voert de bestaande Node-helpertests uit. Deze bewijst nog geen succesvolle Firefox-sourcebuild of volledige browserdistributie. De Windows-releaseworkflow blijft daarom bewust uitgeschakeld totdat beide engine-doelen, extensies, profielen, installatie, portable modus en MPL-vermeldingen zijn getest.
