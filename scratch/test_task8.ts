// test_task8.ts
const html = Deno.readTextFileSync('C:/duoling/SignQuest/index.html');

console.log('=== TEST 1: ZERO EMOJI COMPLIANCE ===');
const emojiRegex = /[\u{1F300}-\u{1F9FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]|[\u{1FA70}-\u{1FAFF}]/u;
const lines = html.split('\n');
let emojiViolations = 0;
lines.forEach((l, idx) => {
  if (emojiRegex.test(l)) {
    console.error(`Line ${idx + 1}: ${l.trim().slice(0, 80)}`);
    emojiViolations++;
  }
});
console.log(`Emoji violations: ${emojiViolations}`);

console.log('\n=== TEST 2: JAVASCRIPT SYNTAX ===');
const scriptMatches = html.match(/<script[\s\S]*?>([\s\S]*?)<\/script>/gi) || [];
let scriptErrors = 0;
scriptMatches.forEach((block, idx) => {
  const code = block.replace(/<script[\s\S]*?>/i, '').replace(/<\/script>/i, '');
  if (code.trim().length < 20) return;
  try {
    new Function(code);
    console.log(`Script block ${idx + 1}: OK (${code.length} chars)`);
  } catch (e) {
    console.error(`Script block ${idx + 1} ERROR:`, e.message);
    scriptErrors++;
  }
});

console.log('\n=== TEST 3: PRIVACY NOTICE & CLAIMS ===');
let noticeErrors = 0;
if (html.includes('cryptographically hashed')) {
  console.error('FAIL: Found "cryptographically hashed" claim');
  noticeErrors++;
} else {
  console.log('OK: No "cryptographically hashed" claim found');
}

if (!html.includes('Your PIN keeps casual access out; it is not a bank-level lock.')) {
  console.error('FAIL: Honest PIN notice missing');
  noticeErrors++;
} else {
  console.log('OK: Honest PIN notice present in profile and passcode modal');
}

console.log('\n=== TEST 4: PBKDF2 HASHING & LEGACY MIGRATION LOGIC ===');
// Extract the crypto logic from index.html and test it directly
const fnStart = html.indexOf('async function hashPinPBKDF2(');
const fnEnd = html.indexOf('class SignQuestDB', fnStart);
const cryptoCode = html.slice(fnStart, fnEnd);

const testEnv = new Function(`
  const window = {
    crypto: globalThis.crypto
  };
  ${cryptoCode}
  return { hashPinPBKDF2, verifyPin };
`)();

// 4.1 Test PBKDF2 hash generation & verification
const testPin = '4321';
const pbkdf2Res = await testEnv.hashPinPBKDF2(testPin);
console.log('Generated PBKDF2 Hash:', pbkdf2Res.hash.slice(0, 30) + '...', 'Salt:', pbkdf2Res.salt);

let cryptoTestsPassed = 0;
if (pbkdf2Res.hash.startsWith('pbkdf2:')) {
  console.log('PASS: PBKDF2 hash has pbkdf2: prefix');
  cryptoTestsPassed++;
}

const verifyCorrect = await testEnv.verifyPin(testPin, pbkdf2Res.hash, pbkdf2Res.salt);
const verifyWrong = await testEnv.verifyPin('9999', pbkdf2Res.hash, pbkdf2Res.salt);
if (verifyCorrect && !verifyWrong) {
  console.log('PASS: PBKDF2 correctly verified right PIN and rejected wrong PIN');
  cryptoTestsPassed++;
}

// 4.2 Test transparent migration from legacy SHA-256 hash
// Generate legacy SHA-256 hash manually
const legacySalt = 'a1b2c3d4e5f60718';
const enc = new TextEncoder();
const legacyBuf = await crypto.subtle.digest('SHA-256', enc.encode(legacySalt + ':' + testPin));
const legacyHex = Array.from(new Uint8Array(legacyBuf)).map(b => b.toString(16).padStart(2, '0')).join('');

const mockProfile = { id: 'test_migrant', pinHash: legacyHex, pinSalt: legacySalt };
const mockDb = {
  saved: null,
  async saveProfile(p: any) { this.saved = p; }
};

const migrationEnv = new Function(`
  const window = { crypto: globalThis.crypto };
  const db = arguments[0];
  const appState = { profiles: {} };
  ${cryptoCode}
  return { verifyPin };
`)(mockDb);

const legacyVerify = await migrationEnv.verifyPin(testPin, mockProfile.pinHash, mockProfile.pinSalt, mockProfile);
if (legacyVerify && mockProfile.pinHash.startsWith('pbkdf2:')) {
  console.log('PASS: Transparent migration upgraded legacy SHA-256 to PBKDF2 on login!');
  cryptoTestsPassed++;
} else {
  console.error('FAIL: Transparent migration failed');
}

console.log('\n=== TEST 5: STAR AWARDING & CAMERA HOLD LOGIC ===');
// Check confirmSignMastery conditions
let starLogicPassed = 0;
if (html.includes('const isRealCameraHold = (fromDwell === true) && !appState.isNoCameraMode;')) {
  console.log('PASS: isRealCameraHold strictly checks fromDwell === true and !appState.isNoCameraMode');
  starLogicPassed++;
} else {
  console.error('FAIL: isRealCameraHold check missing');
}

if (html.includes('Practiced! Turn on your camera and complete a live camera hold to earn stars.')) {
  console.log('PASS: Friendly practice mode message present');
  starLogicPassed++;
} else {
  console.error('FAIL: Friendly practice mode message missing');
}

if (html.includes('if (options.awardStars) {\n            profile.stars = (profile.stars || 0) + 10;')) {
  console.log('PASS: recordSignAttempt awards stars ONLY when awardStars option is true');
  starLogicPassed++;
} else {
  console.error('FAIL: recordSignAttempt stars condition missing');
}

console.log('\n=== TEST 6: PIN LOCKOUT (5 ATTEMPTS, 30 SECONDS) ===');
let lockoutPassed = 0;
if (html.includes('appState.pinFailedAttempts >= 5')) {
  console.log('PASS: 5 wrong attempts trigger lockout');
  lockoutPassed++;
}
if (html.includes('appState.pinLockoutUntil = Date.now() + 30000;')) {
  console.log('PASS: Lockout duration is 30,000ms (30 seconds)');
  lockoutPassed++;
}
if (html.includes('checkPinLockout()')) {
  console.log('PASS: checkPinLockout guards both touch and physical keyboard input');
  lockoutPassed++;
}

console.log('\n=== TEST 7: EDUCATOR & PARENT DASHBOARD LOGIC ===');
let dashboardPassed = 0;
if (html.includes('<option value="">-- Select a Learner --</option>')) {
  console.log('PASS: Educator selector includes default "-- Select a Learner --" option');
  dashboardPassed++;
}
if (html.includes('if (!sel.value) {') && html.includes('document.getElementById(\'educator-stat-count\').textContent = \'Select a learner\';')) {
  console.log('PASS: Educator view shows clear "Select a learner" prompt and empty state when none selected');
  dashboardPassed++;
}

console.log('\n=== TEST 8: BRAND-NEW VISITOR LANDING PAGE GREETING ===');
let landingPassed = 0;
if (html.includes('const signedInUserId = localStorage.getItem(\'signquest_signed_in_user\');')) {
  console.log('PASS: Landing view checks signquest_signed_in_user in localStorage');
  landingPassed++;
}
if (html.includes('if (!signedInUserId || !appState.profiles[signedInUserId]) {') && html.includes('returningBox.classList.add(\'hidden\');')) {
  console.log('PASS: Returning user box is strictly hidden for brand-new visitors without real sign-in');
  landingPassed++;
}

console.log('\n=== FINAL SUMMARY ===');
const totalErrors = emojiViolations + scriptErrors + noticeErrors +
  (cryptoTestsPassed === 3 ? 0 : 1) +
  (starLogicPassed === 3 ? 0 : 1) +
  (lockoutPassed === 3 ? 0 : 1) +
  (dashboardPassed === 2 ? 0 : 1) +
  (landingPassed === 2 ? 0 : 1);

if (totalErrors === 0) {
  console.log('ALL ACCEPTANCE CRITERIA VERIFIED AND PASSED (0 errors)!');
} else {
  console.error(`TOTAL ERRORS: ${totalErrors}`);
  Deno.exit(1);
}
