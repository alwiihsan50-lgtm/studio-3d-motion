#!/usr/bin/env bash
set -euo pipefail

# Render still frames QC (1080x1920 PNG) untuk ketiga style preset
GL_BACKEND="${GL_BACKEND:-swangle}"
FRAME="${FRAME:-60}"

mkdir -p out/previews

echo "Rendering previews (gl=${GL_BACKEND}, frame=${FRAME})..."
pnpm exec remotion still src/index.ts Showcase-CleanClay out/previews/clean-clay.png --frame="$FRAME" --gl="$GL_BACKEND"
pnpm exec remotion still src/index.ts Showcase-DarkGlass out/previews/dark-glass.png --frame="$FRAME" --gl="$GL_BACKEND"
pnpm exec remotion still src/index.ts Showcase-Isometric out/previews/isometric-diorama.png --frame="$FRAME" --gl="$GL_BACKEND"

ls -lh out/previews/*.png
