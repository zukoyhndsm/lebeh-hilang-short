#!/usr/bin/env python3
"""Cek cepat: skala render harus menghasilkan ukuran output bilangan bulat.

Remotion (`stitchFramesToVideo`) menolak ukuran non-bulat, jadi kesalahan seperti
`--scale=1.3333` (1080x1920 -> 1439.964x2559.936) bikin render gagal setelah
beberapa menit. Langkah ini bikin kegagalan itu ketahuan dalam hitungan detik.

Env: VIDEO_W, VIDEO_H, SCALE
"""
import os
import sys

W0 = int(os.environ.get("VIDEO_W", "1080"))
H0 = int(os.environ.get("VIDEO_H", "1920"))
SCALE = float(os.environ.get("SCALE", "1"))

W = W0 * SCALE
H = H0 * SCALE
TARGET = "1440 x 2560" if (W0, H0) == (1080, 1920) else "%d x %d" % (
    W0 * 4 // 3, H0 * 4 // 3)

print("skala %r: %dx%d -> %r x %r" % (SCALE, W0, H0, W, H))

ok = W.is_integer() and H.is_integer()

summary = os.environ.get("GITHUB_STEP_SUMMARY")
if summary:
    with open(summary, "a", encoding="utf-8") as fh:
        fh.write("### Skala %r: %dx%d -> %s x %s (%s)\n" % (
            SCALE, W0, H0,
            ("%d" % W) if ok else repr(W),
            ("%d" % H) if ok else repr(H),
            "OK" if ok else "BUKAN BULAT"))

if not ok:
    print("::error::SCALE=%r bikin %r x %r, bukan bilangan bulat. Pakai 1.3333333333333333 "
          "(= 2560/1920) supaya hasilnya %s." % (SCALE, W, H, TARGET), file=sys.stderr)
    sys.exit(1)

print("OK: output %d x %d" % (int(W), int(H)))
