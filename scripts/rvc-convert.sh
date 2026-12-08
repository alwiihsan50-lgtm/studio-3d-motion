#!/usr/bin/env bash
set -euo pipefail

# Convert audio dialog sumber (mp3/wav) menjadi suara karakter RVC (.pth + .index) di CPU
# Usage: bash scripts/rvc-convert.sh <input_audio> <output_wav> <sponge-indo|patrick-indo|/path/to/model.pth> [pitch_shift]

RVC_PY="/home/cuker/.venvs/rvc/bin/python"
if [[ ! -x "$RVC_PY" ]]; then
  echo "Error: venv RVC tidak ditemukan di $RVC_PY" >&2
  exit 1
fi

INPUT="${1:-}"
OUTPUT="${2:-}"
MODEL_ARG="${3:-sponge-indo}"
PITCH="${4:-0}"

if [[ -z "$INPUT" || -z "$OUTPUT" ]]; then
  echo "Usage: $0 <input_audio> <output_wav> <sponge-indo|patrick-indo|/path/to/model.pth> [pitch_shift]" >&2
  exit 1
fi

MODEL_PTH=""
MODEL_IDX=""

if [[ "$MODEL_ARG" == "sponge-indo" ]]; then
  MODEL_PTH="voices/rvc-models/sponge-indo/SpongeIndo_V1_e300_s5100.pth"
  MODEL_IDX="voices/rvc-models/sponge-indo/added_IVF687_Flat_nprobe_1_SpongeIndo_V1_v2.index"
elif [[ "$MODEL_ARG" == "patrick-indo" ]]; then
  MODEL_PTH="voices/rvc-models/patrick-indo/PatrickIndo_e190_s7980.pth"
  MODEL_IDX="voices/rvc-models/patrick-indo/added_IVF693_Flat_nprobe_1_PatrickIndo_v2.index"
else
  MODEL_PTH="$MODEL_ARG"
fi

mkdir -p "$(dirname "$OUTPUT")"

EXTRA_ARGS=()
if [[ -n "$MODEL_IDX" && -f "$MODEL_IDX" ]]; then
  EXTRA_ARGS+=(-ip "$MODEL_IDX" -ir 0.72)
fi

"$RVC_PY" -m rvc_python cli \
  -i "$INPUT" \
  -o "$OUTPUT" \
  -mp "$MODEL_PTH" \
  -de cpu \
  -me rmvpe \
  -pi "$PITCH" \
  "${EXTRA_ARGS[@]}"

echo "OK: $OUTPUT ($(du -h "$OUTPUT" | cut -f1))"
