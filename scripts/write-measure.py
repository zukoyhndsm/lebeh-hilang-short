#!/usr/bin/env python3
"""Tulis measure_<blok>.json (+ ringkasan langkah) untuk satu blok render.

Dipakai job `render`: satu file ukur per blok, diunggah sebagai artifact dan
dibaca `write-result.py` di job `finish`. Kalau render gagal, file ini tetap
ditulis (status "gagal" + potongan pesan error) supaya penyebabnya kelihatan
di RESULT.md tanpa perlu membuka log mentah.

Pemakaian:
  write-measure.py <blok> <from> <to> <frames> <wall_detik> ok|gagal [file_log]
"""
import json
import os
import sys

b, a, e, n, wall, status = sys.argv[1:7]
log_path = sys.argv[7] if len(sys.argv) > 7 else ""

rec = {
    "block": b,
    "from": int(a),
    "to": int(e),
    "frames": int(n),
    "wall": int(wall),
    "status": status,
}

if status == "ok":
    rec["s_per_frame"] = round(int(wall) / int(n), 2)
else:
    rec["s_per_frame"] = None
    tail = ""
    if log_path and os.path.exists(log_path):
        tail = "\n".join(open(log_path, errors="replace").read().splitlines()[-14:])
    rec["error"] = tail[-1500:]

with open("measure_%s.json" % b, "w", encoding="utf-8") as fh:
    fh.write(json.dumps(rec, ensure_ascii=False) + "\n")

print("measure_%s.json: %s" % (b, json.dumps(rec, ensure_ascii=False)[:400]))

line = "### Blok %s (%s-%s): %s frame, %s s, %s" % (
    b, a, e, n, wall,
    ("**%s s/frame**" % rec["s_per_frame"]) if status == "ok" else "**GAGAL**")

summary = os.environ.get("GITHUB_STEP_SUMMARY")
if summary:
    with open(summary, "a", encoding="utf-8") as fh:
        fh.write(line + "\n")
