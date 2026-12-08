#!/usr/bin/env bash
set -euo pipefail

# Impor & optimasi aset 3D .glb dari sumber CC0 (Kenney, Quaternius, Poly Pizza, Blender)
# Usage: bash scripts/import-glb.sh /path/to/raw.glb nama-aset [--jsx]

INPUT="${1:-}"
NAME="${2:-}"
GEN_JSX="${3:-}"

if [[ -z "$INPUT" || -z "$NAME" ]]; then
  echo "Usage: $0 <input.glb> <asset-name> [--jsx]" >&2
  exit 1
fi

OUT_GLB="public/models/${NAME}.glb"
mkdir -p public/models src/components/3d/models

echo "[1/2] Optimizing GLB via glTF-Transform..."
pnpm exec gltf-transform optimize "$INPUT" "$OUT_GLB" --texture-size 1024

echo "Saved optimized model: $OUT_GLB ($(du -h "$OUT_GLB" | cut -f1))"

if [[ "$GEN_JSX" == "--jsx" ]]; then
  OUT_TSX="src/components/3d/models/${NAME}.tsx"
  echo "[2/2] Generating React Three Fiber TSX component via gltfjsx..."
  pnpm exec gltfjsx "$OUT_GLB" --types --output "$OUT_TSX"
  echo "Generated component: $OUT_TSX"
fi
