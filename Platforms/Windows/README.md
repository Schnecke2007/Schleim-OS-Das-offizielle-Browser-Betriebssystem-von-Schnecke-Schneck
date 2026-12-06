# Schleim Browser für Windows

**Version 0.2.3 – Chromium-basierte Windows-Ausgabe**

Schleim Browser für Windows verwendet Electron mit eingebettetem Chromium. Die Android-App bleibt davon unabhängig und verwendet weiterhin GeckoView.

## Funktionen

- Bis zu zwölf getrennte Browserprofile und temporärer Gastmodus
- Tabs, Navigation, Adress-/Suchleiste, gespeicherte Tabs, Lesezeichen und Verlauf
- Lesezeichenleiste, Downloads, Kontextmenüs, Drucken, PDF-Export, Seitensuche, Zoom und Vollbild
- Profilgetrennter Passwortmanager mit Windows-DPAPI über Electron safeStorage
- WireGuard-VPN-Verwaltung und verschlüsselte Profil-Synchronisierung
- Schleim Cloud mit Android-kompatiblem verschlüsseltem Profilformat
- Chromium Add-on Store mit Suche und Kategorien des offiziellen Chrome Web Store
- Installation kompatibler Chromium-Erweiterungen aus ZIP-Dateien oder entpackten Ordnern
- Erweiterungen pro Profil aktivieren, deaktivieren und entfernen
- Windows-Standardbrowser-Integration, Benachrichtigungen und Updateprüfung
- Installer und portable EXE für Windows x64 und ARM64

## Chromium Add-on Store

Im Browsermenü **Erweiterungen** öffnet sich der integrierte Add-on Store. Du kannst Erweiterungen und Kategorien suchen, den offiziellen Chrome Web Store in einem neuen Tab öffnen und installierte Erweiterungen verwalten.

Für den Import akzeptiert Schleim Browser ZIP-Pakete mit einer \`manifest.json\` im Stammordner oder einen entpackten Erweiterungsordner. Die Installation erfolgt ausschließlich im ausgewählten Browserprofil.

**Technische Einschränkung:** Electron unterstützt nur einen Teil der Chrome Extensions APIs und lädt Erweiterungen ausschließlich als entpackte Ordner. Direkte CRX-Installation und vollständige Kompatibilität mit allen Chrome-Web-Store-Erweiterungen werden von Electron nicht unterstützt. Deshalb öffnet der Store die offizielle Katalogseite zum Entdecken; installiert werden kompatible ZIP-/Ordnerpakete nach Bestätigung der Berechtigungen. Erweiterungen können Zugriff auf Websiteinhalte erhalten. Installiere nur Add-ons aus vertrauenswürdigen Quellen.

## Schleim Cloud

Windows verwendet dieselbe Cloud-Datei wie Android:

\`schleim-browser/profile-v1.enc\`

Die Sicherung enthält Lesezeichen, Verlauf, gespeicherte Tabs, Desktopmodus, Passwortmanagerdaten und Windows-Erweiterungen. Verschlüsselung und Envelope entsprechen dem gemeinsamen AES-256-GCM/PBKDF2-Format. WireGuard-Profile werden separat synchronisiert.

Android bleibt bei GeckoView. Windows-Erweiterungen sind Chromium-Erweiterungen und können nicht automatisch als GeckoView-Add-ons auf Android ausgeführt werden.

## Aus dem Repository bauen

Aus dem Repository-Stamm:

~~~powershell
cd Platforms/Windows
npm install
npm test
npm run dist:win
~~~

Die Installer- und Portable-EXE-Dateien werden im Ordner \`dist/\` erzeugt. GitHub Actions baut Windows x64 und ARM64 separat.
