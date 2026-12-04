// Comprehensive Automated Test Suite for Task 9: Reference Replacement & Quality Audit

let testsPassed = 0;
let testsFailed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`PASS: ${message}`);
    testsPassed++;
  } else {
    console.error(`FAIL: ${message}`);
    testsFailed++;
  }
}

console.log('=== TEST 1: ASSET ARCHIVING & SEPARATION ===');
const refEntries = [];
for await (const e of Deno.readDir('SignQuest/assets/reference')) {
  if (e.isFile && e.name.endsWith('.svg')) refEntries.push(e.name);
}
assert(refEntries.length === 26, `Expected exactly 26 SVG files in assets/reference/ (A-Z), found: ${refEntries.length}`);
const allAreLetters = refEntries.every(f => /^alpha-[A-Z]\.svg$/.test(f));
assert(allAreLetters, 'All 26 SVGs in assets/reference/ are alpha-[A-Z].svg');

let archiveCount = 0;
for await (const e of Deno.readDir('SignQuest/assets/reference_archive')) {
  if (e.isFile && e.name.endsWith('.svg')) archiveCount++;
}
assert(archiveCount >= 89, `Archived SVGs exist in assets/reference_archive/ (${archiveCount} files)`);

console.log('\n=== TEST 2: MANIFEST & STATUS AUDIT ===');
const manifest = JSON.parse(await Deno.readTextFile('SignQuest/assets/reference/manifest.json'));
const manifestKeys = Object.keys(manifest);
assert(manifestKeys.length === 89, `Manifest contains 89 signs (found ${manifestKeys.length})`);

let verifiedCount = 0;
let missingCount = 0;
for (const [id, item] of Object.entries(manifest)) {
  if (item.status === 'verified') {
    verifiedCount++;
    assert(id.startsWith('alpha-'), `Verified sign must be a letter: ${id}`);
    assert(item.imagePath.startsWith('assets/reference/'), `Verified imagePath valid: ${item.imagePath}`);
    assert(item.source.includes('Wikimedia Commons'), `Verified sign has Wikimedia attribution: ${id}`);
    assert(item.license.includes('Public Domain'), `Verified sign has Public Domain license: ${id}`);
  } else if (item.status === 'missing') {
    missingCount++;
    assert(item.imagePath === '', `Missing sign has empty imagePath: ${id}`);
  }
}
assert(verifiedCount === 26, `Exactly 26 signs verified (found: ${verifiedCount})`);
assert(missingCount === 63, `Exactly 63 signs missing (found: ${missingCount})`);

console.log('\n=== TEST 3: JAVASCRIPT SYNTAX & PARSING ===');
const indexHtml = await Deno.readTextFile('SignQuest/index.html');
const scriptMatches = [...indexHtml.matchAll(/<script(?:\s+[^>]*)?>([\s\S]*?)<\/script>/gi)];
for (let i = 0; i < scriptMatches.length; i++) {
  const code = scriptMatches[i][1];
  if (code.trim().length === 0) continue;
  try {
    new Function(code);
    console.log(`Script block ${i + 1}: Valid syntax (${code.length} chars)`);
  } catch (err) {
    console.error(`Script block ${i + 1} Syntax Error:`, err);
    testsFailed++;
  }
}

const galleryHtml = await Deno.readTextFile('SignQuest/reference_gallery.html');
const galleryScript = galleryHtml.match(/<script>([\s\S]*?)<\/script>/);
assert(!!galleryScript, 'Found script block in reference_gallery.html');
try {
  new Function(galleryScript[1]);
  console.log('reference_gallery.html script: Valid syntax');
  testsPassed++;
} catch (err) {
  console.error('reference_gallery.html Syntax Error:', err);
  testsFailed++;
}

console.log('\n=== TEST 4: UI PLACEHOLDER & GETSIGNIMAGESOURCE ===');
assert(indexHtml.includes('id="studio-reference-placeholder"'), 'Studio placeholder element present');
assert(indexHtml.includes('Picture coming soon'), 'Picture coming soon badge present in placeholder');
assert(indexHtml.includes('studio-placeholder-sign-name'), 'Placeholder sign name present');
assert(indexHtml.includes('studio-placeholder-desc'), 'Placeholder description present');

// Test getSignImageSource behavior in JS context
const mockDomScript = `
const document = {
  getElementById: () => ({ classList: { add: ()=>{}, remove: ()=>{} }, style: {}, innerHTML: '', textContent: '' }),
  querySelectorAll: () => [],
  addEventListener: () => {}
};
const window = {
  location: { hash: '' },
  addEventListener: () => {}
};
const localStorage = {
  getItem: () => null,
  setItem: () => {}
};
${scriptMatches[4][1]}

const testA = getSignImageSource({ id: 'alpha-A' });
const testNum = getSignImageSource({ id: 'num-5' });
const testWlasl = getSignImageSource({ id: 'wlasl-4-0' });
if (testA !== 'assets/reference/alpha-A.svg') throw new Error('Failed to get verified alpha-A image: ' + testA);
if (testNum !== null) throw new Error('Expected null for missing num-5, got: ' + testNum);
if (testWlasl !== null) throw new Error('Expected null for missing wlasl-4-0, got: ' + testWlasl);
`;
try {
  new Function(mockDomScript)();
  assert(true, 'getSignImageSource returns image for verified A-Z and null for missing signs');
} catch (err) {
  assert(false, `getSignImageSource test failed: ${err.message}`);
}

console.log('\n=== TEST 5: REVIEW GALLERY BEHAVIOR & LOOKALIKES ===');
assert(galleryHtml.includes('stat-unreviewed-count'), 'Unreviewed counter element present in gallery');
assert(galleryHtml.includes('status: \'unreviewed\''), 'Default decision is unreviewed');
assert(galleryHtml.includes('window.confirm'), 'approveAll requires window.confirm confirmation');
assert(galleryHtml.includes('LOOKALIKE_MAP'), 'Lookalike map defined in gallery');
assert(galleryHtml.includes('A/S/T/N/M') && galleryHtml.includes('U/V/R') && galleryHtml.includes('K/P') && galleryHtml.includes('G/H') && galleryHtml.includes('6/W') && galleryHtml.includes('9/F'), 'All 6 lookalike groups highlighted');
assert(galleryHtml.includes('updateDecisionNote'), 'Inline note field handler present on gallery cards');
assert(galleryHtml.includes('exportReviewJson'), 'Export decisions JSON handler present');

console.log('\n=== TEST 6: MISSING ASSETS AUDIT REPORTS ===');
const missingMd = await Deno.readTextFile('SignQuest/missing_assets_report.md');
const missingJson = JSON.parse(await Deno.readTextFile('SignQuest/missing_assets_report.json'));
assert(missingJson.totalCurriculumSigns === 89, 'missing_assets_report.json total = 89');
assert(missingJson.verifiedSignsCount === 26, 'missing_assets_report.json verified = 26');
assert(missingJson.missingSignsCount === 63, 'missing_assets_report.json missing = 63');
assert(missingMd.includes('63'), 'missing_assets_report.md documents 63 missing references');
assert(missingMd.includes('26'), 'missing_assets_report.md documents 26 verified references');

console.log('\n=== TEST 7: INGESTION SCRIPT FOR INCOMING ASSETS ===');
const incomingScript = await Deno.readTextFile('SignQuest/scratch/ingest_incoming.ts');
assert(incomingScript.includes('reference_incoming'), 'Ingestion script checks assets/reference_incoming/');
assert(incomingScript.includes('needs_review'), 'Ingested assets registered as needs_review');

console.log('\n=== TEST 8: HUMAN CHECK RECOMMENDATION & CREDITS ===');
const readmeText = await Deno.readTextFile('SignQuest/README.md');
assert(readmeText.includes('fluent ASL signers or Deaf educators must review'), 'README recommends human check by Deaf educators / fluent signers');
assert(indexHtml.includes('Gallaudet American Manual Alphabet'), 'Credits modal credits Gallaudet American Manual Alphabet');
assert(indexHtml.includes('David Rakowski'), 'Credits modal credits font designer David Rakowski');
assert(indexHtml.includes('Marnanel'), 'Credits modal credits Wikimedia contributor Marnanel');

console.log('\n=== TEST 9: ZERO EMOJI COMPLIANCE ===');
const emojiRegex = /[\u{1F300}-\u{1F6FF}\u{1F900}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u;
const indexEmojis = indexHtml.match(emojiRegex);
const galleryEmojis = galleryHtml.match(emojiRegex);
assert(!indexEmojis, `index.html emoji count: ${indexEmojis ? indexEmojis.length : 0}`);
assert(!galleryEmojis, `reference_gallery.html emoji count: ${galleryEmojis ? galleryEmojis.length : 0}`);

console.log(`\n========================================`);
console.log(`FINAL RESULT: ${testsPassed} PASSED, ${testsFailed} FAILED`);
console.log(`========================================`);

if (testsFailed > 0) Deno.exit(1);
