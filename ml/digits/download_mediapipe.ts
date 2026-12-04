// SignQuest/ml/digits/download_mediapipe.ts
// Downloads @mediapipe/hands assets locally for offline landmark extraction.
const baseUrl = "https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/";
const outDir = "SignQuest/ml/digits/vendor/mediapipe_hands";
await Deno.mkdir(outDir, { recursive: true });

const files = [
  "hands.js",
  "hands.binarypb",
  "hands_solution_packed_assets.data",
  "hands_solution_packed_assets_loader.js",
  "hands_solution_simd_wasm_bin.js",
  "hands_solution_simd_wasm_bin.wasm",
  "hands_solution_wasm_bin.js",
  "hands_solution_wasm_bin.wasm",
  "hand_landmark_full.tflite",
  "hand_landmark_lite.tflite"
];

for (const f of files) {
  const dest = `${outDir}/${f}`;
  const res = await fetch(baseUrl + f);
  if (!res.ok) {
    throw new Error(`Failed to fetch ${f}: ${res.status} ${res.statusText}`);
  }
  const data = new Uint8Array(await res.arrayBuffer());
  await Deno.writeFile(dest, data);
  console.log(`Downloaded ${f} (${(data.length / 1024).toFixed(1)} KB)`);
}
console.log("All MediaPipe Hands files downloaded.");
