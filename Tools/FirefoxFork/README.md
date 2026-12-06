# Firefox fork build tools

- `UPSTREAM_REVISION`: pinned upstream Mozilla Firefox commit.
- `mozconfig`: artifact-mode Windows x64 configuration with Schleim branding.
- `prepare-firefox-source.py`: applies Schleim product strings and icon assets to a clean pinned Mozilla checkout.
- `build-windows.sh`: builds and packages the native Firefox application from MozillaBuild on Windows.

See `Platforms/Windows/README.firefox-fork.md` for setup and execution.
