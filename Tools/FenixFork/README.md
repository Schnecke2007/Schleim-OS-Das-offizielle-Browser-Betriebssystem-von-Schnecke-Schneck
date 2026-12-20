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

## Scope and build status

The workflow creates a branded Fenix **development APK**, not a signed public release. The native Settings entry and account-page route are integrated here. The encrypted cloud envelope parser and restore-resilience fixes are shared with the Windows integration, but full native Android password/profile parity still requires dedicated GeckoView/Fenix adapters and device-level verification. Do not treat a successful APK build alone as a completed release.

## Mozilla documentation

- https://source.firefox.dev/docs/mobile/android/
- https://source.firefox.dev/docs/mobile/android/fenix.html
- https://developer.android.com/training/cars/parked/automotive-os
- https://developer.android.com/reference/android/car/drivingstate/CarUxRestrictionsManager
