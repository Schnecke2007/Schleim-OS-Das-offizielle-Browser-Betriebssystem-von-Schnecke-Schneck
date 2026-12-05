# Schleim Browser voor Windows

**Ontwikkelstatus – nog geen nieuwe Windows-release**

Schleim Browser voor Windows wordt omgebouwd naar een zelfstandig gebrandmerkte Firefox-sourcebuild. De start- en profielinterface is een native .NET 10 Windows Forms-applicatie. Deze start Firefox als afzonderlijk programma. Firefox/Gecko rendert de webpagina's. Electron, Chromium en WebView2 maken geen deel uit van het nieuwe actieve Windows-pakket.

## Architectuur

- Windows: native .NET-launcher plus Firefox-sourcebuild
- Android: GeckoView blijft ongewijzigd
- Productnaam, teksten en pictogrammen worden gebouwd vanuit de Schleim-brandingconfiguratie
- Firefox-extensies worden via de native Firefox-add-onbeheerder beheerd. De bestaande Schleim OS Chromium-extensie moet eerst afzonderlijk worden aangepast en getest.
- Firefox-broncode wordt gebruikt onder MPL 2.0; het distributiepakket documenteert de bronrevisie en licentievermeldingen.

## Aanwezige bouwstenen

- Lokale profielen aanmaken, selecteren en verwijderen
- Afzonderlijke Firefox-profielmappen
- Tijdelijke privé-gaststart
- Toestemmingsdialoog bij de eerste start
- Schleim-kleurenthema voor Firefox via `userChrome.css`

## Nog niet gereed

SchleimCloud-aanmelding en synchronisatie, gedeelde Android-/Windows-back-up, wachtwoordbeheerder, WireGuard, registratie als Windows-standaardbrowser, meldingen en installer-/portable-pakketten zijn nog niet naar de native launcher gemigreerd of volledig getest.

De oude Electron-bestanden blijven tijdelijk als inactieve legacy-broncode in de repository staan. De actieve pakketdefinitie gebruikt ze niet meer. De vorige automatische releaseworkflow is uitgeschakeld.

## Build

Mozilla ondersteunt Windows x64 als buildhost en Windows x64/ARM64 als doelarchitecturen. Ook het ARM64-doel moet op een geschikte x64-host worden gebouwd. Vereist zijn Windows 10/11 x64, MozillaBuild, Git, Python, de .NET 10 SDK en minimaal 40 GB vrije schijfruimte.

Voer vanuit de repository-root in PowerShell uit:

```powershell
.PlatformsWindowsirefox-forkprepare-source.ps1 -Architecture x64
# of:
.PlatformsWindowsirefox-forkprepare-source.ps1 -Architecture arm64
```

Voer daarna de Firefox-build uit vanuit de MozillaBuild-shell:

```bash
./Platforms/Windows/firefox-fork/build-firefox.sh x64
# of:
./Platforms/Windows/firefox-fork/build-firefox.sh arm64
```

Compileer de native launcher nadat Firefox is klaargezet:

```powershell
dotnet publish .PlatformsWindowsNativeLauncherSchleimBrowser.Launcher.csproj -c Release -r win-x64 --self-contained true -o .PlatformsWindowsdistd
dotnet publish .PlatformsWindowsNativeLauncherSchleimBrowser.Launcher.csproj -c Release -r win-arm64 --self-contained true -o .PlatformsWindowsdistarm64
```

## Release-status

CI compileert momenteel de native launcher voor x64 en ARM64. De volledige Firefox-engine wordt nog niet gebouwd en er worden geen goedgekeurde installers gemaakt. De Windows-release blijft uitgeschakeld totdat sourcebuilds, extensies, profielen, installatie, portable modus en MPL-compliance succesvol zijn getest.
