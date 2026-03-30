#!/bin/bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

resolve_path() {
    local input_path="$1"

    case "$input_path" in
        /*) printf '%s\n' "$input_path" ;;
        *) printf '%s\n' "$SCRIPT_DIR/$input_path" ;;
    esac
}

DEFAULT_SIMULATOR_BINARY="simulator.exe"
if [ -f "$SCRIPT_DIR/simulator_live.exe" ]; then
    DEFAULT_SIMULATOR_BINARY="simulator_live.exe"
fi

RUNTIME_DIR="$(resolve_path "${SIMULATOR_RUNTIME_DIR:-runtime}")"
AUTH_FILE="$(resolve_path "${SIMULATOR_XAUTHORITY_FILE:-$RUNTIME_DIR/xvfb.auth}")"
META_FILE="$(resolve_path "${SIMULATOR_RUNTIME_FILE:-$RUNTIME_DIR/display.env}")"
SIMULATOR_BINARY="$(resolve_path "${SIMULATOR_BINARY:-$DEFAULT_SIMULATOR_BINARY}")"
SIMULATOR_WORKDIR="$(resolve_path "${SIMULATOR_WORKDIR:-.}")"
XVFB_DISPLAY_NUMBER="${SIMULATOR_XVFB_DISPLAY_NUMBER:-99}"
XVFB_SCREEN="${SIMULATOR_XVFB_SCREEN:-1400x1100x24}"
DEFAULT_FONT_FILE="/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

mkdir -p "$RUNTIME_DIR"
rm -f "$META_FILE"

if [ ! -f "$SIMULATOR_BINARY" ]; then
    echo "Missing simulator binary in $SCRIPT_DIR" >&2
    exit 1
fi

if ! command -v xvfb-run >/dev/null 2>&1; then
    echo "xvfb-run is required but not installed." >&2
    exit 1
fi

if ! command -v wine >/dev/null 2>&1; then
    echo "wine is required but not installed." >&2
    exit 1
fi

WINEPATH_WIN=""
if [ -n "${SIMULATOR_MINGW_BIN:-}" ]; then
    RESOLVED_MINGW_BIN="$(resolve_path "${SIMULATOR_MINGW_BIN}")"
    if [ ! -d "$RESOLVED_MINGW_BIN" ]; then
        echo "Missing MinGW runtime directory at $RESOLVED_MINGW_BIN" >&2
        exit 1
    fi
    WINEPATH_WIN="Z:${RESOLVED_MINGW_BIN//\//\\}"
fi

export SCRIPT_DIR
export META_FILE
export AUTH_FILE
export SIMULATOR_BINARY
export SIMULATOR_WORKDIR

if [ -z "${SIMULATOR_FONT_FILE:-}" ] && [ -f "$DEFAULT_FONT_FILE" ]; then
    export SIMULATOR_FONT_FILE="$DEFAULT_FONT_FILE"
fi

echo "Starting simulator in virtual display..."
echo "Runtime metadata: $META_FILE"
echo "Binary: $SIMULATOR_BINARY"
echo "Working directory: $SIMULATOR_WORKDIR"
echo "Display number hint: :$XVFB_DISPLAY_NUMBER"
echo "Font file: ${SIMULATOR_FONT_FILE:-auto-detect}"
echo "Extra Wine path: ${SIMULATOR_MINGW_BIN:-none}"

WINEPATH="$WINEPATH_WIN" xvfb-run -a -n "$XVFB_DISPLAY_NUMBER" -s "-screen 0 $XVFB_SCREEN" -f "$AUTH_FILE" bash -lc '
    set -euo pipefail
    echo "DISPLAY=$DISPLAY" > "$META_FILE"
    echo "XAUTHORITY=$AUTH_FILE" >> "$META_FILE"
    echo "WINEPATH=$WINEPATH" >> "$META_FILE"
    cd "$SIMULATOR_WORKDIR"
    exec wine "$(basename "$SIMULATOR_BINARY")"
'
