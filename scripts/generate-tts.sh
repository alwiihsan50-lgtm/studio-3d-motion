#!/usr/bin/env bash
set -euo pipefail

# Wrapper Edge-TTS Bahasa Indonesia (voiceover MP3 + subtitle VTT otomatis)
# Usage: bash scripts/generate-tts.sh "Teks narasi di sini" out/voice/ep1 [id-ID-ArdiNeural]

EDGE_TTS="/home/cuker/.virtualenvs/moneyprinterturbo/bin/edge-tts"
if [[ ! -x "$EDGE_TTS" ]]; then
  echo "Error: edge-tts tidak ditemukan di $EDGE_TTS" >&2
  exit 1
fi

TEXT="${1:-}"
OUT_PREFIX="${2:-public/voice/sample}"
VOICE="${3:-id-ID-ArdiNeural}"

if [[ -z "$TEXT" ]]; then
  echo "Usage: $0 \"<narasi>\" [output_prefix] [voice: id-ID-ArdiNeural|id-ID-GadisNeural]" >&2
  exit 1
fi

mkdir -p "$(dirname "$OUT_PREFIX")"
"$EDGE_TTS" \
  --voice "$VOICE" \
  --text "$TEXT" \
  --write-media "${OUT_PREFIX}.mp3" \
  --write-subtitles "${OUT_PREFIX}.vtt"

echo "OK: ${OUT_PREFIX}.mp3 & ${OUT_PREFIX}.vtt"
