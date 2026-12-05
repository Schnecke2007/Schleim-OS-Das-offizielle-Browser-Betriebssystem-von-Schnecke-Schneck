# Schleim OS 3.22.5

## Mozilla engine updates

- Android now uses the currently configured stable Mozilla GeckoView release.
- The bundled GeckoView version is shown in Android settings.
- Windows compares the bundled Firefox runtime version in addition to the Schleim Browser application version.
- Mozilla engine updates can therefore be offered independently of changes to the Schleim interface.
- Windows packages are built only after the Mozilla signature has been validated.

## Security and updates

Android GeckoView is bundled with the app, so an engine update requires a newly built APK signed with the persistent release key. Windows receives updated installer and portable packages with the validated Firefox runtime. Installation remains user-confirmed.
