#!/usr/bin/env bash
# ORBIT — render a composition to a delivery MP4.
#
#   bash scripts/render.sh <CompositionId> <preview|final|4k> [output.mp4]
#
#   preview  960×540  · H.264 · fast      → quick review of motion & timing
#   final    1920×1080 @ 60 fps           → ProRes 422 HQ master → FFmpeg H.264 (CRF 14, slow)
#   4k       3840×2160 @ 60 fps           → same chain at 2× device scale (UI authored at 1080p, re-rendered true 4K)
#
# Audio: public/audio/orbit-score.wav (from `node scripts/make-soundtrack.mjs`) is muxed automatically when present.
# Env: CONCURRENCY (default 4) · CRF (default 14) · AUDIO=/path/to/mix.wav to override · AUDIO="" to render silent
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

COMP="${1:?usage: render.sh <CompositionId> <preview|final|4k> [output.mp4]}"
MODE="${2:-final}"
CONC="${CONCURRENCY:-4}"
AUDIO="${AUDIO-public/audio/orbit-score.wav}"
[[ -n "$AUDIO" && ! -f "$AUDIO" ]] && AUDIO=""
export AUDIO
mkdir -p renders/_intermediate

case "$MODE" in
  preview)
    OUT="${3:-renders/ORBIT-Preview.mp4}"
    echo "▶ Preview render: $COMP → $OUT"
    bash scripts/remotion.sh render src/index.ts "$COMP" "$OUT" \
      --scale=0.5 --codec=h264 --crf=20 --x264-preset=veryfast --color-space=bt709 \
      --concurrency="$CONC" --log=warn
    if [[ -n "$AUDIO" ]]; then
      echo "▶ Muxing score → $OUT"
      ffmpeg -y -hide_banner -loglevel error -i "$OUT" -i "$AUDIO" -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart "${OUT%.mp4}.av.mp4"
      mv "${OUT%.mp4}.av.mp4" "$OUT"
    fi
    ;;
  final|4k)
    SCALE=1; [[ "$MODE" == "4k" ]] && SCALE=2
    OUT="${3:-renders/ORBIT-Final.mp4}"
    MASTER="renders/_intermediate/${COMP}-${MODE}.mov"
    echo "▶ Master render (ProRes 422 HQ, scale ${SCALE}×): $COMP → $MASTER"
    bash scripts/remotion.sh render src/index.ts "$COMP" "$MASTER" \
      --scale="$SCALE" --codec=prores --prores-profile=hq --color-space=bt709 \
      --concurrency="$CONC" --log=warn
    echo "▶ FFmpeg H.264 encode → $OUT"
    bash scripts/encode-h264.sh "$MASTER" "$OUT"
    ;;
  *) echo "mode must be preview | final | 4k" >&2; exit 2 ;;
esac

bash scripts/verify-video.sh "$OUT"
