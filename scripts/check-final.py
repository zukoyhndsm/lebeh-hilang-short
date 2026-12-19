#!/usr/bin/env python3
"""Verifikasi hasil akhir: jumlah frame, ukuran 1440x2560, dan ada track audio.

Membaca verify.txt (hasil ffprobe) dan gagal dengan pesan jelas kalau tidak sesuai.

Env: TOTAL_FRAMES, VIDEO_W, VIDEO_H, SCALE
"""
import json
import os
import sys

total = int(os.environ.get("TOTAL_FRAMES", "2029"))
exp_w = int(int(os.environ.get("VIDEO_W", "1080")) * float(os.environ.get("SCALE", "1")))
exp_h = int(int(os.environ.get("VIDEO_H", "1920")) * float(os.environ.get("SCALE", "1")))

d = json.load(open("verify.txt"))
streams = d.get("streams", [])
video = [s for s in streams if s.get("codec_type") == "video"]
audio = [s for s in streams if s.get("codec_type") == "audio"]

problems = []
if not video:
    problems.append("tidak ada stream video")
else:
    st = video[0]
    frames = int(st.get("nb_read_frames") or 0)
    w, h = int(st.get("width") or 0), int(st.get("height") or 0)
    print("video: %d frame, %dx%d, %s fps, codec %s"
          % (frames, w, h, st.get("avg_frame_rate"), st.get("codec_name")))
    if frames != total:
        problems.append("jumlah frame %d != %d" % (frames, total))
    if (w, h) != (exp_w, exp_h):
        problems.append("ukuran %dx%d != %dx%d" % (w, h, exp_w, exp_h))

if not audio:
    problems.append("tidak ada track audio (VO tidak masuk ke hasil mux)")
else:
    print("audio: %s, durasi %s s" % (audio[0].get("codec_name"), audio[0].get("duration")))

print("durasi wadah: %s s" % d.get("format", {}).get("duration"))

summary = os.environ.get("GITHUB_STEP_SUMMARY")
if summary:
    with open(summary, "a", encoding="utf-8") as fh:
        fh.write("### Hasil akhir: %s\n" % ("OK" if not problems else "; ".join(problems)))

if problems:
    print("::error::" + "; ".join(problems), file=sys.stderr)
    sys.exit(1)

print("OK: hasil akhir sesuai (%d frame, %dx%d, ada audio)" % (total, exp_w, exp_h))
