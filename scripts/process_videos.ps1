<#
.SYNOPSIS
    SignQuest ML Pro — Video Encoding, Poster Generation & Still Extraction Script

.DESCRIPTION
    Processes raw ASL video footage from assets/video_incoming/ into:
    1. Web-optimized MP4 (H.264/CRF 24, +faststart, under 1.5MB)
    2. WebM (VP9/CRF 32, under 1.0MB)
    3. High-resolution poster frame (JPEG)
    4. Clean reference still frame (PNG) for assets/reference/
#>

param(
    [string]$IncomingDir = "assets/video_incoming",
    [string]$OutputDir   = "assets/video",
    [string]$RefDir      = "assets/reference"
)

# Ensure FFmpeg is available
if (-not (Get-Command ffmpeg -ErrorAction SilentlyContinue)) {
    Write-Warning "FFmpeg executable not found in PATH. Please install FFmpeg (e.g. winget install Gyan.FFmpeg or brew install ffmpeg)."
    exit 1
}

New-Item -ItemType Directory -Force -Path $OutputDir | Out-Null
New-Item -ItemType Directory -Force -Path $RefDir | Out-Null

$videoFiles = Get-ChildItem -Path $IncomingDir -Include *.mp4,*.mov,*.mkv,*.webm,*.avi -File

if ($videoFiles.Count -eq 0) {
    Write-Host "No video files found in $IncomingDir. Please place raw recordings there." -ForegroundColor Yellow
    exit 0
}

Write-Host "Found $($videoFiles.Count) video clip(s) to process..." -ForegroundColor Cyan

foreach ($file in $videoFiles) {
    $baseName = [System.IO.Path]::GetFileNameWithoutExtension($file.Name)
    $cleanId = $baseName.Trim()

    Write-Host "Processing sign: $cleanId..." -ForegroundColor Green

    $mp4Out    = Join-Path $OutputDir "$cleanId.mp4"
    $webmOut   = Join-Path $OutputDir "$cleanId.webm"
    $posterOut = Join-Path $OutputDir "$cleanId-poster.jpg"
    $stillOut  = Join-Path $RefDir "$cleanId.png"

    # 1. Web-Optimized MP4 (H.264 / CRF 24 / FastStart for instant playback)
    Write-Host "  -> Encoding MP4 (H.264)..." -ForegroundColor DarkGray
    & ffmpeg -y -i $file.FullName -c:v libx264 -crf 24 -preset slow -pix_fmt yuv420p -an -movflags +faststart $mp4Out 2>$null

    # 2. Modern WebM (VP9 / CRF 32)
    Write-Host "  -> Encoding WebM (VP9)..." -ForegroundColor DarkGray
    & ffmpeg -y -i $file.FullName -c:v libvpx-vp9 -crf 32 -b:v 0 -an $webmOut 2>$null

    # 3. Poster Image Frame (Extracted at t = 1.0s)
    Write-Host "  -> Extracting poster frame..." -ForegroundColor DarkGray
    & ffmpeg -y -ss 00:00:01.000 -i $file.FullName -vframes 1 -q:v 2 $posterOut 2>$null

    # 4. Reference Still Frame for Curriculum Reference Panel
    Write-Host "  -> Extracting reference still ($stillOut)..." -ForegroundColor DarkGray
    & ffmpeg -y -ss 00:00:01.200 -i $file.FullName -vframes 1 $stillOut 2>$null
}

Write-Host "FFmpeg processing completed successfully! Run 'deno run --allow-read --allow-write SignQuest/scratch/ingest_videos.ts' to register assets." -ForegroundColor Green
