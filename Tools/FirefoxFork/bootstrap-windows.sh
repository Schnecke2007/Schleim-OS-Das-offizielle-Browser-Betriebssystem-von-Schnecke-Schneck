#!/usr/bin/env bash
set -Eeuo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
PIN="$(tr -d '\r\n' < "$SCRIPT_DIR/UPSTREAM_REVISION")"
UPSTREAM_TAG="FIREFOX_161_0_1_RELEASE"
SOURCE_DIR="${SCHLEIM_FIREFOX_SOURCE:-$HOME/mozilla-source/firefox}"

case "$(uname -s)" in
  MINGW*|MSYS*) ;;
  *) [[ "${OS:-}" == "Windows_NT" ]] || { printf 'Run this script from the MozillaBuild shell on Windows.\n' >&2; exit 1; } ;;
esac

if [[ ! -d "$SOURCE_DIR/.git" ]]; then
  mkdir -p "$(dirname "$SOURCE_DIR")"
  git init "$SOURCE_DIR"
fi

if ! git -C "$SOURCE_DIR" remote get-url origin >/dev/null 2>&1; then
  git -C "$SOURCE_DIR" remote add origin https://github.com/mozilla-firefox/firefox.git
fi

CURRENT="$(git -C "$SOURCE_DIR" rev-parse --verify HEAD 2>/dev/null || true)"
if [[ "$CURRENT" != "$PIN" ]]; then
  if [[ -n "$CURRENT" ]]; then
    printf 'Existing Firefox checkout is at %s; expected %s.\n' "$CURRENT" "$PIN" >&2
    printf 'Use a clean SCHLEIM_FIREFOX_SOURCE directory to avoid overwriting existing source changes.\n' >&2
    exit 1
  fi
  git -C "$SOURCE_DIR" fetch --filter=blob:none --depth 1 origin "refs/tags/$UPSTREAM_TAG"
  git -C "$SOURCE_DIR" checkout --detach FETCH_HEAD
fi

ACTUAL="$(git -C "$SOURCE_DIR" rev-parse HEAD)"
if [[ "$ACTUAL" != "$PIN" ]]; then
  printf 'Firefox source is at %s; expected pinned revision %s.\n' "$ACTUAL" "$PIN" >&2
  exit 1
fi

cd "$SOURCE_DIR"
./mach --no-interactive bootstrap --application-choice=browser_artifact_mode
printf '\nFirefox artifact-build bootstrap completed for %s.\n' "$PIN"
printf 'Next run from the Schleim OS repository:\n'
printf '  SCHLEIM_FIREFOX_SOURCE="%s" bash Tools/FirefoxFork/build-windows.sh\n' "$SOURCE_DIR"
