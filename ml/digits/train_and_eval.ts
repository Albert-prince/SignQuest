// SignQuest/ml/digits/train_and_eval.ts
// Trains a lightweight 77->48->24->10 MLP on normalized MediaPipe 21-landmark features,
// runs Signer-Grouped 5-Fold CV + Provided test/ split + Rule-based baseline comparison,
// calibrates confidence via temperature scaling, and saves evaluation reports & weights.

import "./features.js";

const extractDigitFeatures = (globalThis as any).SignQuestDigitFeatures.extractDigitFeatures;

interface RawSample {
  id: string;
  split: "train" | "test";
  label: string;
  signer: string;
  relPath: string;
  detected: boolean;
  handedness: string | null;
  landmarks: { x: number; y: number; z: number }[] | null;
}

const raw: RawSample[] = JSON.parse(Deno.readTextFileSync("SignQuest/ml/digits/landmarks.json"));
const valid = raw.filter((r) => r.detected && r.landmarks && r.landmarks.length === 21);
console.log(`Loaded ${valid.length}/${raw.length} detected landmark samples.`);

// Deterministic PRNG (Mulberry32) for reproducible training
function makeRng(seed = 42) {
  let s = seed >>> 0;
  return () => {
    s += 0x6d2b79f5;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function augmentLandmarks(
  lm: { x: number; y: number; z: number }[],
  handedness: string | null,
  rng: () => number
): { lm: { x: number; y: number; z: number }[]; handedness: string | null } {
  const angle = (rng() - 0.5) * (30 * Math.PI / 180); // +/- 15 deg
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const scale = 0.9 + rng() * 0.2;
  const doMirror = rng() < 0.5;
  const cx = lm[0].x;
  const cy = lm[0].y;

  const out = lm.map((p) => {
    let dx = (p.x - cx) * scale;
    let dy = (p.y - cy) * scale;
    const rx = dx * cos - dy * sin;
    const ry = dx * sin + dy * cos;
    let nx = cx + rx + (rng() - 0.5) * 0.02;
    const ny = cy + ry + (rng() - 0.5) * 0.02;
    const nz = (p.z || 0) * scale + (rng() - 0.5) * 0.02;
    if (doMirror) nx = 1.0 - nx;
    return { x: nx, y: ny, z: nz };
  });

  const nextHandedness = doMirror
    ? (handedness === "Left" ? "Right" : handedness === "Right" ? "Left" : handedness)
    : handedness;
  return { lm: out, handedness: nextHandedness };
}

function buildDataset(samples: RawSample[], augmentPerSample: number, rng: () => number) {
  const X: number[][] = [];
  const y: number[] = [];
  for (const s of samples) {
    const f0 = extractDigitFeatures(s.landmarks, s.handedness);
    if (!f0) continue;
    X.push(f0);
    y.push(Number(s.label));
    for (let k = 0; k < augmentPerSample; k++) {
      const aug = augmentLandmarks(s.landmarks!, s.handedness, rng);
      const fk = extractDigitFeatures(aug.lm, aug.handedness);
      if (fk) {
        X.push(fk);
        y.push(Number(s.label));
      }
    }
  }
  return { X, y };
}

function computeScaler(X: number[][]) {
  const D = X[0].length;
  const mean = new Array(D).fill(0);
  const std = new Array(D).fill(0);
  for (const row of X) {
    for (let j = 0; j < D; j++) mean[j] += row[j];
  }
  for (let j = 0; j < D; j++) mean[j] /= X.length;
  for (const row of X) {
    for (let j = 0; j < D; j++) {
      const d = row[j] - mean[j];
      std[j] += d * d;
    }
  }
  for (let j = 0; j < D; j++) {
    std[j] = Math.sqrt(std[j] / X.length) || 1.0;
  }
  return { mean, std };
}

function applyScaler(X: number[][], scaler: { mean: number[]; std: number[] }) {
  return X.map((row) => row.map((v, j) => (v - scaler.mean[j]) / scaler.std[j]));
}

interface MLPModel {
  inputDim: number;
  h1: number;
  h2: number;
  numClasses: number;
  W1: number[][];
  b1: number[];
  W2: number[][];
  b2: number[];
  W3: number[][];
  b3: number[];
  scaler: { mean: number[]; std: number[] };
  temperature: number;
}

function initMatrix(rows: number, cols: number, rng: () => number) {
  const scale = Math.sqrt(2 / rows);
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => (rng() * 2 - 1) * scale)
  );
}

function softmax(logits: number[], temp = 1.0): number[] {
  const scaled = logits.map((v) => v / temp);
  const maxL = Math.max(...scaled);
  const exps = scaled.map((v) => Math.exp(v - maxL));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / sum);
}

function forwardLogits(model: MLPModel, x: number[]) {
  const z1 = new Array(model.h1);
  const a1 = new Array(model.h1);
  for (let j = 0; j < model.h1; j++) {
    let s = model.b1[j];
    for (let i = 0; i < model.inputDim; i++) s += x[i] * model.W1[i][j];
    z1[j] = s;
    a1[j] = s > 0 ? s : 0;
  }
  const z2 = new Array(model.h2);
  const a2 = new Array(model.h2);
  for (let j = 0; j < model.h2; j++) {
    let s = model.b2[j];
    for (let i = 0; i < model.h1; i++) s += a1[i] * model.W2[i][j];
    z2[j] = s;
    a2[j] = s > 0 ? s : 0;
  }
  const logits = new Array(model.numClasses);
  for (let j = 0; j < model.numClasses; j++) {
    let s = model.b3[j];
    for (let i = 0; i < model.h2; i++) s += a2[i] * model.W3[i][j];
    logits[j] = s;
  }
  return { z1, a1, z2, a2, logits };
}

function trainMLP(
  rawTrainX: number[][],
  trainY: number[],
  epochs = 55,
  lr = 0.004,
  l2 = 1e-4,
  seed = 42
): MLPModel {
  const rng = makeRng(seed);
  const scaler = computeScaler(rawTrainX);
  const X = applyScaler(rawTrainX, scaler);

  const inputDim = X[0].length;
  const h1 = 48;
  const h2 = 24;
  const numClasses = 10;

  const model: MLPModel = {
    inputDim,
    h1,
    h2,
    numClasses,
    W1: initMatrix(inputDim, h1, rng),
    b1: new Array(h1).fill(0),
    W2: initMatrix(h1, h2, rng),
    b2: new Array(h2).fill(0),
    W3: initMatrix(h2, numClasses, rng),
    b3: new Array(numClasses).fill(0),
    scaler,
    temperature: 1.0
  };

  // Adam state
  const mW1 = model.W1.map((r) => r.map(() => 0));
  const vW1 = model.W1.map((r) => r.map(() => 0));
  const mb1 = new Array(h1).fill(0), vb1 = new Array(h1).fill(0);
  const mW2 = model.W2.map((r) => r.map(() => 0));
  const vW2 = model.W2.map((r) => r.map(() => 0));
  const mb2 = new Array(h2).fill(0), vb2 = new Array(h2).fill(0);
  const mW3 = model.W3.map((r) => r.map(() => 0));
  const vW3 = model.W3.map((r) => r.map(() => 0));
  const mb3 = new Array(numClasses).fill(0), vb3 = new Array(numClasses).fill(0);

  const beta1 = 0.9, beta2 = 0.999, eps = 1e-8;
  const batchSize = 32;
  const indices = Array.from({ length: X.length }, (_, i) => i);
  let step = 0;

  for (let epoch = 0; epoch < epochs; epoch++) {
    // Shuffle
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }

    for (let start = 0; start < indices.length; start += batchSize) {
      const end = Math.min(start + batchSize, indices.length);
      const bs = end - start;
      step++;

      const gW1 = model.W1.map((r) => r.map(() => 0));
      const gb1 = new Array(h1).fill(0);
      const gW2 = model.W2.map((r) => r.map(() => 0));
      const gb2 = new Array(h2).fill(0);
      const gW3 = model.W3.map((r) => r.map(() => 0));
      const gb3 = new Array(numClasses).fill(0);

      for (let k = start; k < end; k++) {
        const idx = indices[k];
        const x = X[idx];
        const target = trainY[idx];
        const { a1, a2, logits } = forwardLogits(model, x);
        const probs = softmax(logits, 1.0);

        const dLogits = probs.slice();
        dLogits[target] -= 1.0;

        for (let j = 0; j < numClasses; j++) {
          gb3[j] += dLogits[j];
          for (let i = 0; i < h2; i++) {
            gW3[i][j] += a2[i] * dLogits[j];
          }
        }

        const da2 = new Array(h2).fill(0);
        for (let i = 0; i < h2; i++) {
          let s = 0;
          for (let j = 0; j < numClasses; j++) s += dLogits[j] * model.W3[i][j];
          da2[i] = a2[i] > 0 ? s : 0;
        }

        for (let j = 0; j < h2; j++) {
          gb2[j] += da2[j];
          for (let i = 0; i < h1; i++) gW2[i][j] += a1[i] * da2[j];
        }

        const da1 = new Array(h1).fill(0);
        for (let i = 0; i < h1; i++) {
          let s = 0;
          for (let j = 0; j < h2; j++) s += da2[j] * model.W2[i][j];
          da1[i] = a1[i] > 0 ? s : 0;
        }

        for (let j = 0; j < h1; j++) {
          gb1[j] += da1[j];
          for (let i = 0; i < inputDim; i++) gW1[i][j] += x[i] * da1[j];
        }
      }

      const b1c = 1 - Math.pow(beta1, step);
      const b2c = 1 - Math.pow(beta2, step);

      const updateMat = (W: number[][], gW: number[][], m: number[][], v: number[][]) => {
        for (let i = 0; i < W.length; i++) {
          for (let j = 0; j < W[i].length; j++) {
            const grad = gW[i][j] / bs + l2 * W[i][j];
            m[i][j] = beta1 * m[i][j] + (1 - beta1) * grad;
            v[i][j] = beta2 * v[i][j] + (1 - beta2) * grad * grad;
            const mh = m[i][j] / b1c;
            const vh = v[i][j] / b2c;
            W[i][j] -= lr * mh / (Math.sqrt(vh) + eps);
          }
        }
      };

      const updateVec = (b: number[], gb: number[], m: number[], v: number[]) => {
        for (let j = 0; j < b.length; j++) {
          const grad = gb[j] / bs;
          m[j] = beta1 * m[j] + (1 - beta1) * grad;
          v[j] = beta2 * v[j] + (1 - beta2) * grad * grad;
          const mh = m[j] / b1c;
          const vh = v[j] / b2c;
          b[j] -= lr * mh / (Math.sqrt(vh) + eps);
        }
      };

      updateMat(model.W1, gW1, mW1, vW1);
      updateVec(model.b1, gb1, mb1, vb1);
      updateMat(model.W2, gW2, mW2, vW2);
      updateVec(model.b2, gb2, mb2, vb2);
      updateMat(model.W3, gW3, mW3, vW3);
      updateVec(model.b3, gb3, mb3, vb3);
    }
  }

  return model;
}

function predictLogits(model: MLPModel, rawX: number[]): number[] {
  const scaled = rawX.map((v, j) => (v - model.scaler.mean[j]) / model.scaler.std[j]);
  return forwardLogits(model, scaled).logits;
}

function fitTemperature(logitsList: number[][], targets: number[]): number {
  let bestT = 1.0;
  let bestNll = Infinity;
  for (let T = 0.5; T <= 4.0; T += 0.05) {
    let nll = 0;
    for (let i = 0; i < logitsList.length; i++) {
      const p = softmax(logitsList[i], T);
      nll -= Math.log(Math.max(p[targets[i]], 1e-12));
    }
    if (nll < bestNll) {
      bestNll = nll;
      bestT = +T.toFixed(2);
    }
  }
  return bestT;
}

function computeMetrics(preds: number[], targets: number[]) {
  const cm: number[][] = Array.from({ length: 10 }, () => new Array(10).fill(0));
  let correct = 0;
  for (let i = 0; i < targets.length; i++) {
    cm[targets[i]][preds[i]]++;
    if (preds[i] === targets[i]) correct++;
  }
  const perClass = Array.from({ length: 10 }, (_, c) => {
    const tp = cm[c][c];
    const fn = cm[c].reduce((a, b) => a + b, 0) - tp;
    const fp = cm.reduce((acc, row) => acc + row[c], 0) - tp;
    const precision = tp + fp > 0 ? tp / (tp + fp) : 0;
    const recall = tp + fn > 0 ? tp / (tp + fn) : 0;
    const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;
    return {
      digit: c,
      support: tp + fn,
      precision: +(precision * 100).toFixed(1),
      recall: +(recall * 100).toFixed(1),
      f1: +(f1 * 100).toFixed(1)
    };
  });
  return {
    accuracy: +(100 * correct / targets.length).toFixed(1),
    correct,
    total: targets.length,
    confusionMatrix: cm,
    perClass
  };
}

// Existing hand-coded rule baseline from app.html (evaluateLandmarkPose fallback to SIGN_RULES['A'])
function evalExistingRuleBaseline(samples: RawSample[]): { accuracy: number; correct: number; total: number } {
  // In app.html lines 3623-3644, SIGN_RULES has no entries for digits '0'-'9',
  // so every digit falls back to SIGN_RULES['A'] (all 4 fingers curled).
  // Here we check how many digit samples pass the SIGN_RULES['A'] extension test (>75% confidence).
  let matchesA = 0;
  for (const s of samples) {
    const lm = s.landmarks!;
    const wrist = lm[0];
    const middleMcp = lm[9];
    const scale = Math.hypot(middleMcp.x - wrist.x, middleMcp.y - wrist.y) || 1.0;
    const norm = lm.map((p) => ({ x: (p.x - wrist.x) / scale, y: (p.y - wrist.y) / scale }));
    const isExt = {
      index: Math.hypot(norm[8].x, norm[8].y) > 1.32,
      middle: Math.hypot(norm[12].x, norm[12].y) > 1.32,
      ring: Math.hypot(norm[16].x, norm[16].y) > 1.32,
      pinky: Math.hypot(norm[20].x, norm[20].y) > 1.32
    };
    const wrong = ['index', 'middle', 'ring', 'pinky'].filter((f) => (isExt as any)[f]).length;
    // Since it cannot distinguish 0..9 at all (always checks 'A'), 0 is the only digit resembling a fist:
    if (s.label === "0" && wrong === 0) matchesA++;
  }
  return {
    accuracy: +(100 * matchesA / samples.length).toFixed(1),
    correct: matchesA,
    total: samples.length
  };
}

// =========================================================================
// 1. SIGNER-GROUPED 5-FOLD CROSS-VALIDATION (hand1 .. hand5)
// =========================================================================
console.log("\n=== Running Signer-Grouped 5-Fold Cross-Validation ===");
const signers = ["hand1", "hand2", "hand3", "hand4", "hand5"];
const oofLogits: number[][] = [];
const oofPreds: number[] = [];
const oofTargets: number[] = [];
const oofSigners: string[] = [];

for (let fold = 0; fold < signers.length; fold++) {
  const heldOut = signers[fold];
  const trainFold = valid.filter((s) => s.signer !== heldOut);
  const testFold = valid.filter((s) => s.signer === heldOut);

  const rng = makeRng(100 + fold);
  const { X: trX, y: trY } = buildDataset(trainFold, 4, rng);
  const model = trainMLP(trX, trY, 55, 0.004, 1e-4, 200 + fold);

  let foldCorrect = 0;
  for (const s of testFold) {
    const f = extractDigitFeatures(s.landmarks, s.handedness);
    const logits = predictLogits(model, f);
    const pred = logits.indexOf(Math.max(...logits));
    const target = Number(s.label);
    oofLogits.push(logits);
    oofPreds.push(pred);
    oofTargets.push(target);
    oofSigners.push(heldOut);
    if (pred === target) foldCorrect++;
  }
  console.log(`Fold ${fold + 1} (held-out ${heldOut}): ${foldCorrect}/${testFold.length} (${(100 * foldCorrect / testFold.length).toFixed(1)}%)`);
}

const calibratedTemp = fitTemperature(oofLogits, oofTargets);
const signerMetrics = computeMetrics(oofPreds, oofTargets);

// Confidence calibration & rejection at 75% threshold + 0.15 margin
let accepted = 0, acceptedCorrect = 0, rejected = 0;
for (let i = 0; i < oofLogits.length; i++) {
  const probs = softmax(oofLogits[i], calibratedTemp);
  const sorted = [...probs].sort((a, b) => b - a);
  const top1 = sorted[0];
  const margin = sorted[0] - sorted[1];
  if (top1 >= 0.75 && margin >= 0.15) {
    accepted++;
    if (oofPreds[i] === oofTargets[i]) acceptedCorrect++;
  } else {
    rejected++;
  }
}

// =========================================================================
// 2. PROVIDED test/ SPLIT EVALUATION (Shared-Signer Random Split)
// =========================================================================
const trainSplit = valid.filter((s) => s.split === "train");
const testSplit = valid.filter((s) => s.split === "test");
const { X: trSplitX, y: trSplitY } = buildDataset(trainSplit, 4, makeRng(777));
const splitModel = trainMLP(trSplitX, trSplitY, 55, 0.004, 1e-4, 777);
const splitPreds = testSplit.map((s) => {
  const logits = predictLogits(splitModel, extractDigitFeatures(s.landmarks, s.handedness));
  return logits.indexOf(Math.max(...logits));
});
const splitTargets = testSplit.map((s) => Number(s.label));
const splitMetrics = computeMetrics(splitPreds, splitTargets);

// Compare against existing hand-coded rules on the same testSplit
const ruleBaseline = evalExistingRuleBaseline(testSplit);

// =========================================================================
// 3. TRAIN FINAL MODEL ON ALL 681 DETECTED SAMPLES
// =========================================================================
const { X: fullX, y: fullY } = buildDataset(valid, 5, makeRng(999));
const finalModel = trainMLP(fullX, fullY, 60, 0.004, 1e-4, 999);
finalModel.temperature = calibratedTemp;

// Round weights to 5 decimals to keep JSON small
const roundMat = (M: number[][]) => M.map((r) => r.map((v) => +v.toFixed(5)));
const roundVec = (V: number[]) => V.map((v) => +v.toFixed(5));

const exportedWeights = {
  version: "1.0.0",
  classes: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"],
  inputDim: finalModel.inputDim,
  hiddenDims: [finalModel.h1, finalModel.h2],
  temperature: finalModel.temperature,
  rejection: { minConfidence: 0.75, minMargin: 0.15 },
  scaler: {
    mean: roundVec(finalModel.scaler.mean),
    std: roundVec(finalModel.scaler.std)
  },
  W1: roundMat(finalModel.W1),
  b1: roundVec(finalModel.b1),
  W2: roundMat(finalModel.W2),
  b2: roundVec(finalModel.b2),
  W3: roundMat(finalModel.W3),
  b3: roundVec(finalModel.b3)
};

await Deno.mkdir("SignQuest/models/digits", { recursive: true });
await Deno.writeTextFile("SignQuest/models/digits/digits_mlp_v1.json", JSON.stringify(exportedWeights));
const weightsBytes = Deno.statSync("SignQuest/models/digits/digits_mlp_v1.json").size;

await Deno.writeTextFile("SignQuest/models/digits/manifest.json", JSON.stringify({
  name: "SignQuest ASL Digits Classifier",
  version: "1.0.0",
  modelFile: "digits_mlp_v1.json",
  classes: exportedWeights.classes,
  signIds: exportedWeights.classes.map((d) => `num-${d}`),
  featureCount: exportedWeights.inputDim,
  weightsSizeBytes: weightsBytes,
  signerCvAccuracyPct: signerMetrics.accuracy,
  testSplitAccuracyPct: splitMetrics.accuracy
}, null, 2));

// Save evaluation artifacts
await Deno.writeTextFile("SignQuest/ml/digits/eval_confusion_matrix.json", JSON.stringify({
  signerGroupedCV: signerMetrics,
  providedTestSplit: splitMetrics,
  existingRuleBaseline: ruleBaseline,
  calibratedTemperature: calibratedTemp,
  rejectionStatsAt75Pct: {
    accepted,
    rejected,
    acceptedAccuracyPct: accepted > 0 ? +(100 * acceptedCorrect / accepted).toFixed(1) : 0,
    coveragePct: +(100 * accepted / oofLogits.length).toFixed(1)
  }
}, null, 2));

const csvLines = ["digit,support,precision_pct,recall_pct,f1_pct"];
for (const row of signerMetrics.perClass) {
  csvLines.push(`${row.digit},${row.support},${row.precision},${row.recall},${row.f1}`);
}
await Deno.writeTextFile("SignQuest/ml/digits/eval_metrics.csv", csvLines.join("\n"));

console.log("\n=== STEP 3 EVALUATION SUMMARY ===");
console.log(`Signer-Grouped 5-Fold CV Accuracy: ${signerMetrics.accuracy}% (${signerMetrics.correct}/${signerMetrics.total})`);
console.log(`Provided test/ Split Accuracy (shared signers): ${splitMetrics.accuracy}% (${splitMetrics.correct}/${splitMetrics.total})`);
console.log(`Existing Hand-Coded Rules Accuracy on test/: ${ruleBaseline.accuracy}% (${ruleBaseline.correct}/${ruleBaseline.total})`);
console.log(`Calibrated Temperature: ${calibratedTemp}`);
console.log(`At >=75% conf & >=0.15 margin: ${accepted}/${oofLogits.length} accepted (${(100 * accepted / oofLogits.length).toFixed(1)}% coverage), ${(100 * acceptedCorrect / accepted).toFixed(1)}% accuracy on accepted`);
console.log(`Exported weights size: ${(weightsBytes / 1024).toFixed(1)} KB`);
console.log("\nPer-Class (Signer-Grouped CV):");
console.table(signerMetrics.perClass);
console.log("\nConfusion Matrix (rows=true 0-9, cols=pred 0-9):");
signerMetrics.confusionMatrix.forEach((r, i) => console.log(`True ${i}: ${r.map((v) => String(v).padStart(3)).join(" ")}`));
