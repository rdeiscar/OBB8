#!/bin/bash
# Recodifica los vídeos para web (sin sonido, inicio rápido). uso: videos.sh <Astrofotos> <dist>
A="$1"; D="$2/video"
enc(){ ffmpeg -v error -y -i "$A/$1" -an -c:v libx264 -preset slow -crf "$3" -pix_fmt yuv420p -movflags +faststart -threads 4 ${4:+-vf "$4"} "$D/$2.mp4" && echo "$2 $(stat -c %s "$D/$2.mp4")"; }
export -f enc; export A D
enc "210829 Júpiter GIF 400ms.mp4" 210829-jupiter 22 & enc "221002 Júpiter.mp4" 221002-jupiter 23 & enc "221002 Júpiter II.mp4" 221002-jupiter-ii 23 & enc "230103 Júpiter.mp4" 230103-jupiter 23 &
wait
enc "230924 Jupiter.mp4" 230924-jupiter 23 & enc "250914 Júpiter.mp4" 250914-jupiter 23 & enc "230825 Sol video 4191.mp4" 250823-sol 25 & enc "260828 Eclipse Lunar.mp4" 260828-eclipse-lunar 23 &
wait
