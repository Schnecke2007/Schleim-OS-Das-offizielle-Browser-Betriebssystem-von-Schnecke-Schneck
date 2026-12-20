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
./mach gradle fenix:assembleRelease

DEBUG_APK="$(find "$SOURCE_DIR" -type f -path '*/fenix/app/build/outputs/apk/debug/*.apk' ! -name '*androidTest*' -print 2>/dev/null | sort | head -n 1)"
if [[ -z "$DEBUG_APK" ]]; then
  DEBUG_APK="$(find "$SOURCE_DIR" -type f -path '*/fenix/app/outputs/apk/debug/*.apk' ! -name '*androidTest*' -print 2>/dev/null | sort | head -n 1)"
fi
[[ -n "$DEBUG_APK" && -s "$DEBUG_APK" ]] || fail "Fenix Gradle build completed but no debug APK was found."

RELEASE_APK="$(find "$SOURCE_DIR" -type f -path '*/fenix/app/build/outputs/apk/release/*universal*.apk' ! -name '*androidTest*' -print 2>/dev/null | sort | head -n 1)"
if [[ -z "$RELEASE_APK" ]]; then
  RELEASE_APK="$(find "$SOURCE_DIR" -type f -path '*/fenix/app/outputs/apk/release/*universal*.apk' ! -name '*androidTest*' -print 2>/dev/null | sort | head -n 1)"
fi
[[ -n "$RELEASE_APK" && -s "$RELEASE_APK" ]] || fail "Fenix release build did not produce the required universal APK."

unzip -t "$DEBUG_APK" >/dev/null || fail "The generated Fenix debug APK is not a valid ZIP/APK archive."
unzip -t "$RELEASE_APK" >/dev/null || fail "The generated Fenix release APK is not a valid ZIP/APK archive."

BUILD_TOOLS="$(find "$ANDROID_HOME/build-tools" -mindepth 1 -maxdepth 1 -type d -printf '%f\n' | sort -V | tail -n 1)"
[[ -n "$BUILD_TOOLS" ]] || fail "Android build-tools were not installed."
AAPT="$ANDROID_HOME/build-tools/$BUILD_TOOLS/aapt"
APKSIGNER="$ANDROID_HOME/build-tools/$BUILD_TOOLS/apksigner"
[[ -x "$AAPT" ]] || fail "aapt not found: $AAPT"
[[ -x "$APKSIGNER" ]] || fail "apksigner not found: $APKSIGNER"

BADGING="$("$AAPT" dump badging "$RELEASE_APK")"
grep -Fq "package: name='de.schneckeschneck.schleimbrowser'" <<< "$BADGING" || fail "Fenix release APK has the wrong package ID."
grep -Fq "versionCode='35'" <<< "$BADGING" || fail "Fenix release APK has the wrong versionCode."
grep -Fq "versionName='3.23.0'" <<< "$BADGING" || fail "Fenix release APK has the wrong versionName."
"$APKSIGNER" verify --verbose --print-certs "$RELEASE_APK" >/dev/null || fail "Fenix release APK signature verification failed."

mkdir -p "$ARTIFACT_DIR"
cp "$DEBUG_APK" "$ARTIFACT_DIR/Schleim-Fenix-Android-shell-debug.apk"
cp "$RELEASE_APK" "$ARTIFACT_DIR/Schleim-Browser-Android-3.23.0.apk"
RELEASE_SHA256="$(sha256sum "$ARTIFACT_DIR/Schleim-Browser-Android-3.23.0.apk" | awk '{print $1}')"

cat > "$ARTIFACT_DIR/build-info.txt" <<EOF
Upstream repository: https://github.com/mozilla-firefox/firefox
Upstream tag: FIREFOX_161_0_1_RELEASE
Upstream revision: $PIN
Android package: de.schneckeschneck.schleimbrowser
Release version: 3.23.0
Release versionCode: 35
Release build task: ./mach gradle fenix:assembleRelease
Artifact: Schleim-Browser-Android-3.23.0.apk
SHA-256: $RELEASE_SHA256
Development artifact: Schleim-Fenix-Android-shell-debug.apk
Signing: Gradle debug signing config for direct download; installing over the prior debug-signed APK may require uninstalling the old app first.
EOF

printf 'Schleim Fenix development APK: %s\n' "$ARTIFACT_DIR/Schleim-Fenix-Android-shell-debug.apk"
printf 'Schleim Browser 3.23.0 universal release APK: %s\n' "$ARTIFACT_DIR/Schleim-Browser-Android-3.23.0.apk"
