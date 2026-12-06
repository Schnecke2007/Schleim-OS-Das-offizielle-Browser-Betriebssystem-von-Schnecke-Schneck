#!/usr/bin/env bash
set -Eeuo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd -- "$SCRIPT_DIR/../.." && pwd)"
PIN="$(tr -d '\r\n' < "$SCRIPT_DIR/UPSTREAM_REVISION")"
SOURCE_DIR="${SCHLEIM_FIREFOX_SOURCE:-$HOME/mozilla-source/firefox}"
ARTIFACT_DIR="${SCHLEIM_FIREFOX_ARTIFACTS:-$REPO_ROOT/artifacts/firefox-windows-x64}"

fail() { printf 'ERROR: %s\n' "$*" >&2; exit 1; }

if [[ "$(uname -s)" != MINGW* && "$(uname -s)" != MSYS* && "${OS:-}" != Windows_NT ]]; then
  fail "This script builds Windows binaries and must run inside MozillaBuild on Windows. Current host: $(uname -s)."
fi
if [[ ! -x "$SOURCE_DIR/mach" && ! -f "$SOURCE_DIR/mach" ]]; then
  fail "Firefox source not found at '$SOURCE_DIR'. Clone Mozilla Firefox and run its bootstrap first; see Platforms/Windows/README.firefox-fork.md."
fi
if [[ ! -d "$SOURCE_DIR/.git" ]]; then
  fail "'$SOURCE_DIR' is not a Git checkout."
fi
if [[ "$(git -C "$SOURCE_DIR" rev-parse HEAD)" != "$PIN" ]]; then
  fail "Mozilla checkout is not pinned to $PIN. Refusing an unreviewed upstream revision."
fi

python3 -m pip install --user -r "$SCRIPT_DIR/requirements.txt"
python3 "$SCRIPT_DIR/prepare-firefox-source.py" --source "$SOURCE_DIR"

cd "$SOURCE_DIR"
./mach build
./mach package

DIST_DIR="$SOURCE_DIR/obj-schleim/dist"
FIREFOX_EXE="$(find "$DIST_DIR" -type f -iname firefox.exe -print -quit 2>/dev/null || true)"
[[ -n "$FIREFOX_EXE" ]] || fail "Build completed but firefox.exe was not found below $DIST_DIR."
BIN_DIR="$(dirname "$FIREFOX_EXE")"
[[ -s "$FIREFOX_EXE" ]] || fail "Packaged firefox.exe is empty."

rm -rf "$ARTIFACT_DIR"
mkdir -p "$ARTIFACT_DIR"
python3 - "$BIN_DIR" "$ARTIFACT_DIR/Schleim-Browser-Windows-x64.zip" <<'PY'
import sys, zipfile
from pathlib import Path
root, target = map(Path, sys.argv[1:])
with zipfile.ZipFile(target, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=6) as archive:
    for file in sorted(root.rglob("*")):
        if file.is_file():
            archive.write(file, file.relative_to(root).as_posix())
print(f"Created {target} ({target.stat().st_size} bytes)")
PY
cp "$SOURCE_DIR/schleim-build-info.json" "$ARTIFACT_DIR/"
printf '{"binary":"firefox.exe","sha256":"%s"}\n' "$(sha256sum "$FIREFOX_EXE" | awk '{print $1}')" > "$ARTIFACT_DIR/binary-check.json"
printf '\nBuild artifact: %s\n' "$ARTIFACT_DIR/Schleim-Browser-Windows-x64.zip"
printf 'Executable: %s\n' "$FIREFOX_EXE"
