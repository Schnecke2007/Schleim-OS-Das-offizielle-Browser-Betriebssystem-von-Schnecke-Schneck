# Schleim OS 3.23.0 – Firefox-basierter Schleim Browser für Windows

## Neuer Windows-Browser-Unterbau

- Der neue Schleim Browser für Windows wird als eigenständig gebrandeter Firefox-Quellfork mit der Gecko-Engine aufgebaut.
- Die aktive Windows-Version verwendet einen nativen .NET-Launcher und benötigt keine separat installierte Firefox-Version.
- Die Schleim-WebExtension wird als Firefox-XPI integriert.
- Die Windows-Version erhält getrennte x64- und ARM64-Pakete, sobald beide vollständigen Builds und die Paketprüfungen erfolgreich sind.
- Android bleibt unabhängig davon bei Mozilla GeckoView.

## Browserfunktionen und Integration

- Native Windows-Profilverwaltung mit getrennten Firefox-Profilen und Gastmodus.
- Native Messaging für die Windows-Integration.
- Gemeinsame verschlüsselte Profil-Sicherung und Wiederherstellung zwischen Android und Windows.
- Lokaler, mit Windows DPAPI geschützter Passwortspeicher.
- WireGuard-Profilverwaltung; WireGuard for Windows muss separat installiert werden.
- Firefox-Engine-Version und Quellrevision werden getrennt von der Schleim-OS-Version ausgewiesen.

## Vorhandene Templates und Dokumentation

- Neues Template für einen Windows-Browser auf Firefox-Basis unter `Templates/Windows-Firefox`.
- Das bisherige `Templates/Windows` bleibt als ausdrücklich gekennzeichnete Electron-Vorlage verfügbar.
- Windows-Anleitungen und Release-Informationen werden an die neue Architektur angepasst.

## Veröffentlichungsstatus

Diese Änderungsnotizen dokumentieren die geplanten und im Entwicklungszweig integrierten Änderungen. Der Firefox-Quellbuild für Windows x64 und ARM64 sowie die Installer- und Portable-Smoke-Tests müssen noch erfolgreich abgeschlossen werden. Bis dahin gibt es keinen freigegebenen Windows-Firefox-Download. Die bisherige Windows-Version 0.2.x bleibt eine separate Legacy-Version.

## Hinweise zum Wechsel

- Vor dem Wechsel von Windows 0.2.x muss dort eine verschlüsselte SchleimCloud-Sicherung erstellt werden.
- Lokale Cookies und aktive Website-Sitzungen werden nicht übertragen.
- Für geräteübergreifende Wiederherstellung wird dasselbe Cloud-Backup-Passwort benötigt.
