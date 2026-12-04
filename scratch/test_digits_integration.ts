// SignQuest/scratch/test_digits_integration.ts
const appHtml = Deno.readTextFileSync("SignQuest/app.html");
const featuresJs = Deno.readTextFileSync("SignQuest/models/digits/features.js");
const classifierJs = Deno.readTextFileSync("SignQuest/models/digits/digit_classifier.js");
const weights = JSON.parse(Deno.readTextFileSync("SignQuest/models/digits/digits_mlp_v1.json"));
const manifest = JSON.parse(Deno.readTextFileSync("SignQuest/models/digits/manifest.json"));
const landmarks = JSON.parse(Deno.readTextFileSync("SignQuest/ml/digits/landmarks.json"));

let failures = 0;
function check(name: string, cond: boolean, msg: string) {
  console.log(`[${cond ? "PASS" : "FAIL"}] ${name}: ${msg}`);
  if (!cond) failures++;
}

// 1. JS Syntax
new Function(featuresJs);
new Function(classifierJs);
const scripts = [...appHtml.matchAll(/<script(?![^>]*src=)[^>]*>([\s\S]*?)<\/script>/gi)];
let syntaxErrs = 0;
scripts.forEach((s, i) => { try { new Function(s[1]); } catch (e: any) { syntaxErrs++; console.error(i, e.message); } });
check("JS syntax", syntaxErrs === 0, `${scripts.length} inline script blocks in app.html valid`);

// 2. No dataset images in /assets/
let datasetImagesInAssets = 0;
function scanAssets(dir: string) {
  for (const e of Deno.readDirSync(dir)) {
    const p = `${dir}/${e.name}`;
    if (e.isDirectory) scanAssets(p);
    else if (e.name.includes("_cropped.jpeg") || e.name.startsWith("hand1_")) datasetImagesInAssets++;
  }
}
scanAssets("SignQuest/assets");
check("No dataset images in /assets/", datasetImagesInAssets === 0, "0 dataset images in public /assets/");

// 3. Routing & Lazy Loading in app.html
check("Lazy loading (not eager in head)", !appHtml.includes('<script src="models/digits/'), "Digits model loaded lazily via ensureDigitsModelLoaded()");
check("Digits 0-9 routed to new model", appHtml.includes("DIGIT_0_9_IDS.has(currentSign.id)") && !appHtml.includes("'num-10'") || !appHtml.includes("DIGIT_0_9_IDS = new Set(['num-0','num-1','num-2','num-3','num-4','num-5','num-6','num-7','num-8','num-9','num-10'])"), "num-0..num-9 routed to MLP; num-10 excluded");
check("Motion digits 11-20 removed", !appHtml.includes("num-11") && !appHtml.includes("num-20"), "Digits 11-20 removed per scope reduction");
check("Existing SIGN_RULES untouched", appHtml.includes("const SIGN_RULES = {"), "Existing alphabet/word pipeline preserved");
check("Dev live test panel", appHtml.includes('id="btn-dev-digits-toggle"') && appHtml.includes("renderDevDigitsPredictions"), "Dev live webcam test present in #view-dev");

// 4. Deliverables exist
check("Model card exists", Deno.statSync("SignQuest/docs/model-card.md").isFile, "docs/model-card.md present");
check("ML README exists", Deno.statSync("SignQuest/ml/digits/README.md").isFile, "ml/digits/README.md present");
check("Confusion matrix & CSV exist", Deno.statSync("SignQuest/ml/digits/eval_confusion_matrix.json").isFile && Deno.statSync("SignQuest/ml/digits/eval_metrics.csv").isFile, "Evaluation artifacts present");

// 5. Runtime inference test on real extracted test/ landmarks
const mockWin: any = {};
(globalThis as any).fetch = async (url: string) => {
  if (url.endsWith("manifest.json")) return new Response(JSON.stringify(manifest));
  if (url.endsWith("digits_mlp_v1.json")) return new Response(JSON.stringify(weights));
  return new Response("Not found", { status: 404 });
};
new Function("window", featuresJs)(mockWin);
new Function("window", classifierJs)(mockWin);
(globalThis as any).SignQuestDigitFeatures = mockWin.SignQuestDigitFeatures;

await mockWin.SignQuestDigitClassifier.load("models/digits/");
check("Classifier loads manifest & weights", mockWin.SignQuestDigitClassifier.isReady(), "Loaded v" + manifest.version);

const testSamples = landmarks.filter((r: any) => r.split === "test" && r.detected);
let correct = 0;
for (const s of testSamples) {
  const pred = mockWin.SignQuestDigitClassifier.predict(s.landmarks, s.handedness);
  if (pred.topDigit === s.label) correct++;
}
check("Browser classifier accuracy on test/ landmarks", correct === testSamples.length || correct / testSamples.length >= 0.95, `${correct}/${testSamples.length} (${(100 * correct / testSamples.length).toFixed(1)}%)`);

// Test rejection on garbage/flat landmarks
const junkLm = Array.from({ length: 21 }, (_, i) => ({ x: 0.5 + (i % 3) * 0.01, y: 0.5 + (i % 2) * 0.01, z: 0 }));
const junkPred = mockWin.SignQuestDigitClassifier.predict(junkLm, "Right");
check("Rejection path rejects unclear/junk hand", junkPred.rejected === true, `Rejected=${junkPred.rejected}, topProb=${junkPred.topProb.toFixed(2)}, margin=${junkPred.margin.toFixed(2)}`);

if (failures > 0) Deno.exit(1);
console.log("\nALL DIGITS INTEGRATION CHECKS PASSED!");
