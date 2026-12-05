#!/usr/bin/env bash
# Run this script from the MozillaBuild shell after prepare-source.ps1.
set -euo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd -- "$SCRIPT_DIR/../../.." && pwd)"
SOURCE_DIR="$SCRIPT_DIR/source/firefox"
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

cd "$SOURCE_DIR"
./mach configure
./mach build
./mach package

BIN_DIR="$SOURCE_DIR/$OBJDIR/dist/bin"
if [[ ! -f "$BIN_DIR/firefox.exe" ]]; then
  echo "The source build did not produce $BIN_DIR/firefox.exe" >&2
  exit 1
fi

OUTPUT_DIR="$REPO_ROOT/Platforms/Windows/vendor/firefox"
rm -rf "$OUTPUT_DIR"
mkdir -p "$OUTPUT_DIR/BrowserTheme"
cp -a "$BIN_DIR/." "$OUTPUT_DIR/"
cp "$SOURCE_DIR/browser/branding/schleim/theme/userChrome.css" "$OUTPUT_DIR/BrowserTheme/userChrome.css"
cp "$SOURCE_DIR/LICENSE" "$OUTPUT_DIR/MOZILLA-LICENSE.txt"

VERSION="$(tr -d '\r\n' < "$SOURCE_DIR/browser/config/version.txt")"
REVISION="$(git -C "$SOURCE_DIR" rev-parse HEAD)"
cat > "$OUTPUT_DIR/firefox-runtime.json" <<EOF
{
  "product": "Schleim Browser",
  "engine": "Gecko",
  "version": "$VERSION",
  "architecture": "$ARCH",
  "sourceRepository": "https://github.com/mozilla-firefox/firefox",
  "sourceRevision": "$REVISION",
  "branding": "browser/branding/schleim",
  "license": "MPL-2.0"
}
EOF

cat > "$OUTPUT_DIR/THIRD-PARTY-NOTICES.md" <<EOF
# Third-party notices

This Firefox-derived executable was built from the Mozilla Firefox source repository:
https://github.com/mozilla-firefox/firefox

Source revision: $REVISION

The source is licensed under the Mozilla Public License 2.0. The build uses the
Schleim Browser branding files and profile chrome theme stored in this repository.
The complete corresponding source revision and our build configuration are
identified above and in the Schleim Browser source repository.

Mozilla and Firefox are not product names or trademarks used to brand this
distribution. The product distributed by this repository is Schleim Browser.
EOF

echo "Schleim Firefox fork runtime staged at: $OUTPUT_DIR"
