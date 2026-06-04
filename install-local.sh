#!/usr/bin/env bash
# Build the modified ghui from source and install it ahead of the Homebrew
# binary on PATH. Re-run this after pulling upstream changes or editing source.
#
# Why the extra signing step: `bun build --compile` emits an unsigned Mach-O,
# and on Apple Silicon the kernel kills unsigned binaries (exit 137). We ad-hoc
# sign it so it runs.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TARGET="darwin-arm64"
BUN_TARGET="bun-darwin-arm64"
BINARY="$ROOT/dist/release/$TARGET/ghui"
DEST="$HOME/.local/bin/ghui"

cd "$ROOT"

echo "==> Building standalone binary"
# Compile directly (same flags as dev/build-standalone.ts) rather than via
# `bun run build:standalone`: that script runs a --version smoke test which
# always fails on the still-unsigned binary, so we sign it ourselves below.
mkdir -p "$ROOT/dist/release/$TARGET"
bun build --compile --bytecode --format=esm --target="$BUN_TARGET" --outfile="$BINARY" src/standalone.ts

if [[ ! -f "$BINARY" ]]; then
	echo "error: expected binary not found at $BINARY" >&2
	exit 1
fi
chmod 755 "$BINARY"

# Strip any signature bun applied during --compile before re-signing, otherwise
# `codesign --force` can fail with "invalid or unsupported format for signature".
sign() {
	codesign --remove-signature "$1" 2>/dev/null || true
	codesign -s - --force "$1"
}

echo "==> Ad-hoc signing"
sign "$BINARY"

echo "==> Installing to $DEST"
mkdir -p "$HOME/.local/bin"
cp "$BINARY" "$DEST"
sign "$DEST"
chmod 755 "$DEST"

echo "==> Installed $("$DEST" --version) at $(command -v ghui)"
echo "    (Homebrew's copy is shadowed; delete $DEST to restore it.)"
