# Schleim Cloud – einfache lokale Speicher-Version

Schleim Cloud wurde auf eine möglichst einfache Variante umgestellt: Dateien werden direkt im Browser auf dem jeweiligen Gerät gespeichert. Es ist keine Anmeldung, kein Zahlungsdienst, kein Supabase-Secret und keine API-Konfiguration nötig.

## Funktionen
- Dateien direkt im Browser auswählen und lokal speichern
- Gespeicherte Dateien herunterladen oder löschen
- Browser-Speicherbelegung anzeigen (sofern vom Browser verfügbar)
- Backup als JSON-Datei exportieren und später importieren
- funktioniert auf modernen Browsern mit IndexedDB

## Wichtig
Diese Version ist **kein Cloud-Speicher mit Synchronisierung**. Dateien liegen nur im Browserprofil auf dem Gerät, auf dem sie hinzugefügt wurden. Sie werden nicht automatisch zwischen Smartphone und PC synchronisiert. Beim Löschen von Website-/Browserdaten können die Dateien verloren gehen. Deshalb regelmäßig ein Backup exportieren und an einem sicheren Ort speichern.

Der Browser kann Speicherlimits festlegen und bei Speicherknappheit Daten entfernen. Ein verlässliches persönliches GiB-Kontingent wird nicht garantiert.

## Zahlungs- und Backend-Status
Die bisherige eigene Stripe-/Supabase-Abonnementlösung wird nicht mehr für den einfachen lokalen Speicher benötigt. Checkout ist in der Supabase-Funktion zusätzlich gesperrt, solange das Secret `SCHLEIM_CLOUD_PAYMENTS_ENABLED` nicht ausdrücklich auf `true` gesetzt wird. Nicht freischalten, wenn keine eigene Abo-Plattform betrieben werden soll.

## Datei
Die Benutzeroberfläche befindet sich unter `site/cloud/index.html` und benötigt keine externen Bibliotheken.
