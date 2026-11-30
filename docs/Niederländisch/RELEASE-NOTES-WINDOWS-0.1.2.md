# Schleim Browser voor Windows 0.1.2

**Builddatum:** 30 november 2026  
**Laatst geslaagde build:** [GitHub Actions – build #103 (run 46436915151)](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/actions/runs/46436915151)  
**Status:** Geslaagd voor Windows x64 en ARM64

## Windows-pakketten

De laatst afgeronde CI-build #103 heeft beide architectuurjobs succesvol afgerond. Een nieuwere run, build #114, wordt momenteel uitgevoerd: [bekijk de actuele run](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/actions/runs/46441638254). De resultaten zijn nog niet beschikbaar.

- Windows x64 – installer en portable EXE
- Windows ARM64 – installer en portable EXE

JavaScript-syntaxcontrole, Windows-browser-unit-tests, packaging en EXE-verificatie zijn geslaagd. Beide ZIP-artefacten zijn op 30 november 2026 gemaakt en beschikbaar tot 30 december 2026.

## Wijzigingen en oplossingen

- Windows Browser 0.1.2 met de gedeelde Schleim OS-extension en een desktopgerichte Electron-/Chromium-interface.
- Tab-URL's worden genormaliseerd voordat ze worden opgeslagen.
- Niet-ondersteunde webschema's zoals `javascript:` worden als zoektekst behandeld en niet uitgevoerd.
- Profielgebonden wachtwoordkluis met Windows `safeStorage`/DPAPI: handmatig opslaan, tonen, kopiëren en verwijderen.
- Versleuteld WireGuard-profielbeheer met import van een lokaal `.conf`-bestand.
- Verbinden en verbreken via de geïnstalleerde WireGuard voor Windows-service; administratorrechten kunnen nodig zijn.
- CI controleert installer- en portable-EXE-uitvoer voor x64 en ARM64.

## Bekende beperkingen

Dit is een geslaagde CI-build, maar nog geen permanente GitHub-release. Vóór een openbare release moeten de pakketten op echte Windows-hardware worden getest. De bestanden zijn niet ondertekend met een openbaar codeondertekeningscertificaat; Windows SmartScreen kan daarom een waarschuwing tonen.

De Windows-wachtwoordkluis ondersteunt handmatig opslaan, tonen, kopiëren en verwijderen, maar biedt geen GeckoView-autofill of Android-schermvergrendeling. De Windows-WireGuard-tunnel routeert systeemwijd volgens `AllowedIPs` en is niet beperkt tot de browser-app. Android Keystore en Android `VpnService` zijn platformspecifieke integraties en zijn niet één-op-één overgezet.

## Download

Open de [geslaagde build #103](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/actions/runs/46436915151) en download onder **Artifacts** het ZIP-bestand voor jouw architectuur. Elk ZIP-bestand bevat een installer en een portable EXE.

## Geverifieerde status

De geslaagde build #103 is gebaseerd op commit `7c6e229` van 30 november 2026. De nieuwere branch-status wordt gecontroleerd in build #114; deze run is nog niet afgerond. Beide Windows-architectuurjobs van build #103 zijn afgerond en geslaagd.
