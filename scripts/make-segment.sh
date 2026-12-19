#!/bin/bash
# Abadikan progres render: encode frame berurutan yang belum tersegmen jadi MP4 baru.
set -e
cd /workspace/shorts-env/remotion-shorts
# boundary = akhir terbesar di antara segmen yang sudah ada (tahan walau /workspace di-reset)
B=$(ls out/lebeh/seg_*.mp4 2>/dev/null | sed -E 's/.*seg_[0-9]+-0*([0-9]+)\.mp4/\1/' | sort -n | tail -1)
B=$((10#${B:-0}))
B=${B:-0}
if [ "$B" -lt 1 ] && [ -f /workspace/shorts-env/seg-boundary.txt ]; then B=$(cat /workspace/shorts-env/seg-boundary.txt); fi
N=$(python3 -c "
import os
d='out/lebeh/frames'
n=0
while os.path.exists(f'{d}/l_{n:06d}.jpg'): n+=1
print(n)")
if [ "$N" -gt "$B" ] && [ $((N-B)) -ge 8 ]; then
  out="out/lebeh/seg_$(printf %06d $B)-$(printf %06d $N).mp4"
  ffmpeg -y -loglevel error -framerate 30 -start_number $B -i out/lebeh/frames/l_%06d.jpg -frames:v $((N-B)) -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p "$out"
  echo $N > /workspace/shorts-env/seg-boundary.txt
  echo "SEG=$out NEW=$N FRAMES=$((N-B)) SIZE=$(stat -c%s "$out")"
else
  echo "SEG=none NEW=$N NEED=$((N-B)) (min 8)"
fi
echo "TOTAL_FILES=$(ls out/lebeh/frames | wc -l)"
