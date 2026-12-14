#!/usr/bin/env bash
# ORBIT — verify a rendered MP4 is a genuine, playable H.264 file.
#   bash scripts/verify-video.sh renders/ORBIT-Final.mp4
set -euo pipefail
F="${1:?mp4 path}"
echo "── ffprobe: $F"
ffprobe -v error -select_streams v:0 \
  -show_entries stream=codec_name,profile,level,pix_fmt,width,height,r_frame_rate,nb_frames,color_space,color_primaries,color_transfer,bit_rate \
  -show_entries format=format_name,duration,size \
  -of default=noprint_wrappers=1 "$F"
echo "── audio streams: $(ffprobe -v error -select_streams a -show_entries stream=codec_name -of csv=p=0 "$F" | tr '\n' ' ' || true)"
echo "── full decode test (any error prints below)"
ffmpeg -v error -i "$F" -f null - && echo "decode: OK"
echo "── faststart (moov before mdat)"
python3 - "$F" <<'PY'
import struct, sys
f = open(sys.argv[1], "rb"); order = []
while True:
    h = f.read(8)
    if len(h) < 8: break
    size, kind = struct.unpack(">I4s", h); kind = kind.decode("latin1")
    order.append(kind)
    if size == 1: size = struct.unpack(">Q", f.read(8))[0]; f.seek(size - 16, 1)
    elif size == 0: break
    else: f.seek(size - 8, 1)
print("atoms:", " ".join(order[:6]), "→", "faststart OK" if order.index("moov") < order.index("mdat") else "moov AFTER mdat")
PY
