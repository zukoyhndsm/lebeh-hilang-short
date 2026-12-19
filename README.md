# lebeh-hilang-short

Pipeline render untuk short **"Gimana kalau lebah hilang"** — 1440x2560 vertikal, 30 fps,
2029 frame (~67,6 s) — pakai **Remotion** + aset 3D **Kenney (CC0)** di **GitHub Actions**
(runner publik 4 core/16 GB, 8 job paralel).

## Isi repo

| path | isi |
|---|---|
| `.github/workflows/render-lebah.yml` | workflow render (matrix 8 blok + job `finish` untuk gabung, mux, laporan) |
| `scripts/plan-blocks.py` | pembagi timeline jadi blok frame |
| `scripts/check-scale.py` | cek skala -> ukuran output wajib bilangan bulat |
| `scripts/pull-payload.sh` | unduh + verifikasi sha256 + unzip paket sumber |
| `scripts/write-measure.py` | tulis `measure_<blok>.json` per blok (angka kecepatan / pesan gagal) |
| `scripts/check-final.py` | verifikasi hasil akhir: 2029 frame, 1440x2560, ada audio |
| `scripts/write-result.py` | tulis `RESULT.md` dari hasil tiap blok |
| `src/`, `public/`, `scripts/`, `package.json`, `tsconfig.json` | masuk lewat langkah import (sekali saja) |

## Cara render (manual, sengaja)

Actions -> **Render Lebah 2K** -> **Run workflow**:

| input | arti |
|---|---|
| `mode` | `probe` = uji 8 frame/blok (ukur kecepatan) · `full` = render penuh 2029 frame |
| `blocks` | jumlah job paralel (maks 8, default 8) |
| `payload_url` | URL zip sumber (default sudah terisi) |
| `artifact_run_id` | ID run lama kalau potongan bloknya mau dipakai ulang (render dilewati). Kosong = render run ini sendiri |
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

## Pakai potongan dari run yang sudah sukses (tanpa render ulang)

Kalau run sebelumnya sudah selesai render semua blok tapi job `finish` gagal, potongan itu masih
tersimpan ±24 jam dan bisa dipakai ulang:

1. Ambil ID run-nya (Actions -> run itu -> URL memuat `/actions/runs/<ID>`).
2. Run workflow lagi dengan `artifact_run_id = <ID>` (mis. `50426663757`), `mode=full`.
   Job `render` dilewati, job `finish` mengunduh potongan dari run tersebut, lalu gabung + mux VO.

## Riwayat perbaikan

- **19 Des 2026 (run #1 dan #2 gagal).** Semua blok gagal di langkah `Render blok`:
  `TypeError: The "height" prop passed to stitchFramesToVideo() must be an integer,
  but is 2559.9359999999997`. Penyebab: `--scale=1.3333` -> 1920 x 1.3333 = 2559.936 (bukan
  bilangan bulat), padahal Remotion wajib bilangan bulat di tahap penggabungan frame.
  Perbaikan: `SCALE=1.3333333333333333` (= 2560/1920) -> output tepat 1440x2560; ditambah langkah
  `Cek skala` (gagal dalam detik, bukan menit) dan pesan error tiap blok disimpan ke
  `measure_<blok>.json` + `RESULT.md` (job `finish` juga selalu menulis laporan).
- **19 Des 2026 (run #3: 8 blok render sukses, job penggabung gagal).** Semua 8 blok selesai
  (rata-rata 9,36 s/frame; 6,31-13,23 s/frame per blok), tapi job `finish` gagal di langkah
  `Susun daftar concat`: ia mencari `blocks/block_*.mp4`, sedangkan `upload-artifact` menyimpannya
  sebagai `blocks/out/block_*.mp4` -> `CNT=0` lalu `exit 1`. Perbaikan: daftar potongan dicari
  dengan `find blocks -name 'block_*.mp4'` (cocok untuk kedua tata letak), plus input
  `artifact_run_id` untuk memakai ulang potongan dari run sebelumnya.
- `scripts/pull-payload.sh` sekarang menolak hasil unduhan yang bukan zip (host kadang menjawab
  halaman HTML) dan mencoba ulang sampai 6 kali sebelum menyerah.
- Langkah `Susun daftar concat` gagal dengan pesan jelas kalau potongan blok tidak lengkap.

## Lisensi

Aset 3D dari **Kenney** (CC0). Naskah + VO milik Floyd.
