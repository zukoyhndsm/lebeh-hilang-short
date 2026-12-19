# Hasil render terakhir

- mode: `full`
- waktu (UTC): 2026-12-19 03:25 (job `finish`; potongan blok dipakai ulang dari run `50426663757` lewat `artifact_run_id`)
- blok selesai: 8 dari 8
- total frame terukur: 2029, total wall render: 18983 s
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

- hasil akhir (verifikasi di CI): frames=2029, 1440x2560, 30/1 fps, codec h264, durasi 67.633333 s
- verifikasi independen (ffprobe `-count_frames`, 19 Des 2026): h264 1440x2560, 30/1 fps, **2029 frame**, audio aac mono 44,1 kHz 67,616 s
- sha256 hasil akhir: `6a232a1ddd00b57877b1140b7c500955bb6ef95229f9c582c4e1a19193486982` (66 669 167 byte)
- link publik hasil: https://filebin.net/lebehfinal2k/lebeh-2K.mp4 (bin `lebehfinal2k`, berlaku sampai 25 Des 2026)
  - catatan: langkah unggah filebin di workflow bersifat `continue-on-error`, jadi kegagalannya tidak membunyikan alarm; bin lama `lebeh2kout` kosong. Link di baris ini diunggah manual dan sudah diverifikasi (unduh ulang md5 + sha256 cocok).
- artifact: `lebeh-2K` (berlaku sampai 22 Des 2026) / potongan `block-*` (1 hari)
- audio: voice-over Indonesia 67,709 s, tersinkron (selisih 0,09 s terhadap video)
- ukuran target: 1440x2560, 30 fps, 2029 frame (~67,6 s)

Workflow ini manual (`workflow_dispatch`): tidak ada schedule/cron, tidak ada trigger push.
