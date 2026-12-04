# Reference Incoming Folder

Drop your hand-drawn or photographed ASL reference images into this directory.
Supported formats: `.svg`, `.png`, `.jpg`, `.jpeg`, `.webp`.

### File Naming Convention
You can name files by:
1. **Sign ID**: e.g., `num-5.png`, `wlasl-4-0.jpg`, `alpha-C.svg`
2. **Sign Word**: e.g., `hello.png`, `book.jpg`, `digit_5.png`

### Running the Ingestion Script
To process, normalize, resize, and register incoming images into the manifest:
```bash
deno run --allow-read --allow-write SignQuest/scratch/ingest_incoming.ts
```
The script will:
- Validate each incoming file
- Name it by official Sign ID (`[signId].[ext]`)
- Move/copy it to `SignQuest/assets/reference/`
- Register it in `SignQuest/assets/reference/manifest.json` with status `"needs_review"`
- Output a clear summary of processed assets
