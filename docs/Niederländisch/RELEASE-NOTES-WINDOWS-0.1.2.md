# Schleim Browser voor Windows 0.1.2

**Versie:** 0.1.2  
**Platform:** Windows x64 en Windows ARM64

Schleim Browser 0.1.2 is de installeerbare desktopversie van Schleim OS voor Windows. Voor beide architecturen is ook een portable EXE beschikbaar.

## Downloads

| Architectuur | Installer | Portable versie |
|---|---|---|
| Windows x64 | [Installer](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.2-x64-Installer.exe) | [Portable EXE](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.2-x64-Portable.exe) |
| Windows ARM64 | [Installer](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.2-arm64-Installer.exe) | [Portable EXE](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.2-arm64-Portable.exe) |

## Functies

- Electron-/Chromium-desktopbrowser met de gedeelde Schleim OS-extensie.
- Maximaal twaalf afzonderlijke lokale profielen en een tijdelijke gastmodus.
- Tabbladen, adresbalk, bladwijzers, geschiedenis, opgeslagen tabbladen en downloads.
- Contextmenu's, afdrukken, PDF-export, zoeken op pagina, zoom en volledig scherm.
- Profielgebonden wachtwoordkluis met Electron `safeStorage` en Windows DPAPI. Items worden handmatig opgeslagen, getoond, gekopieerd en verwijderd.
- Versleuteld WireGuard-profielbeheer voor de geïnstalleerde WireGuard voor Windows-service.
- Ondersteuning voor Windows x64 en ARM64.

## Installatie en portable gebruik

Start voor een normale installatie het Installer-EXE-bestand voor jouw architectuur en volg de installatiewizard. De portable EXE kan zonder installatie worden gestart. Kies altijd het pakket dat bij de processorarchitectuur hoort.

## Platforminformatie en bekende beperkingen

Windows gebruikt Electron/Chromium; Android gebruikt Mozilla GeckoView. Android Keystore-biometrie, GeckoView-autofill en app-specifieke Android-`VpnService`-functies hebben geen identieke Windows-tegenhanger. De Windows-WireGuard-tunnel werkt systeemwijd volgens `AllowedIPs`; administratorrechten kunnen nodig zijn.

De Windows-pakketten zijn momenteel niet ondertekend met een openbaar codeondertekeningscertificaat. Windows SmartScreen kan daarom bij de eerste start een waarschuwing tonen. Controleer vóór het starten of het bestand uit de officiële GitHub-release komt.

## Documentatie

[Windows-handleiding](WINDOWS-BROWSER.md) · [Windows-broncode](../../Platforms/Windows/README.md) · [Windows-template](../../Templates/Windows/README.md)
