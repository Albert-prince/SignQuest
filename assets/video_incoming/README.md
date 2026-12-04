# Video Incoming Folder

Drop your recorded ASL demonstration video clips into this directory.
Supported formats: `.mp4`, `.mov`, `.webm`, `.mkv`.

### File Naming Convention
You can name files by:
1. **Sign ID (Preferred)**: e.g. `alpha-J.mp4`, `num-11.mp4`, `wlasl-4-0.mp4`
2. **Sign Word**: e.g. `hello.mp4`, `water.mp4`, `digit_12.mp4`

### Automatic Processing & Registration
To process raw clips with FFmpeg into web-optimized MP4 & WebM, extract poster frames, and register them into the manifest:
1. Process clips with FFmpeg:
   ```bash
   pwsh SignQuest/scripts/process_videos.ps1
   # Or on Linux/macOS: bash SignQuest/scripts/process_videos.sh
   ```
2. Register into the video manifest:
   ```bash
   deno run --allow-read --allow-write SignQuest/scratch/ingest_videos.ts
   ```
