# Schleim Browser – native Android Firefox fork

This is a Mozilla Fenix / Android Components / GeckoView fork pinned to the same Firefox 161.0.1 source revision used by the native Windows fork.

- Upstream: https://github.com/mozilla-firefox/firefox
- Upstream tag: `FIREFOX_161_0_1_RELEASE`
- Pinned revision: `UPSTREAM_REVISION`
- Android application ID: `de.schneckeschneck.schleimbrowser`
- Engine: GeckoView
- Shared UI and account page: packaged Schleim OS WebExtension
- Theme: fixed Schleim brown palette (`#251205`) and white text
- DNS: fixed NextDNS resolver as configured by the Schleim project

## Build

Run from the repository root:

```bash
bash Tools/FenixFork/bootstrap-android.sh
bash Tools/FenixFork/build-android.sh
```

Set `SCHLEIM_FIREFOX_SOURCE` to use a clean checkout at the pinned revision. The bootstrap script refuses to overwrite a checkout at another revision.

The Android Settings screen receives a native **Schleim OS → Schleim-Konto** entry. Fenix obtains the built-in WebExtension's actual `moz-extension://` base URL from GeckoView and opens the bundled account preferences page. No extension UUID is guessed.

## Android Automotive OS

The browser is in the Android Automotive OS browser category, which is a parked-app category. The fork uses the official `android.car` `CarUxRestrictionsManager` API. It reads `isRequiresDistractionOptimization`, listens for changes, and blocks the browser surface while restrictions are active. If the car service is unavailable, the UI fails closed. It does not infer parked state from speed or gear and does not mark the browser as distraction-optimized.

This is **Android Automotive OS**, not a browser for the projected Android Auto interface. Google lists browsers as an Android Automotive OS parked-app category; Android Auto does not offer a generic browser category.

## Native shared profile

The packaged Schleim account page uses the same ZIP profile schema and AES-256-GCM/PBKDF2WithHmacSHA256 envelope as Windows and the existing Android browser implementation. Fenix reads and writes saved passwords through its own encrypted GeckoView `SyncableLoginsStorage`; it does not create a second plaintext password store. Bookmarks, history and open tabs use the same WebExtension APIs and common profile serializer as desktop Firefox. Cookies, active website sessions and private windows remain excluded.

Password snapshots above the supported 20,000 web-login limit are rejected rather than silently truncated. Import reports added, updated, unchanged and rejected entries and stops the restore as a partial failure if any section could not be completed.

## Build and release outputs

The workflow builds two APKs from the pinned Firefox 161.0.1 source:
- `Schleim-Fenix-Android-shell-debug.apk` for development and debugging.
- `Schleim-Browser-Android-3.23.0.apk`, the universal release APK with package ID `de.schneckeschneck.schleimbrowser`, version code 35 and version name 3.23.0.

The release APK uses the Gradle debug signing configuration available to local automation builds. Because GitHub runners generate a new debug key per run, Android may require uninstalling an older debug-signed Schleim Browser before installing this APK. Verify the SHA-256 from the build metadata before distribution. The build workflow is not a substitute for testing on a physical Android device.

The native settings entry, account-page route and native password bridge are compiled into Fenix. A successful CI build verifies compilation and APK packaging; Android Automotive behavior and full restore behavior still need emulator/device testing against the relevant Android services.

## Mozilla documentation

- https://source.firefox.dev/docs/mobile/android/
- https://source.firefox.dev/docs/mobile/android/fenix.html
- https://developer.android.com/training/cars/parked/automotive-os
- https://developer.android.com/reference/android/car/drivingstate/CarUxRestrictionsManager
