#!/usr/bin/env bash
# ORBIT — final H.264 encode with FFmpeg.
#
#   bash scripts/encode-h264.sh <master.mov> <output.mp4>
#
# Tuned for dark, gradient-heavy imagery: slow preset, adaptive quant biased to dark
# areas (aq-mode=3) to fight banding in deep-space gradients, BT.709 tagged, faststart.
set -euo pipefail
IN="${1:?master input}"; OUT="${2:?output mp4}"
CRF="${CRF:-14}"
FF="$(command -v ffmpeg || true)"
[[ -z "$FF" ]] && { echo "ffmpeg not found on PATH" >&2; exit 1; }

AUDIO_ARGS=()
if [[ -n "${AUDIO:-}" ]]; then
  AUDIO_ARGS=(-i "$AUDIO" -map 0:v:0 -map 1:a:0 -c:a aac -b:a 256k -ar 48000 -shortest)
fi

"$FF" -y -hide_banner -loglevel error -stats -i "$IN" ${AUDIO_ARGS[@]+"${AUDIO_ARGS[@]}"} \
  -c:v libx264 -preset slow -crf "$CRF" -profile:v high -pix_fmt yuv420p \
  -x264-params "aq-mode=3:aq-strength=1.0:deblock=-1,-1:bframes=3:ref=5" \
  -g 120 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
  -movflags +faststart "$OUT"
echo "✓ encoded $OUT"
