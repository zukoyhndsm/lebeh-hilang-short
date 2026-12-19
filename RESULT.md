# Hasil render terakhir

- mode: `full`
- waktu (UTC): 2026-12-19 03:25
- blok selesai: 8 dari 8
- total frame terukur: 2029, total wall: 18983 s
- **s/frame rata-rata: 9.36**
- perkiraan: 1 blok (254 frame) ~39.6 menit; render penuh 2029 frame terbagi 8 job paralel ~316.5 menit + overhead

| blok | frame | wall (s) | s/frame | status |
|---|---|---|---|---|
| 0 | 254 | 1644 | 6.47 | ok |
| 1 | 254 | 3174 | 12.5 | ok |
| 2 | 254 | 1994 | 7.85 | ok |
| 3 | 254 | 2938 | 11.57 | ok |
| 4 | 254 | 1604 | 6.31 | ok |
| 5 | 254 | 3361 | 13.23 | ok |
| 6 | 254 | 1730 | 6.81 | ok |
| 7 | 251 | 2538 | 10.11 | ok |

- hasil akhir: frames=2029, 1440x2560, 30/1 fps, codec h264, durasi 67.633333 s
- link publik hasil (unduh pakai header `Accept: application/octet-stream`): https://filebin.net/lebeh2kout/lebeh-2K.mp4
- artifact: `lebeh-2K` (disimpan 3 hari) / potongan `block-*` (1 hari)
- ukuran target: 1440x2560, 30 fps, 2029 frame (~67,6 s)

Workflow ini manual (`workflow_dispatch`): tidak ada schedule/cron, tidak ada trigger push.
