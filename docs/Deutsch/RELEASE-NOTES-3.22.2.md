# Schleim OS 3.22.2 – Android Alpha 33

## Schleim VPN im Browser
- Native WireGuard-Integration direkt im Schleim Browser; keine separate VPN-App.
- VPN-Oberfläche im Browser-Menü mit Status, Standortauswahl, Import und Trennen.
- Die Free-Standortliste wird aus dem Schleim-OS-Repository geladen. Sie ist ein Referenzkatalog, keine Live-Verfügbarkeits- oder Auslastungsanzeige von Proton.
- Für eine Verbindung muss eine vollständige persönliche WireGuard-\.conf aus dem eigenen Proton-Konto importiert werden. Profile werden lokal mit AES-GCM und Android-Keystore verschlüsselt.
- Der Tunnel ist auf Schleim Browser beschränkt. Andere Android-Apps werden nicht durch den Tunnel geleitet.
- Öffentliche Vorlagen enthalten keinen privaten Schlüssel. Die Browser-Extension kann den nativen Android-VPN-Tunnel nicht starten oder steuern.

## Universal-APK
- Eine APK bündelt GeckoView für ARMv7 (armeabi-v7a), ARM64 (arm64-v8a) und x86_64.
- 32-Bit-x86 wird von der gepinnten GeckoView-Version nicht mit nativen Bibliotheken geliefert und ist daher nicht unterstützt.
- Mindestversion bleibt Android 8.0 / API 26. Android 7 wird nicht unterstützt.

Proton VPN Free kann Serverwechsel zufällig zuweisen und mit Wartezeiten begrenzen. Der öffentliche Proton-Serverlisten-Endpunkt ist nicht offiziell unterstützt und wurde abgeschaltet. Die Standortliste kann nur dann automatisch aktuell sein, wenn der Repository-Katalog gepflegt wird.

Der NextDNS-Resolver, das dunkelbraune UI, Tabs, Verlauf, Lesezeichen, Passwort-Manager und Add-on-Funktionen bleiben erhalten.


## Erweiterungs-Details
- Jede Erweiterung hat eine Detailansicht mit den verfügbaren Metadaten und Berechtigungen.
- Optionale Berechtigungen können einzeln verwaltet werden, sofern GeckoView sie unterstützt.
- Die private-Fenster-Freigabe wird nur angezeigt, wenn Erweiterung und GeckoView sie erlauben.

**Sicherheit:** Private WireGuard-Schlüssel wurden aus den öffentlichen Serverdateien entfernt. Da sie zuvor veröffentlicht waren, solltest du die betroffenen Schlüssel bei Proton erneuern.


## Release 3.22.2

Diese Veröffentlichung enthält den neu gebauten Schleim Browser Android Alpha 33 und aktualisierte Release-Pakete. Die Android-APK, das Original-Extension-ZIP, die Browser-/Extension-Vorlagen und die SHA-256-Prüfsummendatei wurden durch GitHub Actions neu erstellt und überprüft. Die obigen Funktionshinweise beschreiben den enthaltenen Browser- und Extension-Stand. Die Release Notes 3.22.0 bleiben als historische Dokumentation erhalten.

## Windows-Desktopversion 0.1.2

Der Schleim Browser für Windows ist jetzt als installierbare Desktopversion verfügbar. Die Anwendung verwendet Electron und Chromium und teilt sich die Schleim-OS-Extension mit den anderen Varianten.

- Installer und portable EXE für Windows x64 und ARM64.
- Bis zu zwölf getrennte Profile, Gastmodus, Tabs, Lesezeichen, Verlauf und Downloads.
- Profilgetrennte Passwortverwaltung mit Windows-geschützter Speicherung.
- Verschlüsselte WireGuard-Profilverwaltung für den installierten WireGuard-Windows-Dienst.
- Die portable Ausgabe benötigt keine Installation.

**Downloads aus Release v3.22.2**
- [Windows x64 Installer](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/download/v3.22.2/Schleim-Browser-Windows-0.1.2-x64-Installer.exe)
- [Windows ARM64 Installer](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/download/v3.22.2/Schleim-Browser-Windows-0.1.2-arm64-Installer.exe)
- [Windows x64 Portable](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/download/v3.22.2/Schleim-Browser-Windows-0.1.2-x64-Portable.exe)
- [Windows ARM64 Portable](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/download/v3.22.2/Schleim-Browser-Windows-0.1.2-arm64-Portable.exe)
- [Neutrales Windows-Browser-Template (ZIP)](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/download/v3.22.2/Schleim-Browser-Windows-Template.zip)

Für WireGuard muss WireGuard für Windows installiert sein; Administratorrechte können je nach Konfiguration nötig sein. Details stehen in der [Windows-Anleitung](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/blob/main/docs/Deutsch/WINDOWS-BROWSER.md).
