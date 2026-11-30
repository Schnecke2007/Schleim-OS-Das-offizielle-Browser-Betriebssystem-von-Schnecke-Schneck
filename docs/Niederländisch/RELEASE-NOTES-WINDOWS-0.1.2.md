# Schleim Browser voor Windows 0.1.2

**Versie:** 0.1.2  
**Builddatum:** 30 november 2026  
**Geverifieerde Windows-build:** [GitHub Actions #133](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/actions/runs/46446585501)  
**Buildstatus:** Geslaagd voor x64 en ARM64

## Installers

| Windows-architectuur | Installer |
|---|---|
| x64 | `Schleim-Browser-Windows-0.1.2-x64-Installer.exe` |
| ARM64 | `Schleim-Browser-Windows-0.1.2-arm64-Installer.exe` |

Beide architectuurjobs hebben de syntaxiscontrole, unit-tests, installer-pakketbouw, EXE-controle en artefact-upload succesvol afgerond. De CI-artefacten van build #133 zijn beschikbaar tot 30 december 2026. Na het samenvoegen van deze PR in `main` publiceert de Windows-releaseworkflow de installers als permanente bestanden bij de actuele GitHub-release.

## Functies

- Electron-/Chromium-desktopbrowser met de gedeelde Schleim OS-extensie.
- Afzonderlijke lokale profielen en gastmodus.
- Tabbladen, adresbalk, bladwijzers, geschiedenis, downloads, contextmenu's, afdrukken en PDF-export.
- Profielgebonden wachtwoordkluis met Electron `safeStorage` en Windows DPAPI.
- Versleuteld WireGuard-profielbeheer en verbinding via de geïnstalleerde WireGuard voor Windows-service.
- Ondersteuning voor Windows x64 en ARM64.

## Platforminformatie en beperkingen

De Windows-versie gebruikt Electron/Chromium; Android gebruikt Mozilla GeckoView. Android Keystore-biometrie, GeckoView-autofill en app-specifieke Android-`VpnService`-functies hebben geen identieke Windows-tegenhanger. De Windows-WireGuard-tunnel werkt systeemwijd volgens `AllowedIPs`; beheerdersrechten kunnen nodig zijn.

De installers zijn momenteel niet ondertekend met een openbaar codeondertekeningscertificaat. Windows SmartScreen kan daarom bij de eerste start een waarschuwing tonen. Controleer de herkomst van het bestand en download het alleen uit de officiële GitHub-release.

## Installatie

Download de installer voor jouw architectuur, start het EXE-bestand en kies de installatiemap. Daarna is Schleim Browser beschikbaar via het Startmenu en, indien gekozen, via het bureaublad.
