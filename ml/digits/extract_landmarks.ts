// SignQuest/ml/digits/extract_landmarks.ts
// Runs MediaPipe Hands in headless Chrome over all 700 images in Datasets/ASL Digits/
// and writes raw 21-landmark coordinates to SignQuest/ml/digits/landmarks.json.

const DATASET_ROOT = "Datasets/ASL Digits";
const VENDOR_DIR = "SignQuest/ml/digits/vendor/mediapipe_hands";
const OUT_LANDMARKS = "SignQuest/ml/digits/landmarks.json";
const OUT_REPORT = "SignQuest/ml/digits/extraction_report.json";

interface ImageItem {
  id: string;
  split: "train" | "test";
  label: string;
  signer: string;
  relPath: string;
}

const items: ImageItem[] = [];
for (const [dirName, split] of [["asl_dataset_digits", "train"], ["test", "test"]] as const) {
  for (let d = 0; d <= 9; d++) {
    const label = String(d);
    const classDir = `${DATASET_ROOT}/${dirName}/${label}`;
    for (const entry of Deno.readDirSync(classDir)) {
      if (!entry.isFile) continue;
      const lower = entry.name.toLowerCase();
      if (!lower.endsWith(".jpeg") && !lower.endsWith(".jpg") && !lower.endsWith(".png")) continue;
      const m = entry.name.match(/^(hand\d+)/i);
      const signer = m ? m[1].toLowerCase() : "unknown";
      items.push({
        id: `${split}/${label}/${entry.name}`,
        split,
        label,
        signer,
        relPath: `${dirName}/${label}/${entry.name}`
      });
    }
  }
}

console.log(`Queued ${items.length} images for MediaPipe Hands landmark extraction.`);

const extractorHtml = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <script src="/vendor/mediapipe_hands/hands.js"></script>
</head>
<body>
<canvas id="c" width="400" height="400"></canvas>
<script>
(async () => {
  const log = (msg) => fetch('/log', { method: 'POST', body: msg }).catch(() => {});
  try {
    const items = await (await fetch('/manifest.json')).json();
    const hands = new Hands({
      locateFile: (file) => '/vendor/mediapipe_hands/' + file
    });
    hands.setOptions({
      maxNumHands: 1,
      modelComplexity: 1,
      minDetectionConfidence: 0.4,
      minTrackingConfidence: 0.4
    });

    let currentResolve = null;
    hands.onResults((results) => {
      if (currentResolve) {
        const r = currentResolve;
        currentResolve = null;
        r(results);
      }
    });

    const canvas = document.getElementById('c');
    const ctx = canvas.getContext('2d');

    function loadImg(url) {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = (e) => reject(e);
        img.src = url;
      });
    }

    const batch = [];
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const img = await loadImg('/dataset/' + encodeURI(item.relPath));
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      const res = await new Promise((resolve) => {
        currentResolve = resolve;
        hands.send({ image: canvas });
      });

      const hasLm = res && res.multiHandLandmarks && res.multiHandLandmarks.length > 0;
      const handedness = (res && res.multiHandedness && res.multiHandedness[0])
        ? res.multiHandedness[0].label
        : null;
      batch.push({
        id: item.id,
        split: item.split,
        label: item.label,
        signer: item.signer,
        relPath: item.relPath,
        detected: !!hasLm,
        handedness,
        landmarks: hasLm ? res.multiHandLandmarks[0].map(p => ({ x: +p.x.toFixed(6), y: +p.y.toFixed(6), z: +p.z.toFixed(6) })) : null
      });

      if (batch.length >= 25 || i === items.length - 1) {
        await fetch('/batch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(batch.splice(0, batch.length))
        });
        await log('Processed ' + (i + 1) + '/' + items.length);
      }
    }
    await fetch('/done', { method: 'POST' });
  } catch (err) {
    await log('ERROR: ' + (err && err.stack ? err.stack : String(err)));
    await fetch('/done', { method: 'POST' });
  }
})();
</script>
</body>
</html>`;

const results: any[] = [];
let doneResolve!: () => void;
const donePromise = new Promise<void>((r) => { doneResolve = r; });

function mimeFor(path: string): string {
  if (path.endsWith(".js")) return "application/javascript";
  if (path.endsWith(".wasm")) return "application/wasm";
  if (path.endsWith(".json")) return "application/json";
  if (path.endsWith(".jpeg") || path.endsWith(".jpg")) return "image/jpeg";
  if (path.endsWith(".png")) return "image/png";
  return "application/octet-stream";
}

const server = Deno.serve({ hostname: "127.0.0.1", port: 0, onListen: () => {} }, async (req) => {
  const url = new URL(req.url);
  if (url.pathname === "/extractor.html" || url.pathname === "/manifest.json") {
    console.log("[HTTP]", req.method, url.pathname);
  }
  if (url.pathname === "/extractor.html") {
    return new Response(extractorHtml, { headers: { "Content-Type": "text/html" } });
  }
  if (url.pathname === "/manifest.json") {
    return new Response(JSON.stringify(items), { headers: { "Content-Type": "application/json" } });
  }
  if (url.pathname.startsWith("/vendor/mediapipe_hands/")) {
    const file = url.pathname.replace("/vendor/mediapipe_hands/", "");
    const bytes = await Deno.readFile(`${VENDOR_DIR}/${file}`);
    return new Response(bytes, { headers: { "Content-Type": mimeFor(file) } });
  }
  if (url.pathname.startsWith("/dataset/")) {
    const rel = decodeURI(url.pathname.replace("/dataset/", ""));
    const bytes = await Deno.readFile(`${DATASET_ROOT}/${rel}`);
    return new Response(bytes, { headers: { "Content-Type": mimeFor(rel) } });
  }
  if (url.pathname === "/batch" && req.method === "POST") {
    const chunk = await req.json();
    results.push(...chunk);
    return new Response("ok");
  }
  if (url.pathname === "/log" && req.method === "POST") {
    console.log("[Chrome]", await req.text());
    return new Response("ok");
  }
  if (url.pathname === "/done" && req.method === "POST") {
    doneResolve();
    return new Response("ok");
  }
  return new Response("Not found", { status: 404 });
});

const port = (server.addr as Deno.NetAddr).port;
console.log(`Local extraction server listening on http://127.0.0.1:${port}/extractor.html`);

const tempDir = await Deno.makeTempDir({ prefix: "mp_extract_" });
const chrome = new Deno.Command("C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", {
  args: [
    "--headless=new",
    "--no-sandbox",
    "--disable-gpu",
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
    `--user-data-dir=${tempDir}`,
    "--no-first-run",
    "--no-default-browser-check",
    `http://127.0.0.1:${port}/extractor.html`
  ],
  stderr: "piped",
  stdout: "null"
}).spawn();

(async () => {
  const dec = new TextDecoder();
  for await (const chunk of chrome.stderr) {
    const txt = dec.decode(chunk);
    if (txt.includes("ERROR") || txt.includes("CONSOLE") || txt.includes("FATAL")) {
      console.log("[Chrome stderr]", txt.trim());
    }
  }
})();

await Promise.race([
  donePromise,
  new Promise<void>((_, rej) => setTimeout(() => rej(new Error("Extraction timeout")), 240000))
]);
try { chrome.kill(); } catch (_e) {}
await server.shutdown();
try { await Deno.remove(tempDir, { recursive: true }); } catch (_e) {}

await Deno.writeTextFile(OUT_LANDMARKS, JSON.stringify(results));

// Compute detection rate per class
const perClass: Record<string, { total: number; detected: number; failed: number; rate: number; failedSamples: string[] }> = {};
for (let d = 0; d <= 9; d++) {
  perClass[String(d)] = { total: 0, detected: 0, failed: 0, rate: 0, failedSamples: [] };
}
for (const r of results) {
  const c = perClass[r.label];
  c.total++;
  if (r.detected) c.detected++;
  else {
    c.failed++;
    if (c.failedSamples.length < 5) c.failedSamples.push(r.relPath);
  }
}
let totalAll = 0, detectedAll = 0;
for (const d of Object.keys(perClass)) {
  const c = perClass[d];
  c.rate = c.total > 0 ? +(100 * c.detected / c.total).toFixed(1) : 0;
  totalAll += c.total;
  detectedAll += c.detected;
}

const report = {
  totalImages: totalAll,
  detectedImages: detectedAll,
  overallRatePct: totalAll > 0 ? +(100 * detectedAll / totalAll).toFixed(1) : 0,
  perClass
};
await Deno.writeTextFile(OUT_REPORT, JSON.stringify(report, null, 2));

console.log("\n=== LANDMARK EXTRACTION REPORT ===");
console.log(`Overall: ${detectedAll}/${totalAll} (${report.overallRatePct}%)`);
for (let d = 0; d <= 9; d++) {
  const c = perClass[String(d)];
  console.log(`Digit ${d}: ${c.detected}/${c.total} (${c.rate}%)`);
}
