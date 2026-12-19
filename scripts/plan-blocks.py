#!/usr/bin/env python3
"""Bagi timeline jadi blok paralel untuk workflow GitHub Actions.

Env:
  TOTAL_FRAMES  jumlah total frame komposisi (LebahShort = 2029)
  BLOCKS        jumlah job/blok paralel
  ONLY_BLOCK    "" = semua blok, angka = satu blok saja (untuk uji kecil)
  PROBE_FRAMES  0 = render penuh, N = batasi tiap blok ke N frame pertama (uji cepat)

Output (stdout, satu baris JSON):
  {"include":[{"block":"0","from":"0","to":"253"}, ...]}
"""
import json
import os

total = int(os.environ.get("TOTAL_FRAMES", "2029"))
blocks = int(os.environ.get("BLOCKS", "8"))
only = os.environ.get("ONLY_BLOCK", "").strip()
probe = int(os.environ.get("PROBE_FRAMES", "0"))

idxs = [int(only)] if only else list(range(blocks))
per = -(-total // blocks)  # pembagian bulat ke atas

out = []
for i in idxs:
    a = i * per
    if a > total - 1:
        continue
    b = min(total - 1, a + per - 1)
    if probe > 0:
        b = min(b, a + probe - 1)
    out.append({"block": str(i), "from": str(a), "to": str(b)})

print(json.dumps({"include": out}))
