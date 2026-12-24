#!/usr/bin/env bash
# Exporta un MP4 listo para subir (H.264, -14 LUFS): bash scripts/exportar.sh dalia|jorge
# Compila antes con: npx remotion bundle --out-dir=out/bundle
set -e
V="${1:-dalia}"
[ "$V" = jorge ] && ID=VitriLanzamientoJorge || ID=VitriLanzamiento
npx remotion render out/bundle "$ID" "out/crudo-$V.mp4" --codec=h264 --crf=17 --concurrency="${2:-6}" --log=error
ffmpeg -y -loglevel error -i "out/crudo-$V.mp4" -c:v copy -af "loudnorm=I=-14:TP=-1.5:LRA=11" -ar 48000 -c:a aac -b:a 256k -movflags +faststart "out/vitri-lanzamiento-$V.mp4"
rm "out/crudo-$V.mp4"
