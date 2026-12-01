# Windows Browser Template

Neutrale Electron-Vorlage zum Erstellen eines eigenen Windows-Browsers. Dieses Projekt ist unabhängig von Schleim OS und enthält keine Schleim-OS-Extension, Kontodaten oder Cloud-Anbindung.

## Voraussetzungen
- Windows 10 oder neuer
- Node.js 24 und npm

## Starten
```powershell
cd "Templates/Windows"
npm install
npm start
```

## Eigenen Browser anpassen
1. Bearbeite `app-config.json`: Produktname, App-ID, Versionsnummer, Startseite und Browserfarbe.
2. Passe `browser.html` und `renderer.cjs` an die gewünschte Oberfläche an.
3. Passe bei Bedarf Fenstergröße, Sicherheitsregeln und Navigation in `main.cjs` an.
4. Ändere in `package.json` den Produktnamen und die App-ID passend zu deiner Anwendung.

## Installer bauen
```powershell
npm test
npm run dist:win
```
Die x64- und ARM64-Installer liegen danach in `dist/`.

## Sicherheit
- Node-Integration ist deaktiviert; Context Isolation und Sandbox sind aktiviert.
- Webseiten werden in einer separaten `WebContentsView` geöffnet.
- Die Navigation akzeptiert nur HTTP- und HTTPS-Adressen.
- Neue Fenster werden nicht in die Browseroberfläche eingebettet; externe Links werden an den Standardbrowser übergeben.
- Füge keine Zugangsdaten oder privaten Schlüssel in dieses Template ein.

Die Vorlage ist ein technischer Startpunkt. Vor einer öffentlichen Veröffentlichung müssen Updates, Datenschutz, Berechtigungen, Signierung und Tests für das eigene Produkt ergänzt werden.
