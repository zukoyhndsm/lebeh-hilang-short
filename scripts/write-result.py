#!/usr/bin/env python3
"""Tulis RESULT.md: ringkasan hasil render (per blok, kecepatan, kegagalan)."""
import datetime
import glob
import json
import os

MODE = os.environ.get("MODE", "probe")
PUBLIC_URL = "https://filebin.net/lebeh2kout/lebeh-2K.mp4"
TOTAL = int(os.environ.get("TOTAL_FRAMES", "2029"))
BLOCKS = int(os.environ.get("BLOCKS", "8"))
BLOCK_FRAMES = -(-TOTAL // BLOCKS)

rows = []
for p in sorted(glob.glob("blocks/measure_*.json")):
    try:
        rows.append(json.load(open(p)))
    except Exception as e:  # noqa: BLE001
        rows.append({"block": os.path.basename(p), "status": "gagal baca: %s" % e})

ok = [r for r in rows if r.get("status") == "ok"]
bad = [r for r in rows if r.get("status") != "ok"]
frames = sum(int(r["frames"]) for r in ok)
wall = sum(int(r["wall"]) for r in ok)
sf = round(wall / frames, 2) if frames else None
block_min = round(sf * BLOCK_FRAMES / 60, 1) if sf else None
full_min = round(sf * TOTAL / 60, 1) if sf else None

L = []
L.append("# Hasil render terakhir")
L.append("")
L.append("- mode: `%s`" % MODE)
L.append("- waktu (UTC): %s" % datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d %H:%M"))
L.append("- blok selesai: %d dari %d" % (len(ok), len(rows)))
if ok:
    L.append("- total frame terukur: %d, total wall: %d s" % (frames, wall))
    L.append("- **s/frame rata-rata: %s**" % sf)
    L.append("- perkiraan: 1 blok (%d frame) ~%s menit; render penuh %d frame terbagi %d job paralel ~%s menit + overhead"
             % (BLOCK_FRAMES, block_min, TOTAL, BLOCKS, full_min))
if bad:
    L.append("- **blok gagal: %d** (lihat bagian kesalahan di bawah)" % len(bad))
L.append("")
L.append("| blok | frame | wall (s) | s/frame | status |")
L.append("|---|---|---|---|---|")
for r in rows:
    L.append("| %s | %s | %s | %s | %s |" % (
        r.get("block"), r.get("frames", "-"), r.get("wall", "-"),
        r.get("s_per_frame", "-"), r.get("status")))
L.append("")
if bad:
    L.append("## Kesalahan")
    L.append("")
    for r in bad:
        L.append("**Blok %s** (%s):" % (r.get("block"), r.get("status")))
        L.append("")
        L.append("```")
        L.append((r.get("error") or "(tidak ada pesan error tersimpan)")[:900])
        L.append("```")
        L.append("")
if os.path.exists("verify.txt"):
    try:
        d = json.load(open("verify.txt"))
        st = d["streams"][0]
        L.append("- hasil akhir: frames=%s, %sx%s, %s fps, codec %s, durasi %s s" % (
            st.get("nb_read_frames"), st.get("width"), st.get("height"),
            st.get("avg_frame_rate"), st.get("codec_name"), d["format"].get("duration")))
    except Exception as e:  # noqa: BLE001
        L.append("- hasil akhir: gagal baca verify.txt (%s)" % e)
if MODE == "full":
    L.append("- link publik hasil (unduh pakai header `Accept: application/octet-stream`): %s" % PUBLIC_URL)
L.append("- artifact: `lebeh-2K` (disimpan 3 hari) / potongan `block-*` (1 hari)")
L.append("- ukuran target: 1440x2560, 30 fps, %d frame (~67,6 s)" % TOTAL)
L.append("")
L.append("Workflow ini manual (`workflow_dispatch`): tidak ada schedule/cron, tidak ada trigger push.")

open("RESULT.md", "w").write("\n".join(L) + "\n")
print("\n".join(L))
