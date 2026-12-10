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

# The NSIS staging manifest is patched by prepare-firefox-source.py.
# Confirm the file was copied into instgen by Mozilla's nsis_stage.py before
# accepting the installer package as complete.
NSIS_AGB_SOURCE="$SOURCE_DIR/browser/installer/windows/nsis/schleim-agb-de.txt"
NSIS_CONFIG_DIR="$SOURCE_DIR/obj-schleim/browser/installer/windows/instgen"
[[ -s "$NSIS_AGB_SOURCE" ]] || fail "The generated Schnecke-Schneck AGB text is missing: $NSIS_AGB_SOURCE"

./mach package
[[ -s "$NSIS_CONFIG_DIR/schleim-agb-de.txt" ]] || fail "Mozilla NSIS staging did not copy the Schnecke-Schneck AGB into instgen."
cmp -s "$NSIS_AGB_SOURCE" "$NSIS_CONFIG_DIR/schleim-agb-de.txt" || fail "The staged Schnecke-Schneck AGB file differs from the generated legal text."

DIST_DIR="$SOURCE_DIR/obj-schleim/dist"
FIREFOX_EXE="$(find "$DIST_DIR" -type f -iname firefox.exe -print -quit 2>/dev/null || true)"
[[ -n "$FIREFOX_EXE" && -s "$FIREFOX_EXE" ]] || fail "Build completed but a non-empty firefox.exe was not found below $DIST_DIR."
BIN_DIR="$(dirname "$FIREFOX_EXE")"

FIREFOX_PACKAGE="$(find "$DIST_DIR" -maxdepth 1 -type f -iname 'firefox-*.win64.zip' -print 2>/dev/null | sort | head -n 1)"
[[ -n "$FIREFOX_PACKAGE" && -s "$FIREFOX_PACKAGE" ]] || fail "mach package did not produce the expected Firefox Windows distribution ZIP in $DIST_DIR."

FIREFOX_INSTALLER="$(find "$DIST_DIR" -maxdepth 1 -type f -iname 'firefox-*.win64.installer.exe' -print 2>/dev/null | sort | head -n 1)"
[[ -n "$FIREFOX_INSTALLER" && -s "$FIREFOX_INSTALLER" ]] || fail "mach package did not produce the expected Firefox Windows installer in $DIST_DIR."

python3 "$SCRIPT_DIR/verify_package.py" "$BIN_DIR" "$FIREFOX_PACKAGE" "$ADDON_ID"
python3 "$SCRIPT_DIR/tests/test_portable_launcher.py"

[[ -s "$SOURCE_DIR/schleim-build-info.json" ]] || fail "The generated Schleim build metadata file is missing."

mkdir -p "$ARTIFACT_DIR"
rm -f \
  "$ARTIFACT_DIR/Schleim-Browser-Windows-x64.zip" \
  "$ARTIFACT_DIR/Schleim-Browser-Windows-x64-Portable.exe" \
  "$ARTIFACT_DIR/Schleim-Browser-Windows-x64-Installer.exe" \
  "$ARTIFACT_DIR/schleim-build-info.json" \
  "$ARTIFACT_DIR/binary-check.json"

# Build a self-extracting portable EXE. Its browser files and profile are kept
# in a sibling folder, so the user can move the EXE and that folder together.
MOZBUILD_STATE_PATH="${MOZBUILD_STATE_PATH:-/d/mozbuild-state}"
MAKENSIS="$MOZBUILD_STATE_PATH/nsis/bin/makensis.exe"
[[ -s "$MAKENSIS" ]] || fail "MozillaBuild NSIS compiler is missing: $MAKENSIS"
PORTABLE_EXE="$ARTIFACT_DIR/Schleim-Browser-Windows-x64-Portable.exe"
BROWSER_DIR_WIN="$(cygpath -aw "$BIN_DIR")"
PORTABLE_EXE_WIN="$(cygpath -aw "$PORTABLE_EXE")"
AGB_FILE="$SOURCE_DIR/browser/installer/windows/nsis/schleim-agb-de.txt"
[[ -s "$AGB_FILE" ]] || fail "The generated AGB file for the portable EXE is missing."
AGB_FILE_WIN="$(cygpath -aw "$AGB_FILE")"
BUILD_ID="${GITHUB_SHA:-$(git -C "$REPO_ROOT" rev-parse HEAD)}"
"$MAKENSIS" /V2 \
  "/DBROWSER_DIR=$BROWSER_DIR_WIN" \
  "/DOUTPUT_FILE=$PORTABLE_EXE_WIN" \
  "/DPORTABLE_BUILD_ID=$BUILD_ID" \
  "/DAGB_FILE=$AGB_FILE_WIN" \
  "$SCRIPT_DIR/portable-launcher.nsi"
[[ -s "$PORTABLE_EXE" ]] || fail "NSIS did not create the portable Schleim Browser EXE."

cp "$FIREFOX_INSTALLER" "$ARTIFACT_DIR/Schleim-Browser-Windows-x64-Installer.exe"
cp "$SOURCE_DIR/schleim-build-info.json" "$ARTIFACT_DIR/schleim-build-info.json"

python3 - "$FIREFOX_EXE" "$PORTABLE_EXE" "$ARTIFACT_DIR/Schleim-Browser-Windows-x64-Installer.exe" "$ARTIFACT_DIR/binary-check.json" <<'PY'
import hashlib, json, sys
from pathlib import Path
binary, portable, installer, output = map(Path, sys.argv[1:])
def digest(path):
    h = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()
output.write_text(json.dumps({
    "binary": binary.name,
    "binary_sha256": digest(binary),
    "portable": portable.name,
    "portable_sha256": digest(portable),
    "installer": installer.name,
    "installer_sha256": digest(installer),
}, indent=2) + "\n", encoding="utf-8")
PY

printf '\nPortable Schleim Firefox artifact: %s\n' "$PORTABLE_EXE"
printf 'Installer: %s\n' "$ARTIFACT_DIR/Schleim-Browser-Windows-x64-Installer.exe"
printf 'Executable: %s\n' "$FIREFOX_EXE"
