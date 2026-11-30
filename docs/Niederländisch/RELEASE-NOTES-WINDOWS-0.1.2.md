# Schleim Browser voor Windows 0.1.2

**Builddatum:** 30 november 2026  
**Build:** [GitHub Actions 46424293958](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/actions/runs/46424293958)

## Windows-pakketten

De CI-build is succesvol afgerond voor Windows x64 en ARM64. Elke architectuur heeft een installer en portable EXE. Syntaxcontrole, unit-tests, packaging en EXE-verificatie zijn geslaagd. Artefacten zijn beschikbaar tot 30 december 2026.

## Wijzigingen

- Windows Browser 0.1.2 met bijgewerkte profiel- en browserbasis.
- Tab-URL's worden genormaliseerd voordat ze worden opgeslagen.
- Niet-ondersteunde schema's zoals `javascript:` worden als zoektekst behandeld en niet uitgevoerd.
- CI controleert installer- en portable-EXE-uitvoer voor x64 en ARM64.

## Beperkingen

Dit is een CI-artefact, geen permanente GitHub-release. Test op echte Windows-hardware en controleer codeondertekening/SmartScreen vóór openbare release. Android Keystore, Android-wachtwoordmanager en WireGuard/VpnService zijn nog niet volledig als native Windows-modules overgezet.

[Download x64- en ARM64-artefacten van de geslaagde build](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/actions/runs/46424293958).

## Windows-modules in de huidige branch

- Profielgebonden wachtwoordkluis met Windows `safeStorage`/DPAPI: handmatig opslaan, tonen, kopiëren en verwijderen.
- Versleuteld WireGuard-profielbeheer met import van een lokaal `.conf`-bestand.
- Verbinden/verbinding verbreken via de geïnstalleerde WireGuard voor Windows-service; administratorrechten kunnen nodig zijn.
- De gedeelde Schleim-accountknop opent de oorspronkelijke accountpagina van de extension.

Deze modules zijn toegevoegd aan de huidige branch en worden in de volgende CI-run gecontroleerd. Windows-VPN-routing is systeemwijd volgens `AllowedIPs`, niet beperkt tot de browser-app. Wachtwoord-autofill en Android-schermvergrendeling zijn niet inbegrepen.
