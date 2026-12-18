# Schleim Browser – Android Fenix fork foundation

This directory pins the official Mozilla Firefox for Android source used as the Android browser foundation. The pin intentionally matches the native Windows fork's Mozilla Firefox 161.0.1 revision.

- Upstream repository: https://github.com/mozilla-firefox/firefox
- Upstream tag: `FIREFOX_161_0_1_RELEASE`
- Pinned revision: `UPSTREAM_REVISION`
- Android architecture: Mozilla Fenix, Android Components, GeckoView
- Initial build mode: Mozilla Android artifact mode. Fenix and Android Components are built from the pinned source; the GeckoView native engine is supplied by Mozilla's matching build artifacts.
- Build sequence: `./mach build` followed by `./mach gradle fenix:assembleDebug`

The former `mozilla-mobile/firefox-android` repository is archived. Current Fenix, Android Components and GeckoView development is maintained in Mozilla's Firefox source repository. This fork therefore does not import an outdated archived Fenix tree.

## Build

Run from the Schleim OS repository root:

```bash
bash Tools/FenixFork/bootstrap-android.sh
bash Tools/FenixFork/build-android.sh
```

Set `SCHLEIM_FIREFOX_SOURCE` to use an existing clean checkout. The bootstrap script refuses to overwrite a checkout at another revision.

The CI workflow builds and uploads a **Mozilla Fenix baseline APK only**. It is not labelled or published as Schleim Browser. The existing GeckoView-based Schleim Android app remains untouched until the Fenix fork has its own branding, built-in Schleim extension, native account settings, shared profile/backup integration, DNS policy, Android Auto media mode and Automotive UX restrictions implemented and tested.

## Mozilla build documentation

- https://source.firefox.dev/docs/mobile/android/
- https://source.firefox.dev/docs/mobile/android/fenix.html

Mozilla documents `./mach gradle fenix:assembleDebug` as the Fenix Gradle task. The preceding `./mach build` configures the Android object directory and retrieves the matching GeckoView artifacts in artifact mode. GeckoView, Android Components and the Fenix frontend are separate layers in the same Mozilla source tree.
