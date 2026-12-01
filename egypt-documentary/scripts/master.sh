#!/usr/bin/env bash
# Master the rendered MP4 for Reels/TikTok: two-pass EBU R128 loudness
# normalisation to -14 LUFS / -1.5 dBTP with LINEAR gain (no pumping).
# The video stream is copied untouched.
# usage: bash scripts/master.sh out/misteri-piramida-mesir.mp4 [out/final.mp4]
set -euo pipefail
IN="$1"; OUT="${2:-${IN%.mp4}-master.mp4}"
J=$(ffmpeg -hide_banner -nostats -i "$IN" -vn -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | awk '/^\{/,/^\}/')
get(){ echo "$J" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -hide_banner -v error -y -i "$IN" -c:v copy \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11:linear=true:measured_I=$(get input_i):measured_TP=$(get input_tp):measured_LRA=$(get input_lra):measured_thresh=$(get input_thresh):offset=$(get target_offset),aresample=48000" \
  -c:a aac -b:a 320k -movflags +faststart "$OUT"
echo "mastered → $OUT"
