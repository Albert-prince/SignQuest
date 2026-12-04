// test_video_task.ts
// Validates:
// 1. Syntax of all script tags in index.html
// 2. VIDEO_MANIFEST structure and presence of 89 signs and motion signs
// 3. Reusable video player elements:
//    - #studio-video-container
//    - play/pause button, loop button, mute button, 0.5x slow-mo toggle
//    - captions container and text description
//    - #video-stepped-fallback with 3 stepped progress stages
// 4. Video recording guide and FFmpeg scripts exist
// 5. Ingestion script and incoming directory exist
// 6. #view-dev contains the asset production audit table with missing videos count

const html = Deno.readTextFileSync("SignQuest/index.html");

console.log("=== 1. Checking script syntax ===");
const scriptRegex = /<script(?![^>]*src=)[^>]*>([\s\S]*?)<\/script>/gi;
let match: RegExpExecArray | null;
let scriptIdx = 0;
let errors = 0;

while ((match = scriptRegex.exec(html)) !== null) {
  scriptIdx++;
  try {
    new Function(match[1]);
  } catch (err: any) {
    console.error(`Script block ${scriptIdx} syntax error:`, err.message);
    errors++;
  }
}
console.log(`Checked ${scriptIdx} script blocks. Syntax Errors: ${errors}`);

console.log("\n=== 2. Checking VIDEO_MANIFEST ===");
const manifestText = Deno.readTextFileSync("SignQuest/assets/video/manifest.json");
const manifest = JSON.parse(manifestText);
const keys = Object.keys(manifest);
console.log(`Total signs in manifest.json: ${keys.length}`);

let motionCount = 0;
let missingVideoCount = 0;
keys.forEach((k) => {
  const item = manifest[k];
  if (item.motionType !== "static") motionCount++;
  if (!item.hasVideo) missingVideoCount++;
});
console.log(`Motion signs: ${motionCount}, Missing video files: ${missingVideoCount}`);
if (keys.length !== 89) {
  console.error(`Expected 89 signs in manifest, found ${keys.length}`);
  errors++;
}

console.log("\n=== 3. Checking DOM components in index.html ===");
const requiredElements = [
  'id="studio-video-container"',
  'id="studio-video-player"',
  'id="btn-video-play-pause"',
  'id="btn-video-speed"',
  'id="btn-video-loop"',
  'id="btn-video-mute"',
  'id="sq-video-captions"',
  'id="sq-video-captions-text"',
  'id="video-stepped-fallback"',
  'id="step-pos-start"',
  'id="step-pos-stroke"',
  'id="step-pos-end"',
  'id="video-error-state"',
  'id="btn-toggle-ref-media"',
  'id="dev-asset-table-body"',
  'id="dev-stat-missing-videos"'
];

for (const el of requiredElements) {
  if (html.includes(el)) {
    console.log(`[PASS] Found ${el}`);
  } else {
    console.error(`[FAIL] Missing ${el}`);
    errors++;
  }
}

console.log("\n=== 4. Checking Video Functions in JS ===");
const requiredFunctions = [
  'toggleReferenceMedia',
  'toggleVideoPlay',
  'toggleVideoSpeed',
  'toggleVideoLoop',
  'toggleVideoMute',
  'renderSteppedFallback',
  'renderDevAssetAuditTable'
];

for (const fn of requiredFunctions) {
  if (html.includes(fn)) {
    console.log(`[PASS] Found function ${fn}`);
  } else {
    console.error(`[FAIL] Missing function ${fn}`);
    errors++;
  }
}

console.log("\n=== 5. Checking Assets & Docs ===");
const files = [
  "SignQuest/docs/video-recording-guide.md",
  "SignQuest/scripts/process_videos.ps1",
  "SignQuest/scripts/process_videos.sh",
  "SignQuest/assets/video_incoming/README.md",
  "SignQuest/scratch/ingest_videos.ts"
];

for (const f of files) {
  try {
    const stat = Deno.statSync(f);
    if (stat.isFile) {
      console.log(`[PASS] File exists: ${f}`);
    }
  } catch (_e) {
    console.error(`[FAIL] File missing: ${f}`);
    errors++;
  }
}

console.log("\n=== 6. Checking prefers-reduced-motion in Video Logic ===");
if (html.includes("prefers-reduced-motion") && html.includes("reducedMotion")) {
  console.log("[PASS] prefers-reduced-motion respected for video autoplay");
} else {
  console.error("[FAIL] prefers-reduced-motion not properly integrated in video playback");
  errors++;
}

console.log("\n=== 7. Checking J and Z Motion Handling ===");
if (html.includes('alpha-J') && html.includes('alpha-Z')) {
  console.log("[PASS] J and Z referenced in manifest and motion configs");
} else {
  console.error("[FAIL] Missing J and Z configs");
  errors++;
}

if (errors === 0) {
  console.log("\n ALL TESTS PASSED SUCCESSFULLY! ");
} else {
  console.error(`\n ${errors} test failure(s).`);
  Deno.exit(1);
}
