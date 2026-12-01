# Schleim Browser für Windows 0.1.4

**Version:** 0.1.4 · **Vorbereitung für die nächste Windows-Veröffentlichung**

## Neu und verbessert
- Schleim-Cloud-Backup und Wiederherstellung im Android-kompatiblen Profilformat
- Aktiver Tab und Desktop-/Mobile-Ansicht werden im Backup korrekt gespeichert
- Verschlüsselte WireGuard-Profile werden im gemeinsamen Cloud-Ordner abgeglichen
- Chromium-Erweiterungen aus entpackten Ordnern pro Profil installieren und verwalten
- Browserwerkzeuge in einem Menü neben dem Profilbutton; Lesezeichenleiste separat
- Einstellungen für Desktop-/Mobile-Websiteansicht, Windows-Standardbrowser, Testbenachrichtigung und Updates
- Gastmenü mit privatem Tab und Gastmodus beenden
- Reparatur und Updateprüfung über den Deinstallationsdialog
- Android-Browser-Icon für Windows-App und portable Ausgabe
- Repository-Struktur und Build-Workflows auf `Platforms/`, `Templates/` und `Tools/Updates/` umgestellt

## Kompatibilität
- Android und Windows synchronisieren Lesezeichen, Verlauf, Tabs, Desktopmodus und Passwortmanager über dasselbe verschlüsselte Profil.
- Windows Chromium-Erweiterungen werden nicht als Android GeckoView-XPI installiert; vorhandene Android-XPI-Add-ons bleiben bei einer Windows-Backup-Wiederherstellung erhalten.
- Chrome Web Store und `.crx`-Direktinstallation werden nicht unterstützt; installierbar sind kompatible entpackte Chromium-Erweiterungen.

## Pakete
Nach erfolgreicher CI-Prüfung werden Windows x64 und ARM64 jeweils als Installer und portable EXE über das gemeinsame GitHub-Release bereitgestellt.
