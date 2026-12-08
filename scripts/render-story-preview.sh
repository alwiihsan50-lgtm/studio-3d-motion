#!/usr/bin/env bash
set -euo pipefail

# Render 3 multi-shot still frames + 1 short 6s MP4 clip for Story-DialogueDemo
GL_BACKEND="${GL_BACKEND:-swangle}"
mkdir -p out/previews

echo "[1/4] Shot 1 — Wide Two-Shot (frame 25)..."
pnpm exec remotion still src/index.ts Story-DialogueDemo out/previews/story-shot1-wide.png --frame=25 --gl="$GL_BACKEND"

echo "[2/4] Shot 2 — Close-Up Nada (frame 85)..."
pnpm exec remotion still src/index.ts Story-DialogueDemo out/previews/story-shot2-nada.png --frame=85 --gl="$GL_BACKEND"

echo "[3/4] Shot 3 — Reverse Close-Up Raka (frame 145)..."
pnpm exec remotion still src/index.ts Story-DialogueDemo out/previews/story-shot3-raka.png --frame=145 --gl="$GL_BACKEND"

if [[ "${RENDER_CLIP:-0}" == "1" ]]; then
  echo "[4/4] Rendering 6s MP4 storytelling preview clip..."
  pnpm exec remotion render src/index.ts Story-DialogueDemo out/previews/story-dialogue-preview.mp4 --gl="$GL_BACKEND"
fi

ls -lh out/previews/story-*
