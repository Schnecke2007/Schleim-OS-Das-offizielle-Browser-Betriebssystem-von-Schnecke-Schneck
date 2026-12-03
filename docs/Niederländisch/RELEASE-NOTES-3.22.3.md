# Schleim OS 3.22.3

Deze gecoördineerde release werkt alle drie versies van Schleim OS en de gedeelde updatecatalogus bij.

## Wijzigingen

- **Windows 0.1.6:** Het browservenster blijft zichtbaar wanneer je een profiel opent of als gast verdergaat. De release bevat bijgewerkte x64- en ARM64-installers en portable versies.
- **Gedeelde updatecontrole:** De Extension, Android- en Windows-app lezen versie- en downloadinformatie uit `Updates/manifest.json`. Windows controleert bij het starten en daarna periodiek; Android controleert bij het starten; de Extension controleert automatisch wanneer het updatecentrum wordt geopend.
- **Android Alpha 34:** De app controleert de APK-controlesom voordat de installatie start. Android blijft een aparte app waarvoor Android om bevestiging vraagt.
- **Extension 3.22.1:** Het updatecentrum gebruikt de gedeelde versiecatalogus en controleert automatisch wanneer het wordt geopend.
- **Nieuwe extensiedetails:** De releasepakketten bevatten de bijgewerkte oorspronkelijke Extension en onderhouden projecttemplates.

## Windows-downloads

- [Windows x64-installer](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.6-x64-Installer.exe)
- [Windows ARM64-installer](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.6-arm64-Installer.exe)
- [Windows x64 portable versie](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.6-x64-Portable.exe)
- [Windows ARM64 portable versie](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.6-arm64-Portable.exe)
- [Gedeelde updatecatalogus](../../Updates/manifest.json)

De Windows-browser opent een beschikbare installer ter bevestiging. Updates worden nooit ongemerkt geïnstalleerd. Voor Android-installaties blijft bevestiging van Android vereist.
