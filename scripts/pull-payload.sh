#!/usr/bin/env bash
# Ambil zip sumber dari PAYLOAD_URL, verifikasi sha256, lalu unzip ke root workspace.
# Dipakai tiap job karena job GitHub Actions tidak berbagi filesystem.
set -euo pipefail

: "${PAYLOAD_URL:?PAYLOAD_URL wajib diisi}"
: "${PAYLOAD_SHA:?PAYLOAD_SHA wajib diisi}"
ZIP="${PAYLOAD_ZIP:-/tmp/payload.zip}"

for i in 1 2 3 4 5; do
  if curl -sSL --retry 3 --retry-delay 4 --max-time 300 \
       -H "Accept: application/octet-stream" -o "$ZIP" "$PAYLOAD_URL"; then
    break
  fi
  echo "unduh gagal, coba lagi ($i)"
  sleep 6
done

test -s "$ZIP" || { echo "::error::payload tidak terunduh"; exit 1; }
echo "$PAYLOAD_SHA  $ZIP" | sha256sum -c -
unzip -q -o "$ZIP" -d .
echo "payload siap (isi: src/, public/, scripts/, voice/)"
