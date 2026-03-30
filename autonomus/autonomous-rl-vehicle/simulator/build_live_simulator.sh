#!/bin/bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TOOLS_DIR="${TOOLS_DIR:-$SCRIPT_DIR/runtime/windows-toolchain}"
MINGW_ARCHIVE="${MINGW_ARCHIVE:-$SCRIPT_DIR/../../mingw.7z}"
SFML_ARCHIVE="${SFML_ARCHIVE:-$SCRIPT_DIR/../../sfml.zip}"
MINGW_ROOT="${MINGW_ROOT:-$TOOLS_DIR/mingw64}"
SFML_ROOT="${SFML_ROOT:-$TOOLS_DIR/SFML-2.6.1}"
OUTPUT_EXE="$SCRIPT_DIR/simulator_live.exe"

mkdir -p "$TOOLS_DIR"

if [ ! -d "$MINGW_ROOT" ]; then
    if [ ! -f "$MINGW_ARCHIVE" ]; then
        echo "Missing MinGW toolchain. Set MINGW_ROOT to an extracted MinGW-w64 directory or provide $MINGW_ARCHIVE." >&2
        exit 1
    fi
    echo "Extracting MinGW toolchain..."
    7z x "$MINGW_ARCHIVE" -o"$TOOLS_DIR" >/dev/null
fi

if [ ! -d "$SFML_ROOT" ]; then
    if [ ! -f "$SFML_ARCHIVE" ]; then
        echo "Missing SFML SDK. Set SFML_ROOT to an extracted SFML directory or provide $SFML_ARCHIVE." >&2
        exit 1
    fi
    echo "Extracting SFML SDK..."
    7z x "$SFML_ARCHIVE" -o"$TOOLS_DIR" >/dev/null
fi

if ! command -v wine >/dev/null 2>&1; then
    echo "wine is required but not installed." >&2
    exit 1
fi

if ! command -v winepath >/dev/null 2>&1; then
    echo "winepath is required but not installed." >&2
    exit 1
fi

COMPILER_UNIX="$MINGW_ROOT/bin/g++.exe"
COMPILER_WIN="$(winepath -w "$COMPILER_UNIX")"
SOURCE_WIN="$(winepath -w "$SCRIPT_DIR/main.cpp")"
INCLUDE_WIN="$(winepath -w "$SFML_ROOT/include")"
LIB_WIN="$(winepath -w "$SFML_ROOT/lib")"
OUTPUT_WIN="$(winepath -w "$OUTPUT_EXE")"
WINE_BIN_WIN="$(winepath -w "$MINGW_ROOT/bin")"

echo "Building simulator_live.exe..."
echo "Compiler: $COMPILER_WIN"

WINEPATH="$WINE_BIN_WIN" wine "$COMPILER_WIN" \
    "$SOURCE_WIN" \
    -std=gnu++17 \
    -I"$INCLUDE_WIN" \
    -L"$LIB_WIN" \
    -lsfml-graphics \
    -lsfml-window \
    -lsfml-system \
    -o"$OUTPUT_WIN"

echo "Built $OUTPUT_EXE"
