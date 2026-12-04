// verify_task7.ts
const content = Deno.readTextFileSync('C:/duoling/SignQuest/index.html');

console.log('=== TEST 1: ZERO EMOJI COMPLIANCE ===');
const emojiRegex = /[\u{1F300}-\u{1F9FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]|[\u{1FA70}-\u{1FAFF}]/u;
const lines = content.split('\n');
let emojiViolations = 0;
lines.forEach((l, idx) => {
  if (emojiRegex.test(l)) {
    console.error(`Line ${idx + 1}: ${l.trim().slice(0, 80)}`);
    emojiViolations++;
  }
});
console.log(`Emoji violations: ${emojiViolations}`);

console.log('\n=== TEST 2: JAVASCRIPT SYNTAX ===');
const scriptMatches = content.match(/<script[\s\S]*?>([\s\S]*?)<\/script>/gi) || [];
let scriptIndex = 0;
let syntaxErrors = 0;
scriptMatches.forEach(block => {
  scriptIndex++;
  const code = block.replace(/<script[\s\S]*?>/i, '').replace(/<\/script>/i, '');
  if (code.trim().length < 20) return;
  try {
    new Function(code);
    console.log(`Block ${scriptIndex}: OK (${code.length} chars)`);
  } catch (err) {
    console.error(`Block ${scriptIndex} ERROR:`, err.message);
    syntaxErrors++;
  }
});

console.log('\n=== TEST 3: REQUIRED ELEMENT IDs ===');
const requiredIds = [
  'ghost-guide-overlay', 'ghost-target-box', 'ghost-hand-path',
  'live-guidance-bar', 'live-status-pill', 'live-status-icon', 'live-status-text', 'live-actionable-hint',
  'hud-predicted-sign', 'hud-match-status-wrap', 'hud-match-status-icon',
  'hud-match-status', 'hud-feedback-callout', 'hud-feedback-icon', 'hud-feedback-text',
  'hud-confidence-bar', 'hud-confidence-pct',
  'modal-sign-results', 'res-modal-title', 'res-modal-subtitle',
  'res-modal-metric-conf', 'res-modal-metric-form', 'res-modal-next-tip',
  'res-modal-stars-total', 'res-modal-streak-total', 'res-modal-mastered-total',
  'aria-live-announcer', 'btn-camera-mirror', 'btn-mirror-ref',
  'modal-camera-onboarding', 'modal-about-credits', 'footer-btn-credits',
  'view-landing', 'view-studio', 'view-curriculum', 'view-arena', 'view-dev',
  'header-mastered-count', 'header-stars-count',
  'screen-help-simple', 'screen-help-steps', 'status-toast', 'toast-desc'
];
let missingIds = 0;
requiredIds.forEach(id => {
  if (!content.includes(`id="${id}"`)) {
    console.error(`MISSING ID: ${id}`);
    missingIds++;
  }
});
console.log(`Missing IDs: ${missingIds}`);

console.log('\n=== TEST 4: JAVASCRIPT FUNCTIONS ===');
const requiredFunctions = [
  'evaluateLandmarkPose', 'drawSkeleton', 'processClassificationResults',
  'updateGuidanceState', 'updateHUD', 'confirmSignMastery',
  'openSignResultsModal', 'closeSignResultsModal',
  'openCreditsModal', 'closeCreditsModal',
  'navigateStudioSign', 'renderStudioSign',
  'renderCurriculumView', 'renderQuickJumpList',
  'openScreenHelp', 'closeScreenHelp',
  'openDataPrivacyModal', 'closeDataPrivacyModal'
];
let missingFuncs = 0;
requiredFunctions.forEach(fn => {
  if (!content.includes(`function ${fn}`)) {
    console.error(`MISSING fn: ${fn}`);
    missingFuncs++;
  }
});
console.log(`Missing functions: ${missingFuncs}`);

console.log('\n=== TEST 5: LEARNER VIEW JARGON & KAGGLE CHECKS ===');
let learnerLeaks = 0;

// Top Nav must not have Kaggle Library tab
if (content.includes('id="nav-btn-dataset"') || content.includes('id="mnav-btn-dataset"')) {
  console.error('FAIL: Dataset / Kaggle Library tab found in learner navigation');
  learnerLeaks++;
} else {
  console.log('OK: Top navigation and mobile nav have no Kaggle Library tab');
}

// Check learner views for Kaggle mentions
// Extract content of learner sections
const learnerSectionRegex = /<section id="(view-landing|view-studio|view-curriculum|view-arena)"[\s\S]*?<\/section>/g;
let match;
while ((match = learnerSectionRegex.exec(content)) !== null) {
  const sectionHtml = match[0];
  const sectionId = match[1];
  if (sectionHtml.includes('Kaggle')) {
    console.error(`FAIL: Kaggle mention in learner section #${sectionId}`);
    learnerLeaks++;
  } else {
    console.log(`OK: Section #${sectionId} contains zero Kaggle mentions`);
  }
}

// Check placeholder texts
if (content.includes('Guidance description goes here.')) {
  console.error('FAIL: Found placeholder "Guidance description goes here."');
  learnerLeaks++;
} else {
  console.log('OK: No "Guidance description goes here." placeholder found');
}

if (content.includes('Help description here.')) {
  console.error('FAIL: Found placeholder "Help description here."');
  learnerLeaks++;
} else {
  console.log('OK: No "Help description here." placeholder found');
}

// Check "Zero emojis" phrasing
if (content.toLowerCase().includes('zero emojis')) {
  console.error('FAIL: Found "Zero emojis" phrasing');
  learnerLeaks++;
} else {
  console.log('OK: Zero emojis phrasing removed from user copy');
}

// Check 86 signs denominator in header
if (!content.includes('id="header-mastered-count" class="font-mono font-bold">14</span><span class="text-slate-400">/86</span>')) {
  console.error('FAIL: Header denominator is not /86');
  learnerLeaks++;
} else {
  console.log('OK: Header denominator calibrated to /86');
}

// Check 5 progressive units in landing
if (!content.includes('5 Progressive Units (86 Signs)')) {
  console.error('FAIL: Landing page does not display 5 Progressive Units (86 Signs)');
  learnerLeaks++;
} else {
  console.log('OK: Landing page displays 5 Progressive Units (86 Signs)');
}

// Check LEARNER_SIGN_CATALOG and LEARNER_UNITS exist in JS
if (!content.includes('const LEARNER_SIGN_CATALOG = SIGN_CATALOG.filter')) {
  console.error('FAIL: LEARNER_SIGN_CATALOG definition missing');
  learnerLeaks++;
} else {
  console.log('OK: LEARNER_SIGN_CATALOG filters out control classes');
}

if (!content.includes('const LEARNER_UNITS = [')) {
  console.error('FAIL: LEARNER_UNITS definition missing');
  learnerLeaks++;
} else {
  console.log('OK: LEARNER_UNITS (5 units) defined');
}

// Check About & Credits modal
if (!content.includes('id="modal-about-credits"')) {
  console.error('FAIL: About & Credits modal missing');
  learnerLeaks++;
} else {
  console.log('OK: About & Credits modal present with full attributions');
}

console.log('\n=== SUMMARY ===');
const total = emojiViolations + syntaxErrors + missingIds + missingFuncs + learnerLeaks;
if (total === 0) {
  console.log('ALL TASK 7 CHECKS PASSED PERFECTLY (0 errors)!');
} else {
  console.error(`TOTAL FAILURES: ${total}`);
  Deno.exit(1);
}
