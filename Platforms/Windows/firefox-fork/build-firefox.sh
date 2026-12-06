#!/usr/bin/env bash
# Assemble a Schleim-branded Firefox runtime using Mozilla artifact builds.
# This mode is for branding, CSS, localization, WebExtension and asset changes;
# native C++/Rust Gecko changes require a separate full source build on a large runner.
set -euo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd -- "$SCRIPT_DIR/../../.." && pwd)"
SOURCE_DIR="${SCHLEIM_FIREFOX_SOURCE_DIR:-$SCRIPT_DIR/source/firefox}"
ARCH="${1:-x64}"

case "$ARCH" in
  x64) OBJDIR="obj-schleim-win64" ;;
  arm64) OBJDIR="obj-schleim-winarm64" ;;
  *) echo "Unsupported architecture: $ARCH" >&2; exit 2 ;;
esac

if [[ ! -x "$SOURCE_DIR/mach" ]]; then
  echo "Firefox source tree not found. Run prepare-source.ps1 first." >&2
  exit 2
fi
if [[ ! -f "$SOURCE_DIR/mozconfig" ]]; then
  echo "Firefox mozconfig missing. Run prepare-source.ps1 for $ARCH first." >&2
  exit 2
fi
if ! grep -q '^ac_add_options --enable-artifact-builds$' "$SOURCE_DIR/mozconfig"; then
  echo "Refusing to run a slow full source build: artifact mode is not enabled in $SOURCE_DIR/mozconfig." >&2
  exit 3
fi

cd "$SOURCE_DIR"
echo "Configuring Firefox $ARCH in Mozilla artifact-build mode."
./mach configure

echo "Preflighting Mozilla CI artifacts for Windows $ARCH."
./mach artifact install --verbose --no-tests

echo "Assembling local Schleim branding, CSS and browser assets over Mozilla artifacts."
./mach build
./mach package

BIN_DIR="$SOURCE_DIR/$OBJDIR/dist/bin"
if [[ ! -f "$BIN_DIR/firefox.exe" ]]; then
  echo "The artifact-based build did not produce $BIN_DIR/firefox.exe" >&2
  exit 1
fi

RUNTIME_ID="win-$ARCH"
OUTPUT_DIR="$REPO_ROOT/Platforms/Windows/vendor/firefox/$RUNTIME_ID"
rm -rf "$OUTPUT_DIR"
cp -a "$BIN_DIR/." "$OUTPUT_DIR/"
cp "$SOURCE_DIR/LICENSE" "$OUTPUT_DIR/MOZILLA-LICENSE.txt"
mkdir -p "$OUTPUT_DIR/licenses"
cp "$SOURCE_DIR/toolkit/content/license.html" "$OUTPUT_DIR/licenses/Firefox-third-party-license.html"
ARTIFACT_PROVENANCE="$(./mach artifact last 2>&1 || true)"
printf '%s\\n' "$ARTIFACT_PROVENANCE" > "$OUTPUT_DIR/MOZILLA-ARTIFACT-PROVENANCE.txt"

ADDON_STAGE="$(mktemp -d)"
trap 'rm -rf "$ADDON_STAGE"' EXIT
cp -a "$REPO_ROOT/extension/." "$ADDON_STAGE/"
cp "$REPO_ROOT/Platforms/Windows/assets/icon.png" "$ADDON_STAGE/firefox-icon.png"
cp "$REPO_ROOT/extension/firefox/manifest.json" "$ADDON_STAGE/manifest.json"
mkdir -p "$OUTPUT_DIR/distribution/extensions"
ADDON_XPI="$OUTPUT_DIR/distribution/extensions/schleim-browser@schnecke-schneck.xpi"
python - "$ADDON_STAGE" "$ADDON_XPI" <<'PY'
import json
import pathlib
import sys
import zipfile

source = pathlib.Path(sys.argv[1])
target = pathlib.Path(sys.argv[2])
manifest = json.loads((source / "manifest.json").read_text(encoding="utf-8"))
addon_id = manifest.get("browser_specific_settings", {}).get("gecko", {}).get("id")
if addon_id != "schleim-browser@schnecke-schneck":
    raise SystemExit("Firefox extension ID does not match the Native Messaging host allowlist.")
with zipfile.ZipFile(target, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
    for item in sorted(source.rglob("*")):
        if item.is_file() and ".git" not in item.parts:
            archive.write(item, item.relative_to(source).as_posix())
with zipfile.ZipFile(target, "r") as archive:
    if "manifest.json" not in archive.namelist():
        raise SystemExit("XPI archive is missing manifest.json.")
print(f"Packaged Firefox XPI: {target}")
PY

VERSION="$(tr -d '\\r\\n' < "$SOURCE_DIR/browser/config/version.txt")"
REVISION="$(git -C "$SOURCE_DIR" rev-parse HEAD)"
cat > "$OUTPUT_DIR/firefox-runtime.json" <<EOF
{
  "product": "Schleim Browser",
  "engine": "Gecko",
  "version": "$VERSION",
  "architecture": "$ARCH",
  "extensionId": "schleim-browser@schnecke-schneck",
  "extensionVersion": "3.22.1",
  "sourceRepository": "https://github.com/mozilla-firefox/firefox",
  "sourceRevision": "$REVISION",
  "buildMode": "mozilla-artifact-builds",
  "nativeEngineComponents": "Precompiled Mozilla CI artifacts",
  "locallyPackagedChanges": ["Schleim branding", "browser chrome CSS", "Firefox WebExtension", "browser assets"],
  "branding": "browser/branding/schleim",
  "license": "MPL-2.0"
}
EOF

cat > "$OUTPUT_DIR/THIRD-PARTY-NOTICES.md" <<EOF
# Third-party notices

This Schleim Browser runtime uses compatible precompiled Firefox/Gecko components
retrieved through Mozilla's documented artifact-build system.

Upstream source repository: https://github.com/mozilla-firefox/firefox
Source revision: $REVISION

The Firefox source tree contains files under multiple licenses. Consult
MOZILLA-LICENSE.txt, licenses/Firefox-third-party-license.html and
MOZILLA-ARTIFACT-PROVENANCE.txt for upstream licensing and artifact provenance.
The Schleim branding, browser-chrome CSS, WebExtension and Windows integration
are assembled from the Schleim Browser repository.

This artifact build changes browser resources and branding only. It does not
claim to contain locally recompiled C++ or Rust Gecko engine code. Any future
native engine changes require a separate full source build and validation.

Mozilla and Firefox are not used as the product's brand identity. The product
distributed by this repository is Schleim Browser.
EOF

echo "Schleim Browser artifact-based Firefox runtime staged at: $OUTPUT_DIR"
