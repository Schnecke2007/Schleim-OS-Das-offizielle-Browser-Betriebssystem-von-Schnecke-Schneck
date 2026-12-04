# Schleim Browser voor Windows 0.2.0

## Nieuwe Firefox-gebaseerde Windows-versie

De Windows-app start nu de geïnstalleerde Mozilla Firefox als daadwerkelijk browserproces. Electron blijft verantwoordelijk voor profielbeheer en de zelfstandige Schleim-accountvensters; webpagina's worden niet meer in een Chromium-WebView weergegeven.

- Eigen Firefox-profielmap per Schleim-profiel
- Detectie van Firefox-installatie en link naar de officiële Mozilla-download
- Directe toegang tot de Mozilla Add-ons-catalogus
- Add-ons rechtstreeks via Firefox installeren en beheren
- Schleim OS wordt ingesteld als startpagina van het beheerde Firefox-profiel

Firefox wordt niet meegeleverd met het Schleim Browser-installatiepakket en moet apart worden geïnstalleerd.

## Afzonderlijk Schleim-accountvenster

Schleim-account opent in een eigen venster, onafhankelijk van de Schleim Cloud-pagina in de Schleim OS-extensie.

- GitHub Device Flow voor de privérepository schleim-os-cloud
- Lokaal Schleim Cloud-wachtwoord, beschermd via Windows DPAPI
- Volledige versleutelde back-up en herstel van het Firefox-profiel
- Afzonderlijke versleutelde WireGuard-VPN-back-up en herstel
- Bestaande lokale VPN-profielen met dezelfde naam worden bijgewerkt met de cloudversie

## Nieuwe cloudbestanden en beveiliging

- Firefox-profiel: schleim-browser/firefox-profile-v1.enc
- WireGuard-profielen: schleim-browser/VPN/Server/*.conf.enc

Firefox moet volledig zijn afgesloten voordat je een profielback-up maakt of herstelt. De app controleert de Firefox-profielvergrendeling. Herstel valideert profielpaden en bereidt de vervanging eerst in een tijdelijke map voor. Cache-, crash- en tijdelijke bestanden worden overgeslagen; profielgegevens zijn beperkt tot 44 MiB.

De bestaande Android-/legacyback-up schleim-browser/profile-v1.enc en de Schleim OS-startpaginaback-up schleim-os-backup.json blijven gescheiden en worden niet overschreven.

## Add-oncompatibiliteit

Firefox-add-ons worden native via Mozilla Firefox geïnstalleerd. De bestaande Chromium-extensie van Schleim OS wordt niet automatisch in Firefox geïnstalleerd; een aparte Firefox-port moet worden aangepast en gepubliceerd.

## Pakketten

De Windows-pipeline bouwt installer- en portable-EXE-pakketten voor x64 en ARM64. Mozilla Firefox is een afzonderlijke vereiste.