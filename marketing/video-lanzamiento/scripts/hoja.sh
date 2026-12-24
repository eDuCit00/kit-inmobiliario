#!/usr/bin/env bash
# Hoja de contactos: bash scripts/hoja.sh <salida.jpg> [cada N fotogramas] [rango] [composición]
set -e
[ -d out/bundle ] || npx remotion bundle --out-dir=out/bundle --log=error
D=out/hoja_$$; mkdir -p "$D"
npx remotion render out/bundle "${4:-VitriLanzamiento}" "$D" --sequence --muted --every-nth-frame="${2:-15}" --scale=0.3 --image-format=jpeg ${3:+--frames=$3} --log=error
ls "$D" | sort -V | sed "s|.*|file '&'|" > "$D/lista.txt"
ffmpeg -y -loglevel error -f concat -i "$D/lista.txt" -vf "tile=8x${5:-4}:padding=6" "${1%.jpg}-%d.jpg"
rm -r "$D"
