#!/usr/bin/env bash
# Ambil zip sumber dari PAYLOAD_URL, verifikasi sha256, lalu unzip ke root workspace.
# Dipakai tiap job karena job GitHub Actions tidak berbagi filesystem.
# 19 Des 2026: host filebin kadang menjawab halaman HTML ("Heads up!") alih-alih berkasnya.
# Sekarang hasil unduhan dicek dulu (harus benar-benar zip, magic "PK") sebelum lanjut.
set -euo pipefail

: "${PAYLOAD_URL:?PAYLOAD_URL wajib diisi}"
: "${PAYLOAD_SHA:?PAYLOAD_SHA wajib diisi}"
ZIP="${PAYLOAD_ZIP:-/tmp/payload.zip}"

ok=0
for i in 1 2 3 4 5 6; do
  curl -sSL --retry 3 --retry-delay 4 --max-time 300 \
    -H "Accept: application/octet-stream" -H "Cache-Control: no-cache" \
    -o "$ZIP" "$PAYLOAD_URL" || true
  if [ -s "$ZIP" ] && [ "$(head -c 2 "$ZIP")" = "PK" ]; then
    ok=1
    break
  fi
  echo "unduhan belum berupa zip (kemungkinan halaman peringatan host), coba lagi ($i)"
  sleep 8
done
if [ "$ok" != "1" ]; then
  echo "::error::payload tidak terunduh sebagai zip dari $PAYLOAD_URL (host menjawab HTML atau tidak terjangkau)"
  exit 1
fi
test -s "$ZIP" || { echo "::error::payload kosong"; exit 1; }
echo "$PAYLOAD_SHA  $ZIP" | sha256sum -c -
unzip -q -o "$ZIP" -d .
echo "payload siap (isi: src/, public/, scripts/, voice/)"
