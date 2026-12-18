# Car integration: Android Auto and Android Automotive OS

**Status: 18 December 2026 · Schleim OS 3.22.6**

> **Important: car features are not available in Schleim OS 3.22.6.** The current Android app is a phone browser. It does not currently include an Android Auto media integration or an Android Automotive OS browser. This guide records the verified platform status and the requirements for a future implementation. It is not an installation guide for an existing in-car app.

## 1. Schleim OS status

| Platform | Status in 3.22.6 |
|---|---|
| Android phone | Standalone GeckoView browser, APK Alpha 34 |
| Android Auto | No Schleim OS app or audio integration released |
| Android Automotive OS | No Schleim Browser build, vehicle approval or parked-mode lock implemented |

There is currently no download to install in a vehicle or activate in Android Auto. No specific vehicle model has been tested with Schleim Browser.

## 2. Android Auto and Android Automotive OS are different

### Android Auto

Android Auto projects selected phone-app features onto a vehicle display. The app generally runs on the phone. Google allows only specific app categories and interfaces designed for car use.

**A general-purpose web browser is not a supported Android Auto app category.** On Android 15 and later, Android Auto can run selected, explicitly supported parked-app categories directly on the head unit. The browser category is explicitly not one of them. Android Auto exits a parked app when vehicle motion is detected. Audio/media apps are separate and can play audio while driving. Schleim Browser must not be disguised as a media app. A full address bar, tabs, arbitrary web browsing and free text entry must not be exposed through a custom Android Auto interface.

A future Schleim OS companion mode is planned only as a genuine audio app, for example to read saved articles aloud. This requires Android media architecture using `MediaBrowserService` or `MediaLibraryService` and `MediaSession`. Playback, queue, metadata and vehicle controls must comply with media-app policies and quality requirements. This integration is not implemented yet.

### Android Automotive OS (AAOS)

Android Automotive OS is an Android-based infotainment operating system that runs directly in the vehicle. An AAOS app is installed on the vehicle system; it is not a projection of the phone app.

Google lists browsers as a separate category of parked apps on Android Automotive OS. This browser category is currently in beta and does not apply to Android Auto. A future Schleim Browser build for this category must, among other things, declare an exported activity entry with `android.intent.category.APP_BROWSER` and meet parked-app requirements.

Availability on Google Play depends on the applicable beta/early-access programme and approval status. An APK that can technically be installed does not automatically mean that a vehicle or a public Play track accepts the app.

## 3. Safety logic for a future AAOS browser

The full browser must only be usable when the vehicle system permits it. The app must not infer the parked state from speed, GPS, gear selection or elapsed time.

The intended implementation must use the official vehicle UX interface:

- `CarUxRestrictionsManager`: obtains the current vehicle distraction restrictions and allows the app to observe changes.
- `CarUxRestrictions`: contains the restriction state supplied by the vehicle system.
- `isRequiresDistractionOptimization()`: indicates whether the current situation permits only distraction-optimized activities.

**Intended behaviour:**

1. On startup and whenever the state changes, the app reads the current UX state from the vehicle system.
2. When distraction optimization is not required, the parked browser interface may be enabled.
3. As soon as distraction restrictions are active, the entire browser interface is immediately locked. The address bar, text entry, navigation, tabs, bookmarks, downloads and all other interactive browser features become unavailable.
4. An operating-system restriction must not be overridden by an app setting or a self-made speed check.
5. The app must not mark the browser activity as `distractionOptimized=true` to force use while driving.
6. After the vehicle system grants access again, the app may restore the previous session if the profile state is still available.

Where the vehicle platform allows it, the lock message should explain that browser use is unavailable while driving for safety reasons. A custom message must not cover or bypass a native safety restriction.

## 4. Privacy on shared vehicle displays

A vehicle may be used by multiple people. A future AAOS build must therefore not display personal browser information without checks.

At minimum, the following safeguards are required:

- Profile unlock using suitable user authentication.
- No automatic display of saved passwords or payment details without profile approval.
- Clear consent before personal browser data is transferred to or stored in the vehicle.
- Separation between the vehicle profile and the phone profile.
- No transfer of cookies, active website sessions or secret token stores without an explicitly reviewed secure mechanism.

## 5. Vehicle manufacturers and platforms

A manufacturer name or the label “Google built-in” is not enough to establish compatibility with an Android app. The actual operating system in the specific vehicle, its version, Play Store availability, market, manufacturer approval and supported app category all matter.

### Polestar

Polestar officially announced the Vivaldi browser for the Polestar 2 with Android Automotive OS. Polestar later described the introduction of Chrome, initially in beta and specifically for use while parked. This shows that browsers can be available on some AAOS vehicles. It is not an approval or compatibility statement for Schleim Browser.

- [Polestar: Vivaldi browser for Polestar 2 (22 Dec 2021)](https://investors.polestar.com/news-releases/news-release-details/polestar-brings-vivaldi-web-browser-polestar-2)
- [Polestar: Chrome and in-car browsing (CES 2024)](https://www.polestar.com/global/news/what-polestar-did-at-ces-2024/)

### Volvo

Volvo documents Android Automotive OS with Google services in vehicles and model generations, including its introduction in the electric XC40 and later expansion to other models. This does not mean that every Volvo model, model year and market supports the Android Automotive browser category or a third-party browser app.

- [Volvo: Android infotainment with Google built-in (9 Oct 2019)](https://www.volvocars.com/intl/media/press-releases/45E5CBD77D1A95FD/)
- [Volvo: Google partnership and Android Automotive (21 May 2025)](https://www.volvocars.com/intl/media/press-releases/D82A543235AC4F26/)

### Mercedes-Benz

Mercedes-Benz must not be classified generally as an Android Automotive OS vehicle. Mercedes-Benz describes MB.OS as its own vehicle operating system. Its cooperation with Google includes map and AI features, but that does not make MB.OS Android Automotive OS. Older MBUX versions had a browser in certain vehicles and configurations; availability and lock behaviour are vehicle-specific.

- [Mercedes-Benz: its own MB.OS and Google partnership (22 Feb 2023)](https://group.mercedes-benz.com/company/news/mercedes-benz-and-google.html)
- [Mercedes-Benz: MB.OS in the new CLA](https://media.mercedes-benz.com/en/press-kit/512dd185-9ea7-49cb-89b5-c24a2be1b257/article/864f744f-0589-41e3-ad39-bc20c057ec4d)
- [Mercedes-Benz MBUX owner's manual – browser availability depends on equipment; display blocked while driving](https://www.mbusa.com/content/dam/mb-nafta/us/owners/manuals/2021/Operators/MY21_GLB%20SUV_OM.pdf#page=259)

**None of these manufacturer references confirms Schleim Browser compatibility.** Before making a statement about a specific vehicle, verify its model, model year, infotainment version, country and app-installation path separately.

## 6. Planned technical implementation

Before release, at least the following work must be completed:

1. AAOS product flavour or separate vehicle artifact based on the existing GeckoView app.
2. Official browser category in the manifest and compliance with parked-app quality rules.
3. Registration and reliable observation of `CarUxRestrictionsManager`.
4. Immediate blocking of every browser interaction when UX restrictions become active.
5. Safe resumption of the previous session after the vehicle permits parked use again.
6. Protected access to personal profiles, passwords and payment data.
7. Separate Android Auto audio mode using MediaSession and MediaBrowser/MediaLibrary service; no browser interface.
8. Tests on AAOS emulators, Android Auto Desktop Head Unit and compatible real hardware.
9. Review of current Google Play beta and early-access requirements before distribution beyond internal testing.

These are a development plan, not existing features.

## 7. Test and approval checklist

Before a future release, document and test at least:

- Installation and startup on a suitable AAOS emulator.
- Browser navigation, tabs, bookmarks and profile management when parked access is granted.
- UX state changes during an open browser session.
- Immediate blocking of all browser controls when restrictions are active.
- No unlocking based on GPS, speed or gear-selection estimates.
- Resumption after the vehicle grants access again.
- Preservation of open tabs without exposing sensitive data.
- Android Auto audio playback, queue, read-aloud, pause/resume and vehicle controls.
- Behaviour without sign-in, without network and after interrupted connections.
- Google Play quality and beta approvals.

## 8. Official technical references

- [Android for Cars overview](https://developer.android.com/training/cars)
- [Android Auto](https://developer.android.com/training/cars/platforms/android-auto)
- [Parked apps for Android Auto and Android Automotive OS](https://developer.android.com/training/cars/parked)
- [Browsers for Android Automotive OS](https://developer.android.com/training/cars/parked/browser)
- [Android Automotive OS](https://developer.android.com/training/cars/parked/automotive-os)
- [Car app quality guidelines](https://developer.android.com/docs/quality-guidelines/car-app-quality)
- [Media apps for cars: MediaBrowserService/MediaLibraryService and MediaSession](https://developer.android.com/training/cars/media)
- [CarUxRestrictions API](https://developer.android.com/reference/android/car/drivingstate/CarUxRestrictions)
- [Android for Cars parked-apps developer skill](https://github.com/android/skills/tree/main/cars/android-for-cars-parked-apps)

---

[Back to documentation overview](../README.md) · [Android guide](ANDROID-BROWSER.md)
