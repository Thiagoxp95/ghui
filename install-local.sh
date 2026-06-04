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
BINARY="$ROOT/dist/release/$TARGET/ghui"
DEST="$HOME/.local/bin/ghui"

cd "$ROOT"

echo "==> Building standalone binary"
# The standalone build runs a --version smoke test that fails before signing;
# tolerate that and sign the artifact ourselves below.
bun run build:standalone || true

if [[ ! -f "$BINARY" ]]; then
	echo "error: expected binary not found at $BINARY" >&2
	exit 1
fi

echo "==> Ad-hoc signing"
codesign -s - --force "$BINARY"

echo "==> Installing to $DEST"
mkdir -p "$HOME/.local/bin"
cp "$BINARY" "$DEST"
codesign -s - --force "$DEST"
chmod 755 "$DEST"

echo "==> Installed $("$DEST" --version) at $(command -v ghui)"
echo "    (Homebrew's copy is shadowed; delete $DEST to restore it.)"
