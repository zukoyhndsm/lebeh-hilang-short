# lebeh-hilang-short

Pipeline render untuk short **"Gimana kalau lebah hilang"** — 1440x2560 vertikal, 30 fps,
2029 frame (~67,6 s) — pakai **Remotion** + aset 3D **Kenney (CC0)** di **GitHub Actions**
(runner publik 4 core/16 GB, 8 job paralel).

## Isi repo

| path | isi |
|---|---|
| `.github/workflows/render-lebah.yml` | workflow render (matrix 8 blok + job `finish` untuk gabung, mux, laporan; job `finish` memasang `ffmpeg` sendiri) |
| `scripts/plan-blocks.py` | pembagi timeline jadi blok frame |
| `scripts/check-scale.py` | cek skala -> ukuran output wajib bilangan bulat |
| `scripts/pull-payload.sh` | unduh + verifikasi sha256 + unzip paket sumber |
| `scripts/write-measure.py` | tulis `measure_<blok>.json` per blok (angka kecepatan / pesan gagal) |
| `scripts/check-final.py` | verifikasi hasil akhir: 2029 frame, 1440x2560, ada audio + durasi audio tidak terpotong |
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
2. **Klik `Run workflow` (dispatch BARU)** dengan `artifact_run_id = <ID>` (mis. `50426663757`),
   `mode=full`. Job `render` dilewati, job `finish` mengunduh potongan dari run tersebut, lalu
   gabung + mux VO.

> **Jangan pakai `Re-run failed jobs`.** Kalau kamu menekan re-run, GitHub memakai berkas workflow
> **dari commit run aslinya**, bukan dari `main` yang terbaru — jadi perbaikan yang di-push
> setelahnya tidak ikut terpakai dan job-nya gagal lagi dengan error yang sama. Selalu tekan
> `Run workflow` baru supaya versi terbaru yang jalan.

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
- **19 Des 2026 (percobaan `Re-run failed jobs` gagal lagi).** Floyd menekan re-run; log-nya masih
  memakai glob lama (`ls blocks/block_*.mp4`), jadi perbaikan `63a16a7` tidak terpakai dan
  `finish` gagal lagi (`exit code 2`). Sejak itu README ini menegaskan: pakai `Run workflow` baru.
- **19 Des 2026 (run baru: semua langkah sampai mux lulus, tapi gagal `ffmpeg: command not found`).**
  8 potongan berhasil diunduh dari run lama (`CNT=8 dari 8 blok`), paket sumber terverifikasi
  (`/tmp/payload.zip: OK`), lalu langkah mux mati dengan exit 127. Penyebab: runner `ubuntu-26.04`
  ternyata **tidak menyertakan ffmpeg** (job `render` tidak butuh ffmpeg sistem karena Remotion
  membawa binernya sendiri). Perbaikan: langkah baru **`Pasang ffmpeg + cek python3`** di job
  `finish` (jalan saat `mode=full`): pakai ffmpeg bawaan kalau ada, kalau tidak pasang lewat apt
  (3x percobaan), dan kalau apt tetap gagal pakai build statis johnvansickle (berisi `ffmpeg` +
  `ffprobe`, di-`cp` ke `/usr/local/bin`). `python3` juga dicek.
- **19 Des 2026 (langkah mux diperkuat).** Langkah `Gabung + mux + verifikasi` sekarang:
  (1) menolak jalan kalau `voice/vo.mp3` tidak ada (pesan jelas), (2) mengecek jumlah frame hasil
  `-c copy` dan otomatis encode ulang kalau tidak pas (fallback), (3) mengecek durasi audio hasil
  mux tidak jauh lebih pendek dari video, supaya VO terpotong ketahuan sebelum diumumkan sukses.

## Lisensi

Aset 3D dari **Kenney** (CC0). Naskah + VO milik Floyd.
