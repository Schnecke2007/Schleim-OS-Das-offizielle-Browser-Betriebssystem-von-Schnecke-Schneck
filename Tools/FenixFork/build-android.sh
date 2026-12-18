#!/usr/bin/env bash
set -Eeuo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd -- "$SCRIPT_DIR/../.." && pwd)"
PIN="$(tr -d '\r\n' < "$SCRIPT_DIR/UPSTREAM_REVISION")"
SOURCE_DIR="${SCHLEIM_FIREFOX_SOURCE:-$HOME/mozilla-source/firefox-android}"
ARTIFACT_DIR="${SCHLEIM_FENIX_ARTIFACTS:-$REPO_ROOT/artifacts/schleim-fenix-android-shell}"

fail() { printf 'ERROR: %s\n' "$*" >&2; exit 1; }

[[ -f "$SOURCE_DIR/mach" ]] || fail "Mozilla Firefox source not found at '$SOURCE_DIR'. Run bootstrap-android.sh first."
[[ -d "$SOURCE_DIR/.git" ]] || fail "'$SOURCE_DIR' is not a Git checkout."
[[ "$(git -C "$SOURCE_DIR" rev-parse HEAD)" == "$PIN" ]] || fail "Mozilla source is not pinned to $PIN."

python3 "$SCRIPT_DIR/prepare-fenix-source.py" --source "$SOURCE_DIR" --repo-root "$REPO_ROOT"

cd "$SOURCE_DIR"
ANDROID_HOME="${ANDROID_HOME:-$HOME/.mozbuild/android-sdk-linux}"
[[ -d "$ANDROID_HOME" ]] || fail "Mozilla Android SDK not found at '$ANDROID_HOME'. Run bootstrap-android.sh first."
export ANDROID_HOME
export ANDROID_SDK_ROOT="$ANDROID_HOME"

# Generate the Android object directory and fetch the matching GeckoView artifacts.
./mach build
./mach gradle fenix:assembleDebug

APK="$(find "$SOURCE_DIR" -type f -path '*/fenix/app/build/outputs/apk/debug/*.apk' ! -name '*androidTest*' -print 2>/dev/null | sort | head -n 1)"
if [[ -z "$APK" ]]; then
  APK="$(find "$SOURCE_DIR" -type f -path '*/fenix/app/outputs/apk/debug/*.apk' ! -name '*androidTest*' -print 2>/dev/null | sort | head -n 1)"
fi
[[ -n "$APK" && -s "$APK" ]] || fail "Fenix Gradle build completed but no debug APK was found."

unzip -t "$APK" >/dev/null || fail "The generated Fenix APK is not a valid ZIP/APK archive."

mkdir -p "$ARTIFACT_DIR"
cp "$APK" "$ARTIFACT_DIR/Schleim-Fenix-Android-shell-debug.apk"
cat > "$ARTIFACT_DIR/build-info.txt" <<EOF
Upstream repository: https://github.com/mozilla-firefox/firefox
Upstream tag: FIREFOX_161_0_1_RELEASE
Upstream revision: $PIN
Build tasks: ./mach build; ./mach gradle fenix:assembleDebug
Artifact: Schleim-Fenix-Android-shell-debug.apk
Status: branded Fenix development shell; native account/cloud/profile migration is not complete and this is not a Schleim Browser release.
EOF

printf 'Schleim Fenix development APK: %s\\n' "$ARTIFACT_DIR/Schleim-Fenix-Android-shell-debug.apk"
