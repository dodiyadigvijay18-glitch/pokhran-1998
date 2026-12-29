#!/bin/sh
# tools/outro.sh <film.mp4> <out.mp4>  ->  the film followed by your channel's end card, re-encoded as one file.
# Make the end card once (1080x1920, 30 fps, with sound) and save it as ../EndCard.mp4, or point END_CARD at it. Optional: a film is complete without one.
END="${END_CARD:-../EndCard.mp4}"
if [ ! -f "$END" ]; then echo "no end card at $END. Deliver the film without it." >&2; exit 1; fi
ffmpeg -v error -y -i "$1" -i "$END" \
  -filter_complex "[0:v]fps=30,format=yuv420p[v0];[1:v]fps=30,format=yuv420p[v1];[0:a]aresample=48000[a0];[1:a]aresample=48000[a1];[v0][a0][v1][a1]concat=n=2:v=1:a=1[v][a]" \
  -map "[v]" -map "[a]" -c:v libx264 -crf 18 -preset medium -c:a aac -b:a 192k -movflags +faststart "$2"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$2"
