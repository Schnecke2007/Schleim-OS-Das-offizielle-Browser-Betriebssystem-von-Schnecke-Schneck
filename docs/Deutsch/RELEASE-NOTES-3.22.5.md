# Schleim OS 3.22.5 – Firefox Browser Upgrade

Schleim OS 3.22.5 stellt den neuen nativen Schleim Browser für Windows vor. Der Browser basiert auf Mozilla Firefox 161.0.1 und Gecko.

## Neuer nativer Schleim Browser für Windows

- **Firefox 161.0.1 / Gecko:** Die Browser-Engine ist direkt im Windows-Browser enthalten. Eine separate Firefox-Installation ist nicht erforderlich.
- **Braunes Schleim-Design:** Browserleisten, Tabs, Menüs und weitere Browserbereiche verwenden das Schleim-Farbschema.
- **Schleim OS als Startseite:** Schleim OS öffnet sich beim Browserstart und in jedem neuen Tab.
- **Schleim-Konto statt Mozilla-Konto:** Mozilla Accounts und Firefox Sync sind deaktiviert. Das integrierte Schleim-Konto verwendet den GitHub Device Flow. GitHub bleibt dabei der externe Identitätsanbieter.
- **Verschlüsselte Schleim-Cloud:** Browserdaten können verschlüsselt gesichert, wiederhergestellt und manuell zwischen Geräten abgeglichen werden. Unterstützt werden Lesezeichen, Verlauf, Cookies einschließlich Firefox-Container, gespeicherte Passwörter und offene HTTP-/HTTPS-Tabs.
- **Klare Synchronisierungsgrenzen:** Der Abgleich wird manuell gestartet und läuft nicht in Echtzeit. Private Fenster, Cache, Downloads und vollständige Erweiterungsdatenbanken sind nicht Teil der Sicherung. Löschungen werden nicht auf andere Geräte übertragen.

## Windows-Downloads und Kompatibilität

Die native Firefox-Version ist in diesem Release für **Windows x64** verfügbar:

- [Windows x64 Installer (EXE)](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-x64-Installer.exe)
- [Windows x64 Distribution (ZIP)](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases/latest/download/Schleim-Browser-Windows-x64.zip)

Ein natives ARM64-Paket ist in dieser Veröffentlichung nicht enthalten. Die früheren versionierten Windows-Installer des Electron-Managers werden nicht mehr als aktuelle Downloads angeboten.

## Weitere Plattformen

- **Android 0.1.0-alpha34:** Die bestehende Android-App bleibt enthalten.
- **Extension 3.22.1:** Die bestehende Browser-Extension bleibt enthalten.
- Die Android-Studio-Vorlage, Extension-Vorlage und Windows-Template bleiben ebenfalls verfügbar.

## Prüfung und bekannte Grenzen

GitHub Actions hat das native Paket geprüft und den Start der Firefox-Programmdatei mit Versionskontrolle erfolgreich abgeschlossen. Diese automatischen Prüfungen ersetzen keinen vollständigen visuellen Desktop- und Alltagstest auf einem normalen Windows-PC.

Die Cloud-Sicherung ist eine manuell ausgelöste Sicherung und Wiederherstellung, keine automatische Echtzeit-Synchronisierung.

## Technische Herkunft

- Firefox-Version: **161.0.1**
- Native Build-Prüfung: [GitHub Actions – Build 47690570854](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/actions/runs/47690570854)
- Quellcode-Stand des nativen Browsers: [Commit 7cbae8c293f7e6c9a46623acf7328dcd61006452](https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/commit/7cbae8c293f7e6c9a46623acf7328dcd61006452)
