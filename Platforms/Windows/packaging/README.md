# Windows packaging

The Firefox fork produces two distinct outputs per architecture:

- An installer EXE generated from `SchleimBrowser.iss`.
- A portable ZIP containing the launcher, the architecture-matched Firefox runtime, the Gecko extension, and the native messaging host.

The installer is per-user and does not request administrator rights. Connecting a WireGuard tunnel may trigger a separate Windows elevation prompt because WireGuard installs a system tunnel service.

The launcher registers the Native Messaging manifest in the current user's Firefox registry path on first browser launch. The uninstaller calls `SchleimBrowser.exe --unregister-native-host` before removing application files.

For a portable folder, launch `SchleimBrowser.exe --portable`. Before deleting a portable folder, run `SchleimBrowser.exe --portable --unregister-native-host` to remove its user-level Firefox Native Messaging registration.

The generated packages are not considered releasable until the complete Firefox x64/ARM64 source builds, extension loading, account/cloud restore, password fill, WireGuard actions, installation and portable-mode tests all pass.
