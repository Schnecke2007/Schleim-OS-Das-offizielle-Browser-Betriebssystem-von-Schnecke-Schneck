# Schleim OS 3.22.5 – Firefox Browser-upgrade

Schleim OS 3.22.5 introduceert de nieuwe native Schleim Browser voor Windows. De browser is gebaseerd op Mozilla Firefox 161.0.1 en Gecko.

## Nieuwe native Schleim Browser voor Windows

- **Firefox 161.0.1 / Gecko:** De browserengine is opgenomen in de Windows-browser. Een aparte installatie van Firefox is niet nodig.
- **Bruin Schleim-thema:** Werkbalken, tabbladen, menu's en andere browseronderdelen gebruiken het Schleim-kleurenschema.
- **Schleim OS als startpagina:** Schleim OS wordt geopend bij het starten van de browser en in elk nieuw tabblad.
- **Schleim Account in plaats van Mozilla Account:** Mozilla Accounts en Firefox Sync zijn uitgeschakeld. Het ingebouwde Schleim Account gebruikt GitHub Device Flow. GitHub blijft de externe identiteitsprovider.
- **Versleutelde Schleim Cloud:** Browsergegevens kunnen versleuteld worden opgeslagen, hersteld en handmatig tussen apparaten worden afgestemd. Ondersteunde gegevens zijn bladwijzers, geschiedenis, cookies inclusief Firefox-containers, opgeslagen wachtwoorden en geopende HTTP-/HTTPS-tabbladen.
- **Duidelijke synchronisatiebeperkingen:** Het afstemmen wordt handmatig gestart en is niet realtime. Privévensters, cache, downloads en volledige extensiedatabases worden niet opgenomen. Verwijderingen worden niet naar andere apparaten doorgegeven.

## Windows-downloads en compatibiliteit

De native Firefox-versie in deze release is beschikbaar voor **Windows x64**:

- [Windows x64-installatieprogramma (EXE)](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-x64-Installer.exe)
- [Windows x64-distributie (ZIP)](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-x64.zip)

Een native ARM64-pakket is niet opgenomen in deze release. De eerdere Windows-installatieprogramma's met versienummer voor de Electron-manager worden niet meer als actuele downloads aangeboden.

## Andere platforms

- **Android 0.1.0-alpha34:** De bestaande Android-app blijft beschikbaar.
- **Extension 3.22.1:** De bestaande browserextensie blijft beschikbaar.
- Ook de Android Studio-template, Extension-template en Windows-template blijven beschikbaar.

## Controle en bekende beperkingen

GitHub Actions heeft het native pakket gecontroleerd en de Firefox-uitvoerbare toepassing succesvol gestart met een versiecontrole. Deze automatische controles vervangen geen volledige visuele desktop- en praktijktest op een gewone Windows-pc.

Cloudback-up is een handmatig gestart proces voor back-up en herstel, geen automatische realtime-synchronisatie.

## Technische herkomst

- Firefox-versie: **161.0.1**
- Controle van de native build: [GitHub Actions – build 47690570854](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/actions/runs/47690570854)
- Broncodeversie van de native browser: [commit 7cbae8c293f7e6c9a46623acf7328dcd61006452](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/commit/7cbae8c293f7e6c9a46623acf7328dcd61006452)
