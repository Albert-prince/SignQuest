// Verification test for single-source-of-truth curriculum counts,
// adult-only DOM gating of #view-dev, and removal of hard-coded stats.

const appHtml = await Deno.readTextFile("C:/duoling/SignQuest/app.html");

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error("ASSERTION FAILED: " + msg);
}

// 1. Verify all inline <script> blocks in app.html parse cleanly
const scriptMatches = [...appHtml.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)];
assert(scriptMatches.length >= 2, `Expected >=2 inline scripts, got ${scriptMatches.length}`);
for (let i = 0; i < scriptMatches.length; i++) {
  try {
    new Function(scriptMatches[i][1]);
  } catch (err) {
    throw new Error(`Inline script #${i + 1} syntax error: ${(err as Error).message}`);
  }
}

// 2. Verify no stale curriculum strings or hard-coded modal strings
const stalePatterns = [
  /\b86\b/,
  /\b89\b/,
  /5\s+units/i,
  /6\s+units/i,
  /Unit\s*03/i,
  /Unit\s*0[4-6]/i,
  /Fingerspelling\s+Controls/i,
  /0[–-]20/,
  /92%/,
  /0\.8\s+seconds/,
  /streak\s*\|\|\s*1/,
];
for (const pat of stalePatterns) {
  // Ignore SVG path numbers or PRNG constants or demo seed brianProgress (>=86)
  const lines = appHtml.split(/\r?\n/);
  for (let idx = 0; idx < lines.length; idx++) {
    const line = lines[idx];
    if (line.includes("<svg") || line.includes("<path") || line.includes("imul(") || line.includes("brianProgress") || line.includes("strokeDashoffset")) {
      continue;
    }
    if (pat.test(line)) {
      throw new Error(`Found stale pattern ${pat} on line ${idx + 1}: ${line.trim()}`);
    }
  }
}

// 3. Verify #view-dev is NOT statically in the HTML DOM (only #dev-workspace-mount)
const htmlBodyBeforeCoreScript = appHtml.split("CORE JAVASCRIPT:")[0];
assert(!htmlBodyBeforeCoreScript.includes('id="view-dev"'), "#view-dev must not exist in static HTML DOM");
assert(htmlBodyBeforeCoreScript.includes('id="dev-workspace-mount"'), "#dev-workspace-mount must exist in static HTML");

// 4. Evaluate curriculum registry in isolation and verify single-source-of-truth counts
const coreScript = [...scriptMatches].sort((a, b) => b[1].length - a[1].length)[0][1];
const regMatch = coreScript.match(/const KAGGLE_GITHUB_MIRROR[\s\S]*?const VALID_LEARNER_SIGN_IDS = new Set\(LEARNER_SIGN_CATALOG\.map\(s => s\.id\)\);/);
assert(!!regMatch, "Could not extract curriculum registry block");

const regFn = new Function(`${regMatch![0]}; return { UNITS, SIGN_CATALOG, RECOGNITION_CONTROLS, LEARNER_SIGN_CATALOG, LEARNER_UNITS, VALID_LEARNER_SIGN_IDS };`);
const reg = regFn();

assert(reg.UNITS.length === 2, `Expected 2 UNITS, got ${reg.UNITS.length}`);
assert(reg.LEARNER_UNITS.length === 2, `Expected 2 LEARNER_UNITS, got ${reg.LEARNER_UNITS.length}`);
assert(reg.LEARNER_SIGN_CATALOG.length === 36, `Expected 36 LEARNER_SIGN_CATALOG, got ${reg.LEARNER_SIGN_CATALOG.length}`);
assert(reg.RECOGNITION_CONTROLS.length === 3, `Expected 3 RECOGNITION_CONTROLS, got ${reg.RECOGNITION_CONTROLS.length}`);
assert(reg.SIGN_CATALOG.length === 39, `Expected 39 SIGN_CATALOG, got ${reg.SIGN_CATALOG.length}`);
assert(reg.VALID_LEARNER_SIGN_IDS.size === 36, `Expected 36 VALID_LEARNER_SIGN_IDS, got ${reg.VALID_LEARNER_SIGN_IDS.size}`);
for (const ctrl of reg.RECOGNITION_CONTROLS) {
  assert(ctrl.unit === null && ctrl.isControl === true, `Control ${ctrl.id} must have unit:null and isControl:true`);
}

// 5. Verify modal HTML placeholders have no hard-coded 92%, 0.8s, Stars: 0, Streak: 1d, Mastered: 0/37
assert(appHtml.includes('id="res-modal-metric-hold">—</span>'), "Modal hold line must have id=res-modal-metric-hold and neutral placeholder");
assert(appHtml.includes('id="res-modal-stars-total">Stars: —</span>'), "Modal stars total must start as neutral placeholder");
assert(appHtml.includes('id="res-modal-streak-total">Streak: —</span>'), "Modal streak total must start as neutral placeholder");
assert(appHtml.includes('id="res-modal-mastered-total">Mastered: —</span>'), "Modal mastered total must start as neutral placeholder");

console.log("PASS: test_consistency_and_gating.ts (all checks passed)");
