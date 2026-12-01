# Schleim Browser für Windows 0.1.2

**Version:** 0.1.2  
**Plattform:** Windows x64 und Windows ARM64

Schleim Browser 0.1.2 ist die installierbare Desktop-Ausgabe von Schleim OS für Windows. Zusätzlich zum Installer steht für beide Architekturen eine portable EXE bereit.

## Downloads

| Architektur | Installer | Portable Version |
|---|---|---|
| Windows x64 | [Installer](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.2-x64-Installer.exe) | [Portable EXE](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.2-x64-Portable.exe) |
| Windows ARM64 | [Installer](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.2-arm64-Installer.exe) | [Portable EXE](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-0.1.2-arm64-Portable.exe) |

## Enthaltene Funktionen

- Electron-/Chromium-Desktopbrowser mit der gemeinsamen Schleim-OS-Extension.
- Bis zu zwölf getrennte lokale Profile und ein temporärer Gastmodus.
- Tabs, Adressleiste, Lesezeichen, Verlauf, gespeicherte Tabs und Downloads.
- Kontextmenüs, Drucken, PDF-Export, Seitensuche, Zoom und Vollbild.
- Profilgetrennter Passwortmanager mit Electron `safeStorage` und Windows-DPAPI. Einträge werden manuell gespeichert, angezeigt, kopiert und gelöscht.
- Verschlüsselte WireGuard-Profilverwaltung für den installierten WireGuard-Windows-Dienst.
- Unterstützung für Windows x64 und ARM64.

## Installation und portable Nutzung

Für eine normale Installation starte die Installer-EXE für deine Architektur und folge dem Installationsassistenten. Die portable EXE kann ohne Installation gestartet werden. Achte darauf, nicht versehentlich das Paket für die andere Prozessorarchitektur zu verwenden.

## Plattformhinweise und bekannte Grenzen

Windows verwendet Electron/Chromium; Android verwendet Mozilla GeckoView. Android-Keystore-Biometrie, GeckoView-Autofill und appgebundene Android-`VpnService`-Funktionen sind keine identischen Windows-Funktionen. Der Windows-WireGuard-Tunnel arbeitet systemweit nach `AllowedIPs`; Administratorrechte können erforderlich sein.

Die Windows-Pakete sind derzeit nicht mit einem öffentlichen Code-Signaturzertifikat signiert. Windows SmartScreen kann deshalb beim ersten Start eine Warnung anzeigen. Prüfe vor dem Start, dass die Datei aus dem offiziellen GitHub-Release stammt.

## Dokumentation

[Windows-Anleitung](WINDOWS-BROWSER.md) · [Windows-Quellcode](../../Platforms/Windows/README.md) · [Windows-Template](../../Templates/Windows/README.md)
