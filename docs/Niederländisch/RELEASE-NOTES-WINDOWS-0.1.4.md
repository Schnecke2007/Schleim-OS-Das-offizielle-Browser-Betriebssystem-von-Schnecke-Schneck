# Schleim Browser voor Windows 0.1.4

**Versie:** 0.1.4 · **Voorbereid voor de volgende Windows-release**

## Nieuw en verbeterd
- Schleim Cloud-back-up en herstel met het Android-compatibele profielformaat
- Actief tabblad en desktop-/mobiele websiteweergave worden in back-ups bewaard
- Versleutelde WireGuard-profielen synchroniseren via de gedeelde cloudmap
- Uitgepakte Chromium-extensies per profiel installeren en beheren
- Browserhulpmiddelen gegroepeerd in een menu naast de profielknop; aparte bladwijzerbalk
- Instellingen voor desktop-/mobiele weergave, Windows-appinstellingen, testmelding en updatecontrole
- Gastmenu met privétabblad en actie om de gastmodus te verlaten
- Reparatie- en updatecontroleopties in het deïnstallatievenster
- Android-browserpictogram gebruikt voor Windows-app en portable versie
- Repository-indeling en build-workflows aangepast aan `Platforms/`, `Templates/` en `Tools/Updates/`

## Compatibiliteit
- Android en Windows delen versleutelde bladwijzers, geschiedenis, tabbladen, desktopmodus en wachtwoordbeheer.
- Windows Chromium-extensies worden niet als Android GeckoView-XPI-add-ons geïnstalleerd; bestaande Android-XPI-add-ons blijven behouden bij herstel van een Windows-back-up.
- Directe Chrome Web Store- en `.crx`-installatie worden niet ondersteund; compatibele uitgepakte Chromium-extensies kunnen worden geïnstalleerd.

## Pakketten
Na succesvolle CI-validatie worden Windows x64 en ARM64 elk als installer en portable EXE via de gezamenlijke GitHub-release aangeboden.
