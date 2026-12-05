# Gemeinsamer Update-Katalog

`manifest.json` enthält die aktuelle Version und die geprüften Download-Adressen für Erweiterung, Android und Windows. Alle drei Clients lesen dieselbe Datei aus diesem Ordner über den stabilen Raw-GitHub-Endpunkt.

`Tools/Updates/generate-manifest.mjs` erzeugt den Release-Katalog aus den Versionsangaben des Repositories, dem Android-Release-Metadatensatz und `Schleim-OS-SHA256SUMS.txt`. Die Android- und Windows-Release-Workflows hängen diese Datei als `Schleim-OS-Update-Manifest.json` an das gemeinsame Release an und schreiben die neue Version hierher zurück. Dadurch wird der Raw-GitHub-Endpunkt nach einer Veröffentlichung automatisch aktualisiert.

Die Prüfsummen werden mit dem Release-Prüfsummenmanifest abgeglichen. Android verifiziert zusätzlich den SHA-256-Wert der APK vor dem Öffnen des Installers. Windows und die Erweiterung öffnen die passende GitHub-Download-Adresse; die Installation wird vom Nutzer bestätigt.

Für ein eigenes Projekt siehe [`Update-Server-Template`](../Templates/Update-Server/README.md).

# Gemeinsame Engine-Updates

Der Update-Katalog trennt die App-Versionen von den Mozilla-Engine-Versionen:

- **Windows:** `windows.firefoxVersion` wird aus der signaturgeprüften Firefox-Laufzeit erstellt. Ein täglicher Prüflauf vergleicht diese Version mit Mozillas stabilem Firefox-Kanal. Bei einer neueren Version wird ein Windows-Paketbuild gestartet; die installierte App erkennt danach das Engine-Update auch dann, wenn `windows.version` unverändert geblieben ist.
- **Android:** `android.geckoviewVersion` wird aus der GeckoView-Version im APK-Build übernommen. Ein täglicher Prüflauf vergleicht den Gradle-Pin mit Mozillas stabilem Maven-Release. Eine neuere Version erzeugt zuerst einen kompilierten Update-PR; nach Review und Merge wird eine neue APK gebaut und der Katalog aktualisiert.

Android kann GeckoView nicht unabhängig von der APK ersetzen. GeckoView ist in die App eingebettet. Eine neue GeckoView-Version muss daher in einer neu signierten APK ausgeliefert werden.

Die Windows-Veröffentlichung der Firefox-bündelnden Variante bleibt bis zur ausdrücklichen Mozilla-Distributionsfreigabe gesperrt. Die relevanten Repository-Variablen sind `MOZILLA_DISTRIBUTION_APPROVED` und `ANDROID_RELEASE_SIGNING_CONFIGURED`. Die Android-Release-Pipeline verlangt zusätzlich die Secrets `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` und `ANDROID_KEY_PASSWORD`.
