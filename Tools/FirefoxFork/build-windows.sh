#!/usr/bin/env bash
set -Eeuo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd -- "$SCRIPT_DIR/../.." && pwd)"
PIN="$(tr -d '\r\n' < "$SCRIPT_DIR/UPSTREAM_REVISION")"
SOURCE_DIR="${SCHLEIM_FIREFOX_SOURCE:-$HOME/mozilla-source/firefox}"
ARTIFACT_DIR="${SCHLEIM_FIREFOX_ARTIFACTS:-$REPO_ROOT/artifacts/firefox-windows-x64}"
ADDON_ID="schleim-os-firefox@schneckeschneck.de"

fail() { printf 'ERROR: %s\n' "$*" >&2; exit 1; }

case "$(uname -s)" in
  MINGW*|MSYS*) ;;
  *) [[ "${OS:-}" == "Windows_NT" ]] || fail "This script builds Windows binaries and must run inside MozillaBuild on Windows. Current host: $(uname -s)." ;;
esac

[[ -f "$SOURCE_DIR/mach" ]] || fail "Firefox source not found at '$SOURCE_DIR'. Run bootstrap-windows.sh first; see Platforms/Windows/README.firefox-fork.md."
[[ -d "$SOURCE_DIR/.git" ]] || fail "'$SOURCE_DIR' is not a Git checkout."
[[ "$(git -C "$SOURCE_DIR" rev-parse HEAD)" == "$PIN" ]] || fail "Mozilla checkout is not pinned to $PIN. Refusing an unreviewed upstream revision."

python3 -m pip install --user -r "$SCRIPT_DIR/requirements.txt"
python3 "$SCRIPT_DIR/tests/test_package_verification.py"
python3 "$SCRIPT_DIR/prepare-firefox-source.py" --source "$SOURCE_DIR"

export MOZCONFIG="$SOURCE_DIR/mozconfig"
cd "$SOURCE_DIR"
./mach build

# Mozilla's NSIS step runs from obj-schleim/browser/installer/windows.
# The custom AGB text is generated in the source nsis directory, but Firefox
# does not stage that extra file automatically. Copy it next to installer.nsi
# before packaging so MUI_PAGE_LICENSE can embed the actual Schnecke-Schneck AGB.
NSIS_AGB_SOURCE="$SOURCE_DIR/browser/installer/windows/nsis/schleim-agb-de.txt"
NSIS_OBJECT_DIR="$SOURCE_DIR/obj-schleim/browser/installer/windows"
[[ -s "$NSIS_AGB_SOURCE" ]] || fail "The generated Schnecke-Schneck AGB text is missing: $NSIS_AGB_SOURCE"
mkdir -p "$NSIS_OBJECT_DIR"
cp "$NSIS_AGB_SOURCE" "$NSIS_OBJECT_DIR/schleim-agb-de.txt"
cmp -s "$NSIS_AGB_SOURCE" "$NSIS_OBJECT_DIR/schleim-agb-de.txt" || fail "The Schnecke-Schneck AGB text was not staged for NSIS."

./mach package

DIST_DIR="$SOURCE_DIR/obj-schleim/dist"
FIREFOX_EXE="$(find "$DIST_DIR" -type f -iname firefox.exe -print -quit 2>/dev/null || true)"
[[ -n "$FIREFOX_EXE" && -s "$FIREFOX_EXE" ]] || fail "Build completed but a non-empty firefox.exe was not found below $DIST_DIR."
BIN_DIR="$(dirname "$FIREFOX_EXE")"

FIREFOX_PACKAGE="$(find "$DIST_DIR" -maxdepth 1 -type f -iname 'firefox-*.win64.zip' -print 2>/dev/null | sort | head -n 1)"
[[ -n "$FIREFOX_PACKAGE" && -s "$FIREFOX_PACKAGE" ]] || fail "mach package did not produce the expected Firefox Windows distribution ZIP in $DIST_DIR."

FIREFOX_INSTALLER="$(find "$DIST_DIR" -maxdepth 1 -type f -iname 'firefox-*.win64.installer.exe' -print 2>/dev/null | sort | head -n 1)"
[[ -n "$FIREFOX_INSTALLER" && -s "$FIREFOX_INSTALLER" ]] || fail "mach package did not produce the expected Firefox Windows installer in $DIST_DIR."

python3 "$SCRIPT_DIR/verify_package.py" "$BIN_DIR" "$FIREFOX_PACKAGE" "$ADDON_ID"

[[ -s "$SOURCE_DIR/schleim-build-info.json" ]] || fail "The generated Schleim build metadata file is missing."

mkdir -p "$ARTIFACT_DIR"
rm -f \
  "$ARTIFACT_DIR/Schleim-Browser-Windows-x64.zip" \
  "$ARTIFACT_DIR/Schleim-Browser-Windows-x64-Installer.exe" \
  "$ARTIFACT_DIR/schleim-build-info.json" \
  "$ARTIFACT_DIR/binary-check.json"

# Keep Mozilla's complete, verified distribution intact instead of rebuilding
# a ZIP from dist/bin. The matching official installer is shipped alongside it.
cp "$FIREFOX_PACKAGE" "$ARTIFACT_DIR/Schleim-Browser-Windows-x64.zip"
cp "$FIREFOX_INSTALLER" "$ARTIFACT_DIR/Schleim-Browser-Windows-x64-Installer.exe"
cp "$SOURCE_DIR/schleim-build-info.json" "$ARTIFACT_DIR/schleim-build-info.json"

python3 - "$FIREFOX_EXE" "$ARTIFACT_DIR/Schleim-Browser-Windows-x64.zip" "$ARTIFACT_DIR/Schleim-Browser-Windows-x64-Installer.exe" "$ARTIFACT_DIR/binary-check.json" <<'PY'
import hashlib, json, sys
from pathlib import Path
binary, package, installer, output = map(Path, sys.argv[1:])
def digest(path):
    h = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()
output.write_text(json.dumps({
    "binary": binary.name,
    "binary_sha256": digest(binary),
    "package": package.name,
    "package_sha256": digest(package),
    "installer": installer.name,
    "installer_sha256": digest(installer),
}, indent=2) + "\n", encoding="utf-8")
PY

printf '\nNative Schleim Firefox artifact: %s\n' "$ARTIFACT_DIR/Schleim-Browser-Windows-x64.zip"
printf 'Installer: %s\n' "$ARTIFACT_DIR/Schleim-Browser-Windows-x64-Installer.exe"
printf 'Executable: %s\n' "$FIREFOX_EXE"
