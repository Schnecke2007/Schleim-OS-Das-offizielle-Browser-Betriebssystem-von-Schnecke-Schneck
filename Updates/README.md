# Gemeinsamer Update-Katalog

`manifest.json` enthält die aktuelle Version und die geprüften Download-Adressen für Erweiterung, Android und Windows. Alle drei Clients lesen dieselbe Datei aus diesem Ordner über den stabilen Raw-GitHub-Endpunkt.

`Tools/Updates/generate-manifest.mjs` erzeugt den Release-Katalog aus den Versionsangaben des Repositories, dem Android-Release-Metadatensatz und `Schleim-OS-SHA256SUMS.txt`. Die Android- und Windows-Release-Workflows hängen diese Datei als `Schleim-OS-Update-Manifest.json` an das gemeinsame Release an und schreiben die neue Version hierher zurück. Dadurch wird der Raw-GitHub-Endpunkt nach einer Veröffentlichung automatisch aktualisiert.

Die Prüfsummen werden mit dem Release-Prüfsummenmanifest abgeglichen. Android verifiziert zusätzlich den SHA-256-Wert der APK vor dem Öffnen des Installers. Windows und die Erweiterung öffnen die passende GitHub-Download-Adresse; die Installation wird vom Nutzer bestätigt.

Für ein eigenes Projekt siehe [`Update-Server-Template`](../Templates/Update-Server/README.md).
