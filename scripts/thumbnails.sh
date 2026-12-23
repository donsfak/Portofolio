#!/usr/bin/env bash
# Regenerate project previews with ImageMagick. Galleries keep their original files.
set -eu
cd "$(dirname "$0")/../public/assets"
mkdir -p thumbs
for file in trackers_{1,2,3}.png weather/{mobile,analyses,graphiques}.webp; do
  name=$(basename "$file")
  convert "$file" -resize 'x560>' -quality 85 "thumbs/${name%.*}.webp"
done
convert portrait-soro.webp -resize 480x -quality 85 thumbs/portrait-480.webp
convert portrait-soro.webp -resize 800x -quality 85 thumbs/portrait-800.webp
convert faceguard/scanner.webp -resize 640x -quality 88 thumbs/scanner.webp
convert case-study/courbes-pr.webp -resize 640x -quality 88 thumbs/courbes-pr.webp
