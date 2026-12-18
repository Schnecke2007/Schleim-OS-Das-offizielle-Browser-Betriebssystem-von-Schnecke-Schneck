# Fahrzeugunterstützung: Android Auto und Android Automotive OS

**Stand: 18. Dezember 2026 · Schleim OS 3.22.6**

> **Wichtig: Die Fahrzeugfunktionen sind in Schleim OS 3.22.6 noch nicht verfügbar.** Die aktuelle Android-App ist ein Smartphone-Browser. Sie enthält derzeit weder eine Android-Auto-Medienintegration noch einen Android-Automotive-OS-Browser. Diese Anleitung beschreibt den geprüften Plattformstand und die technischen Anforderungen für eine spätere Implementierung. Sie ist keine Installationsanleitung für eine bereits verfügbare Fahrzeug-App.

## 1. Status in Schleim OS

| Plattform | Status in 3.22.6 |
|---|---|
| Android-Smartphone | Eigenständiger GeckoView-Browser, APK Alpha 34 |
| Android Auto | Keine Schleim-OS-App und keine Audiointegration veröffentlicht |
| Android Automotive OS | Kein Schleim-Browser-Build, keine Fahrzeugfreigabe und keine Parkmodus-Sperre implementiert |

Es gibt deshalb aktuell keinen Download, den du im Fahrzeug installieren oder in Android Auto aktivieren kannst. Es wurde auch kein konkretes Fahrzeugmodell mit Schleim Browser getestet.

## 2. Android Auto und Android Automotive OS sind verschieden

### Android Auto

Android Auto projiziert ausgewählte Smartphone-App-Funktionen auf das Display des Fahrzeugs. Die App läuft grundsätzlich auf dem Telefon. Google erlaubt nur bestimmte, für das Auto vorgesehene App-Kategorien und Oberflächen.

**Ein allgemeiner Webbrowser ist keine unterstützte Android-Auto-App-Kategorie.** Android Auto kann ab Android 15 bestimmte ausdrücklich unterstützte Park-Apps direkt auf dem Fahrzeugdisplay ausführen. Die Browser-Kategorie gehört jedoch ausdrücklich nicht dazu. Android Auto beendet eine Park-App, sobald Fahrzeugbewegung erkannt wird. Audio-/Medien-Apps sind davon getrennt und können Audio auch während der Fahrt wiedergeben. Schleim Browser darf deshalb nicht als Medien-App getarnt werden. Eine vollständige Adressleiste, Tabs, Webseiten und freie Texteingabe dürfen nicht über eine selbst gebaute Android-Auto-Oberfläche angeboten werden.

Ein späterer Schleim-OS-Begleitmodus ist ausschließlich als echte Audio-App geplant, zum Beispiel für das Vorlesen gespeicherter Artikel. Dafür wäre eine Android-Medienarchitektur mit `MediaBrowserService` oder `MediaLibraryService` und `MediaSession` erforderlich. Wiedergabe, Warteschlange, Metadaten und Fahrzeugbedienelemente müssten sich an die Medienrichtlinien und Qualitätsanforderungen halten. Diese Integration ist noch nicht implementiert.

### Android Automotive OS (AAOS)

Android Automotive OS ist ein Android-basiertes Infotainment-Betriebssystem, das direkt im Fahrzeug läuft. Eine AAOS-App wird auf dem Fahrzeugsystem installiert. Sie ist keine Spiegelung der Smartphone-App.

Google führt Browser als eigene Kategorie für geparkte Apps auf Android Automotive OS. Diese Browser-Kategorie ist derzeit Beta und gilt nicht für Android Auto. Für die spätere Schleim-Browser-Kategorie muss die App unter anderem einen exportierten Activity-Einstieg mit `android.intent.category.APP_BROWSER` deklarieren und die Anforderungen für geparkte Apps erfüllen.

Die Verfügbarkeit in Google Play hängt vom jeweiligen Beta-/Early-Access-Programm und dem Freigabestatus ab. Eine technisch installierbare APK bedeutet nicht automatisch, dass ein Fahrzeug oder ein öffentlicher Play-Track die App akzeptiert.

## 3. Sicherheitslogik für einen zukünftigen AAOS-Browser

Der vollständige Browser darf ausschließlich nutzbar sein, wenn das Fahrzeugsystem ihn freigibt. Die App darf den Parkzustand nicht selbst aus Geschwindigkeit, GPS, Gangstellung oder Zeit ableiten.

Die vorgesehene Umsetzung muss die offizielle Fahrzeug-UX-Schnittstelle verwenden:

- `CarUxRestrictionsManager`: bezieht die aktuellen Ablenkungsbeschränkungen des Fahrzeugs und ermöglicht die Beobachtung von Änderungen.
- `CarUxRestrictions`: enthält den vom Fahrzeugsystem bereitgestellten Beschränkungszustand.
- `isRequiresDistractionOptimization()`: zeigt an, ob die aktuelle Situation nur für ablenkungsoptimierte Aktivitäten freigegeben ist.

**Vorgesehenes Verhalten:**

1. Beim Start und bei jeder Änderung fragt die App den aktuellen UX-Zustand beim Fahrzeugsystem ab.
2. Ist keine Ablenkungsoptimierung erforderlich, kann die geparkte Browseroberfläche freigegeben werden.
3. Sobald Ablenkungsbeschränkungen aktiv sind, wird die vollständige Browseroberfläche sofort gesperrt. Adressleiste, Texteingabe, Navigation, Tabs, Lesezeichen, Downloads und sonstige interaktive Browserfunktionen sind dann nicht bedienbar.
4. Eine vom Betriebssystem vorgegebene Einschränkung darf nicht durch eine App-Einstellung oder einen eigenen Geschwindigkeitscheck aufgehoben werden.
5. Die Anwendung darf die Browser-Aktivität nicht mit `distractionOptimized=true` markieren, um eine Nutzung während der Fahrt zu erzwingen.
6. Nach erneuter Freigabe durch das Fahrzeugsystem kann die App die vorherige Sitzung wiederherstellen, sofern der Profilzustand noch verfügbar ist.

Die Sperrmeldung soll – soweit es die Fahrzeugplattform erlaubt – erklären, dass der Browser während der Fahrt aus Sicherheitsgründen nicht nutzbar ist. Eine eigene Meldung darf keine native Sicherheitssperre verdecken oder umgehen.

## 4. Datenschutz auf gemeinsam genutzten Fahrzeugdisplays

Ein Fahrzeug kann von mehreren Personen verwendet werden. Daher darf eine zukünftige AAOS-Version persönliche Browserdaten nicht ungeprüft anzeigen.

Vor dem Zugriff auf ein persönliches Profil sind mindestens folgende Schutzmaßnahmen erforderlich:

- Profilentsperrung mit einer geeigneten Benutzerauthentifizierung.
- Keine automatische Anzeige gespeicherter Passwörter oder Zahlungsdaten ohne Profilfreigabe.
- Transparente Zustimmung, bevor persönliche Browserdaten in das Fahrzeug übertragen oder dort gespeichert werden.
- Klare Trennung von Fahrzeugprofil und Smartphone-Profil.
- Keine Übertragung von Cookies, aktiven Website-Sitzungen oder geheimen Token-Beständen ohne ausdrücklich geprüften und sicheren Mechanismus.

## 5. Hersteller und Fahrzeugplattformen

Ein Herstellername oder die Bezeichnung „Google built-in“ reicht nicht aus, um Kompatibilität mit einer Android-App festzustellen. Entscheidend sind das tatsächliche Betriebssystem im konkreten Fahrzeug, dessen Version, Play-Store-Verfügbarkeit, Region, Herstellerfreigaben und die unterstützte App-Kategorie.

### Polestar

Polestar hat offiziell den Vivaldi-Browser für den Polestar 2 mit Android Automotive OS vorgestellt. Polestar beschrieb später auch die Einführung von Chrome zunächst als Beta und ausdrücklich für die Nutzung bei geparktem Fahrzeug. Das zeigt, dass Browser auf bestimmten AAOS-Fahrzeugen möglich sind. Es ist aber keine Freigabe oder Kompatibilitätszusage für Schleim Browser.

- [Polestar: Vivaldi-Browser für Polestar 2 (22.12.2021)](https://investors.polestar.com/news-releases/news-release-details/polestar-brings-vivaldi-web-browser-polestar-2)
- [Polestar: Chrome und In-Car-Browsing (CES 2024)](https://www.polestar.com/global/news/what-polestar-did-at-ces-2024/)

### Volvo

Volvo dokumentiert Android Automotive OS mit Google-Diensten in Fahrzeugen und Modellgenerationen, darunter die Einführung im elektrischen XC40 und spätere Ausweitung auf weitere Modelle. Daraus folgt nicht, dass jedes Volvo-Modell, jede Modelljahresversion und jede Region die Android-Automotive-Browser-Kategorie oder eine fremde Browser-App unterstützt.

- [Volvo: Android-Infotainment mit integrierten Google-Funktionen (09.10.2019)](https://www.volvocars.com/de/media/press-releases/4ACFF2B5B9F05CDA/)
- [Volvo: Google-Partnerschaft und Android Automotive (21.05.2025)](https://www.volvocars.com/de/media/press-releases/7D91935ED79458BD/)

### Mercedes-Benz

Mercedes-Benz darf nicht pauschal als Android-Automotive-OS-Fahrzeug eingeordnet werden. Mercedes-Benz beschreibt MB.OS als eigenes Fahrzeugbetriebssystem. Die Zusammenarbeit mit Google umfasst unter anderem Karten- und KI-Funktionen, macht MB.OS aber nicht zu Android Automotive OS. Ältere MBUX-Ausgaben hatten je nach Fahrzeug und Ausstattung einen Browser, dessen Verfügbarkeit und Sperrverhalten fahrzeugspezifisch sind.

- [Mercedes-Benz: eigenes MB.OS und Google-Partnerschaft (22.02.2023)](https://group.mercedes-benz.com/company/news/mercedes-benz-and-google.html)
- [Mercedes-Benz: MB.OS im neuen CLA](https://media.mercedes-benz.com/en/press-kit/512dd185-9ea7-49cb-89b5-c24a2be1b257/article/864f744f-0589-41e3-ad39-bc20c057ec4d)
- [Mercedes-Benz MBUX-Betriebsanleitung – Browser nur abhängig von Verfügbarkeit; Anzeige während der Fahrt gesperrt](https://www.mbusa.com/content/dam/mb-nafta/us/owners/manuals/2021/Operators/MY21_GLB%20SUV_OM.pdf#page=259)

**Keine der genannten Herstellerreferenzen bestätigt Schleim-Browser-Kompatibilität.** Vor einer Aussage zu einem konkreten Fahrzeug müssen Modell, Baujahr/Modelljahr, Infotainment-Version, Land und App-Installationsweg separat geprüft werden.

## 6. Geplante technische Umsetzung

Vor einer Veröffentlichung müssen mindestens folgende Arbeiten abgeschlossen sein:

1. AAOS-Produktvariante oder separates Fahrzeug-Artefakt auf Basis der bestehenden GeckoView-App.
2. Offizielle Browser-Kategorie im Manifest und Einhaltung der Qualitätsregeln für geparkte Apps.
3. Registrierung und zuverlässige Beobachtung von `CarUxRestrictionsManager`.
4. Sofortige Sperrung sämtlicher Browser-Interaktionen, sobald die UX-Beschränkungen aktiv werden.
5. Sichere Wiederaufnahme einer vorherigen Sitzung nach erneut freigegebenem Parkzustand.
6. Geschützter Zugriff auf persönliche Profile, Passwörter und Zahlungsdaten.
7. Separater Android-Auto-Audiomodus mit MediaSession und MediaBrowser-/MediaLibrary-Service; keine Browseroberfläche.
8. Tests auf AAOS-Emulatoren, Android Auto Desktop Head Unit und kompatibler realer Hardware.
9. Prüfung der aktuellen Google-Play-Beta- und Early-Access-Vorgaben vor einer Verteilung außerhalb interner Tests.

Diese Punkte sind ein Entwicklungsplan und keine bereits vorhandenen Funktionen.

## 7. Test- und Freigabecheckliste

Vor einer späteren Freigabe müssen mindestens folgende Punkte dokumentiert getestet sein:

- Installierbarkeit und Start auf einem passenden AAOS-Emulator.
- Browsernavigation, Tabs, Lesezeichen und Profilverwaltung im freigegebenen Parkzustand.
- UX-Zustandswechsel während einer offenen Browsersitzung.
- Unmittelbare Sperrung sämtlicher Browserbedienelemente bei aktiven Beschränkungen.
- Keine Freigabe durch GPS-, Geschwindigkeits- oder Gangstellungs-Schätzungen.
- Wiederaufnahme nach erneuter Freigabe durch das Fahrzeug.
- Erhalt der offenen Tabs, ohne sensible Daten ungeschützt anzuzeigen.
- Android-Auto-Audiowiedergabe, Warteschlange, Vorlesen, Pause/Fortsetzen und Fahrzeugbedienung.
- Verhalten ohne Anmeldung, ohne Netzwerk und bei abgebrochener Verbindung.
- Google-Play-Qualitäts- und Beta-Freigaben.

## 8. Offizielle technische Quellen

- [Android for Cars – Übersicht](https://developer.android.com/training/cars)
- [Android Auto](https://developer.android.com/training/cars/platforms/android-auto)
- [Geparkte Apps für Android Auto und Android Automotive OS](https://developer.android.com/training/cars/parked)
- [Browser für Android Automotive OS](https://developer.android.com/training/cars/parked/browser)
- [Android Automotive OS](https://developer.android.com/training/cars/parked/automotive-os)
- [Qualitätsrichtlinien für Car-Apps](https://developer.android.com/docs/quality-guidelines/car-app-quality)
- [Medien-Apps für Fahrzeuge: MediaBrowserService/MediaLibraryService und MediaSession](https://developer.android.com/training/cars/media)
- [CarUxRestrictions API](https://developer.android.com/reference/android/car/drivingstate/CarUxRestrictions)
- [Android-for-Cars-Parked-Apps-Entwicklerskill](https://github.com/android/skills/tree/main/cars/android-for-cars-parked-apps)

---

[Zurück zur Dokumentationsübersicht](../README.md) · [Android-Anleitung](ANDROID-BROWSER.md)
