#!/usr/bin/env bash
# SignQuest ML Pro — Video Encoding, Poster Generation & Still Extraction Script

set -e

INCOMING_DIR="assets/video_incoming"
OUTPUT_DIR="assets/video"
REF_DIR="assets/reference"

if ! command -v ffmpeg &> /dev/null; then
    echo "Error: ffmpeg is not installed or not in PATH."
    exit 1
fi

mkdir -p "$OUTPUT_DIR"
mkdir -p "$REF_DIR"

shopt -s nullglob
files=("$INCOMING_DIR"/*.mp4 "$INCOMING_DIR"/*.mov "$INCOMING_DIR"/*.mkv "$INCOMING_DIR"/*.webm)

if [ ${#files[@]} -eq 0 ]; then
    echo "No raw video files found in $INCOMING_DIR."
    exit 0
fi

echo "Processing ${#files[@]} video clips..."

for file in "${files[@]}"; do
    filename=$(basename "$file")
    id="${filename%.*}"

    echo "Processing sign: $id..."
    
    # 1. MP4 (H.264 / CRF 24 / FastStart)
    ffmpeg -y -i "$file" -c:v libx264 -crf 24 -preset slow -pix_fmt yuv420p -an -movflags +faststart "$OUTPUT_DIR/$id.mp4" -loglevel error
    
    # 2. WebM (VP9 / CRF 32)
    ffmpeg -y -i "$file" -c:v libvpx-vp9 -crf 32 -b:v 0 -an "$OUTPUT_DIR/$id.webm" -loglevel error
    
    # 3. Poster frame (JPEG at t=1.0s)
    ffmpeg -y -ss 00:00:01.000 -i "$file" -vframes 1 -q:v 2 "$OUTPUT_DIR/$id-poster.jpg" -loglevel error
    
    # 4. Clean reference still (PNG)
    ffmpeg -y -ss 00:00:01.200 -i "$file" -vframes 1 "$REF_DIR/$id.png" -loglevel error
done

echo "Done! Clips encoded to $OUTPUT_DIR and stills saved to $REF_DIR."
