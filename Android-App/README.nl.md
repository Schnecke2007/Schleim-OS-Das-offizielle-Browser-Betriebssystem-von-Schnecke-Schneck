# Android-app – Android Studio-sjabloon

Deze map bevat de handleiding en generator voor het neutrale Android Studio-project. Het volledige ZIP-pakket wordt tijdens de grote Schleim OS-release samengesteld uit het actuele Android-project en de Extension.

## Download

In de nieuwste GitHub-release staat **Schleim-Browser-Android-Studio-Template.zip**. Pak het archief uit en open de projectmap **Android-App Template** in Android Studio.

## Plaatsaanduidingen en aanpassing

De sjabloon staat los van de productieversie van Schleim Browser. Binnen de sjabloon zijn persoonlijke en projectspecifieke gegevens vervangen door neutrale waarden, waaronder de appnaam, application-ID, GitHub-repository, website, contactgegevens en Extension-ID. De productie-app en de gewone Extension buiten deze sjabloonmap worden hierdoor niet gewijzigd.

Pas vóór je eigen build ten minste het volgende aan:

1. app/build.gradle.kts: namespace, applicationId en versienummer.
2. app/src/main/AndroidManifest.xml: appnaam en benodigde machtigingen.
3. app/src/main/java/com/example/yourbrowser/: pakketdeclaratie en Android-logica.
4. app/src/main/assets/extension/: je eigen WebExtension en het manifest.
5. GitHub-, website- en contactplaatsaanduidingen in de Extension-bestanden.
6. App-pictogram en ondertekening voor je eigen publicatie.

## Vereisten

- Android Studio met Android SDK Platform 36
- JDK 17
- Gradle 8.13 / Android Gradle Plugin 8.13.2
- Kotlin Gradle Plugin 2.3.0
- Internetverbinding voor GeckoView en Android-afhankelijkheden
- Een ARMv7-, ARM64- of x86_64-apparaat; 32-bit x86 wordt niet ondersteund

## Het project bouwen

1. Open Android Studio en kies **Open**.
2. Selecteer de uitgepakte map **Android-App Template**.
3. Voer Gradle Sync uit.
4. Maak een test-APK via **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
5. Stel voor publicatie je eigen blijvende ondertekeningssleutel in.

De sjabloon bevat geen privésleutels, tokens of inloggegevens. Zet geheimen nooit rechtstreeks in broncode of in een openbare repository.

Het ZIP-bestand bevat de Gradle 8.13-wrapper; een systeembrede Gradle-installatie is voor de sjabloon niet nodig. Het Android-startpictogram en de Extension-pictogrammen zijn neutrale tijdelijke afbeeldingen en moeten vóór publicatie van je eigen app worden vervangen.

## Technische opmerking

De sjabloon is gebaseerd op een GeckoView-browser met een ingebouwde WebExtension. Pas de voorbeeld-Extension aan voordat je deze voor het eerst start. Camera- en microfoonopnamen zijn in de meegeleverde Android-browserlogica standaard niet ingeschakeld.

[Deutsch](README.md) · [English](README.en.md) · [Android-browserdocumentatie](../docs/Niederländisch/ANDROID-BROWSER.md)


## VPN-integratie en universele APK

Schleim Browser integreert WireGuard rechtstreeks in het Android-browsermenu. Er wordt geen aparte VPN-app gemaakt. De originele extensie heeft een VPN-tegel die via GeckoView-native messaging het native VPN-scherm opent.

Importeer je actuele persoonlijke WireGuard-configuratie (.conf) uit je Proton-account. Profielen worden versleuteld met Android Keystore (AES-GCM). De tunnel is beperkt tot Schleim Browser. De locatielijst wordt bij het openen uit de openbare repositorycatalogus geladen; Proton biedt het vroegere openbare serverlijst-eindpunt niet meer betrouwbaar aan. De catalogus wordt daarom in de repository onderhouden en niet live bij Proton opgehaald.

Openbare serverbestanden bevatten geen privésleutels. Eerder blootgestelde sleutels moeten bij Proton worden vernieuwd. Oude OpenVPN-bestanden zijn verwijderd.

De APK bevat ARMv7 (armeabi-v7a), ARM64 (arm64-v8a) en x86_64. 32-bit x86 wordt niet ondersteund door de vastgezette GeckoView-versie. De minimale Android-versie blijft Android 8.0 / API 26.


## Live VPN-statistieken

Onder **Schleim VPN** in het browsermenu kun je WireGuard in- en uitschakelen, wisselen tussen geïmporteerde profielen en persoonlijke .conf-bestanden importeren. Het venster toont actuele download- en uploadsnelheden in Mbit/s en de cumulatieve ontvangen en verzonden MB van de actieve verbinding.

Profielen worden niet op GitHub gepubliceerd en niet in de APK opgenomen. Bij het importeren verwijdert de app commentaarregels en de oorspronkelijke bestandsnaam, geeft het profiel een neutrale lokale naam en versleutelt de volledige configuratie met Android Keystore (AES-GCM). Sleutels en tunneladressen die nodig zijn voor een werkende verbinding blijven behouden. De tunnel is beperkt tot Schleim Browser. De VPN-provider kan de cryptografische sleutel nog steeds aan je account koppelen; het hernoemen van het bestand verwijdert die koppeling aan de kant van de provider niet.

## Windows-desktopversie

Naast de Android-app is **Schleim Browser voor Windows 0.1.2** beschikbaar als desktopapp. Deze gebruikt dezelfde Schleim OS-extensie in Electron en Chromium. Functies zijn onder meer afzonderlijke profielen, tabbladen, bladwijzers, geschiedenis, downloads, afdrukken en PDF-export, een met DPAPI beveiligde wachtwoordkluis en versleutelde WireGuard-profielen. WireGuard voor Windows moet geïnstalleerd zijn; de tunnel werkt systeemwijd volgens `AllowedIPs`.

- [Windows x64-installer downloaden](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.2-x64-Installer.exe)
- [Windows ARM64-installer downloaden](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.2-arm64-Installer.exe)
- [Windows x64 portable EXE downloaden](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.2-x64-Portable.exe)
- [Windows ARM64 portable EXE downloaden](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.2-arm64-Portable.exe)
- [Windows-browserhandleiding](../docs/Niederländisch/WINDOWS-BROWSER.md)
- [Windows-broncode](../Windows/README.md)
- [Windows-template voor eigen browsers](../Windows%20Template/README.md)

De Windows-versie gebruikt Electron/Chromium. Android Keystore-biometrie, GeckoView-autofill en de appgebonden Android-`VpnService` zijn platformspecifiek. De Windows-WireGuard-tunnel werkt systeemwijd.
