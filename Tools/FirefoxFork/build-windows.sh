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
python3 "$SCRIPT_DIR/prepare-firefox-source.py" --source "$SOURCE_DIR"

export MOZCONFIG="$SOURCE_DIR/mozconfig"
cd "$SOURCE_DIR"
./mach build
./mach package

DIST_DIR="$SOURCE_DIR/obj-schleim/dist"
FIREFOX_EXE="$(find "$DIST_DIR" -type f -iname firefox.exe -print -quit 2>/dev/null || true)"
[[ -n "$FIREFOX_EXE" && -s "$FIREFOX_EXE" ]] || fail "Build completed but a non-empty firefox.exe was not found below $DIST_DIR."
BIN_DIR="$(dirname "$FIREFOX_EXE")"

python3 - "$BIN_DIR" "$ADDON_ID" <<'PY'
import json, sys, zipfile
from pathlib import Path

root = Path(sys.argv[1])
addon_id = sys.argv[2]
archives = list(root.rglob("omni.ja"))
if not archives:
    raise SystemExit("No omni.ja resource archive found in the packaged Firefox application.")
found_manifest = found_newtab = found_icon = found_registry = False
for registry_file in root.rglob("built_in_addons.json"):
    try:
        payload = json.loads(registry_file.read_text(encoding="utf-8"))
    except (OSError, UnicodeDecodeError, json.JSONDecodeError):
        continue
    if any(item.get("addon_id") == addon_id for item in payload.get("builtins", [])):
        found_registry = True
for archive_path in archives:
    try:
        with zipfile.ZipFile(archive_path) as archive:
            names = archive.namelist()
            if any(name.lower().endswith("builtin-addons/schleim/manifest.json") for name in names):
                found_manifest = True
            if any(name.lower().endswith("builtin-addons/schleim/pages/newtab.html") for name in names):
                found_newtab = True
            if any(name.lower().endswith("builtin-addons/schleim/assets/icons/icon-128.png") for name in names):
                found_icon = True
            if not found_registry:
                for name in names:
                    if not name.lower().endswith("built_in_addons.json"):
                        continue
                    try:
                        payload = json.loads(archive.read(name).decode("utf-8"))
                    except (UnicodeDecodeError, json.JSONDecodeError):
                        continue
                    if any(item.get("addon_id") == addon_id for item in payload.get("builtins", [])):
                        found_registry = True
    except zipfile.BadZipFile:
        continue
if not found_manifest:
    raise SystemExit("The packaged browser does not contain the Schleim built-in add-on manifest.")
if not found_newtab:
    raise SystemExit("The packaged browser does not contain Schleim's new-tab page.")
if not found_icon:
    raise SystemExit("The packaged browser does not contain Schleim's nested icon assets.")
if not found_registry:
    raise SystemExit("AddonManager's built_in_addons.json does not register the Schleim Firefox add-on.")
print("Verified native Gecko package: firefox.exe + Schleim WebExtension manifest + new-tab UI + icon assets + AddonManager registration.")
PY

mkdir -p "$ARTIFACT_DIR"
rm -f \
  "$ARTIFACT_DIR/Schleim-Browser-Windows-x64.zip" \
  "$ARTIFACT_DIR/Schleim-Browser-Windows-x64-Installer.exe" \
  "$ARTIFACT_DIR/schleim-build-info.json" \
  "$ARTIFACT_DIR/binary-check.json"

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

cp "$SOURCE_DIR/schleim-build-info.json" "$ARTIFACT_DIR/schleim-build-info.json"
python3 - "$FIREFOX_EXE" "$ARTIFACT_DIR/Schleim-Browser-Windows-x64.zip" "$ARTIFACT_DIR/binary-check.json" <<'PY'
import hashlib, json, sys
from pathlib import Path
binary, package, output = map(Path, sys.argv[1:])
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
}, indent=2) + "\n", encoding="utf-8")
PY

while IFS= read -r -d '' installer; do
  cp "$installer" "$ARTIFACT_DIR/Schleim-Browser-Windows-x64-Installer.exe"
  break
done < <(find "$DIST_DIR" -type f \( -iname '*setup*.exe' -o -iname '*installer*.exe' \) -print0 2>/dev/null)

printf '\nNative Schleim Firefox artifact: %s\n' "$ARTIFACT_DIR/Schleim-Browser-Windows-x64.zip"
printf 'Executable: %s\n' "$FIREFOX_EXE"
