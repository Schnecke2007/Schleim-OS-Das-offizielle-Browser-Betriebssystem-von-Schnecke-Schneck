# Schleim OS 3.22.6 – Release-opmerkingen

**Gepubliceerd:** 18 december 2026 · **Stabiele release** · geen prerelease  
**Broncode van de native Windows-browser:** `4188a89a7024b8e2a55160b3c1131fe1a504e6a2`

## Native Windows-versie

Schleim Browser voor Windows is gebaseerd op **Mozilla Firefox/Gecko 161.0.1**. De gepubliceerde native versie ondersteunt Windows x64 en bevat de browserengine; een afzonderlijke Firefox-installatie is niet nodig.

- [Windows x64-installatieprogramma (EXE)](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/download/v3.22.6/Schleim-Browser-Windows-x64-Installer.exe)
- [Windows x64 portable EXE](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/download/v3.22.6/Schleim-Browser-Windows-x64-Portable.exe)

Beide startmethoden tonen de voorwaarden van Schnecke Schneck en vereisen toestemming vóór installatie of uitpakken.

### Portable versie

De portable EXE pakt de browser naast zichzelf uit in `Schleim-Browser-Portable`. Het Firefox-profiel staat in de submap `profile`. Verplaats de EXE en browsermap samen. Een afzonderlijke Firefox-installatie is niet nodig.

### Inbegrepen functies

- Schleim OS als startpagina en nieuw-tabbladpagina.
- Bruin browserontwerp.
- Vast beleid voor NextDNS-over-HTTPS.
- Ingebouwd Schleim Account via GitHub Device Flow.
- Mozilla Accounts en Firefox Sync zijn uitgeschakeld.
- Versleutelde profielback-up in het gedeelde Android-compatibele formaat. Back-up en herstel worden handmatig gestart; er is geen realtime synchronisatie.

Het gedeelde Windows-/Android-profiel-formaat ondersteunt bladwijzers, geschiedenis, opgeslagen wachtwoorden, normaal geopende HTTP(S)-tabbladen en ondersteunde profielinstellingen. Cookies, actieve websitesessies, privévensters en volledige Android-XPI-extensiepakketten maken geen deel uit van de gedeelde back-up.

## Ongewijzigd overgenomen onderdelen

De Android-app **0.1.0-alpha34**, de browserextensie en de projectsjablonen zijn overgenomen uit de vorige stabiele release. Deze release bevat geen nieuwe Android-APK.

## CI-controles

GitHub Actions heeft Firefox-broncode-integratie, validatie van native scripts, de Windows x64-build, pakketcreatie en pakketcontrole met succes uitgevoerd. Ook de portable EXE-uitpaktest met profielmap en de start-/versiecontrole van de toepassing zijn geslaagd. Releasebestanden, update-manifest en SHA-256-controlesommen zijn aangemaakt en gecontroleerd.

CI-controles vervangen geen volledige visuele praktijktest op een normale Windows-desktop.

## Bekende beperkingen

- Geen native ARM64-pakket in deze release.
- Cloud-synchronisatie is handmatig en niet realtime.
- Cookies, actieve websitesessies en privévensters worden niet overgedragen.
- De Chromium-extensie wordt niet automatisch in Firefox geïnstalleerd.
- Android Auto en Android Automotive OS worden nog niet ondersteund. Er is geen browser voor in de auto en geen Android Auto-audio-integratie.

## Installatie

1. Download het installatieprogramma of de portable EXE via de [GitHub-releasepagina](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/tag/v3.22.6).
2. Controleer het bestand indien nodig met de [SHA-256-controlesommen](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/download/v3.22.6/Schleim-OS-SHA256SUMS.txt).
3. Lees de getoonde voorwaarden en geef toestemming.
4. Houd bij de portable versie de EXE en de map `Schleim-Browser-Portable` bij elkaar.

[Windows-handleiding](WINDOWS-BROWSER.md) · [Android-handleiding](ANDROID-BROWSER.md) · [Status auto-integratie](AUTO-INTEGRATIE.md)