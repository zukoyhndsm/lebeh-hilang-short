# lebeh-hilang-short

Pipeline render untuk short **"Gimana kalau lebah hilang"** — 1440x2560 vertikal, 30 fps,
2029 frame (~67,6 s) — pakai **Remotion** + aset 3D **Kenney (CC0)** di **GitHub Actions**
(runner publik 4 core/16 GB, 8 job paralel).

## Isi repo

| path | isi |
|---|---|
| `.github/workflows/render-lebah.yml` | workflow render (matrix 8 blok + job `finish` untuk gabung, mux, laporan) |
| `scripts/plan-blocks.py` | pembagi timeline jadi blok frame |
| `scripts/pull-payload.sh` | unduh + verifikasi sha256 + unzip paket sumber |
| `scripts/write-result.py` | tulis `RESULT.md` dari hasil tiap blok |
| `src/`, `public/`, `scripts/`, `package.json`, `tsconfig.json` | masuk lewat langkah import (sekali saja) |

## Cara render (manual, sengaja)

Actions -> **Render Lebah 2K** -> **Run workflow**:

| input | arti |
|---|---|
| `mode` | `probe` = uji 4 frame/blok (ukur kecepatan) · `full` = render penuh 2029 frame |
| `blocks` | jumlah job paralel (maks 8, default 8) |
| `payload_url` | URL zip sumber (default sudah terisi) |
| `import_source` | commit sumber ke repo (sekali saja) |

Urutan pakai:

1. Jalankan `mode=probe` -> baca angka `s/frame` di `RESULT.md`.
2. Kalau bagus, jalankan `mode=full` **sekali** -> hasil `lebeh-2K.mp4` + link publik di `RESULT.md`.

## Catatan resource (sesuai kebijakan pemakaian wajar GitHub)

- Workflow **hanya manual** (`workflow_dispatch`): tidak ada `schedule`/cron dan tidak ada trigger
  `push`, jadi tidak akan pernah render otomatis/berulang, dan tidak ada loop render tak terbatas.
- Matrix dibatasi maks 8 job; tiap job ±20-40 menit, jauh di bawah batas 6 jam per job.
- Artifact potongan disimpan 1 hari, hasil akhir 3 hari.
- Repo publik: runner gratis. Tetap jalankan sesedikit mungkin.

## Lisensi

Aset 3D dari **Kenney** (CC0). Naskah + VO milik Floyd.
