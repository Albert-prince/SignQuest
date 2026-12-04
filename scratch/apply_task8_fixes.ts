// apply_task8_fixes.ts
const filePath = 'C:/duoling/SignQuest/index.html';
let html = Deno.readTextFileSync(filePath);

console.log('Original file length:', html.length);

// -------------------------------------------------------------
// 1. PIN NOTICE TEXT UPDATES
// -------------------------------------------------------------
// Change "Passcodes are cryptographically hashed and never stored in plain text."
html = html.replace(
  '<p class="text-[11px] text-slate-500 mt-1">Passcodes are cryptographically hashed and never stored in plain text.</p>',
  '<p class="text-[11px] text-slate-500 mt-1">Your PIN keeps casual access out; it is not a bank-level lock.</p>'
);

// Add honest note to passcode modal
html = html.replace(
  '<p class="text-[11px] text-slate-400 text-center mt-1">You can also type your PIN number using the keyboard</p>',
  '<p class="text-[11px] text-slate-400 text-center mt-1">You can also type your PIN number using the keyboard</p>\n      <p class="text-[10px] text-slate-400 text-center mt-0.5">Your PIN keeps casual access out; it is not a bank-level lock.</p>'
);

// -------------------------------------------------------------
// 2. STUDIO "MARK PRACTICED" BUTTON
// -------------------------------------------------------------
const oldMasterBtn = `<button onclick="confirmSignMastery()" id="btn-master-sign" class="target-hit flex-1 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition flex items-center justify-center gap-1.5">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>
                Mark Sign Mastered (+10 Stars)
              </button>`;

const newMasterBtn = `<button onclick="confirmSignMastery(false)" id="btn-master-sign" class="target-hit flex-1 py-3 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 font-bold text-xs transition flex items-center justify-center gap-1.5" title="Practice button: complete a steady camera dwell hold to earn stars">
                <svg class="w-4 h-4 text-slate-600" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>
                Mark Sign Practiced (No Stars)
              </button>`;

if (html.includes(oldMasterBtn)) {
  html = html.replace(oldMasterBtn, newMasterBtn);
  console.log('Replaced master button with honest practice button');
} else {
  console.log('WARNING: oldMasterBtn not matched directly');
}

// -------------------------------------------------------------
// 3. PBKDF2 PIN HASHING & TRANSPARENT MIGRATION
// -------------------------------------------------------------
const oldHashPinCode = `// Native Web Crypto PIN Hashing with Salt (Zero plaintext PINs stored)
    async function hashPin(pin, salt) {
      const cleanPin = String(pin).trim();
      if (!salt) {
        const arr = new Uint8Array(16);
        if (window.crypto && window.crypto.getRandomValues) {
          window.crypto.getRandomValues(arr);
        } else {
          for (let i = 0; i < 16; i++) arr[i] = Math.floor(Math.random() * 256);
        }
        salt = Array.from(arr).map(b => b.toString(16).padStart(2, '0')).join('');
      }

      if (window.crypto && window.crypto.subtle) {
        const encoder = new TextEncoder();
        const data = encoder.encode(salt + ':' + cleanPin);
        const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
        return { hash: hashHex, salt };
      } else {
        // Deterministic fallback for environments without subtle crypto
        let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
        const str = salt + ':' + cleanPin;
        for (let i = 0; i < str.length; i++) {
          const ch = str.charCodeAt(i);
          h1 = Math.imul(h1 ^ ch, 2654435761);
          h2 = Math.imul(h2 ^ ch, 1597334677);
        }
        h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
        h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
        const hashHex = (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(16, '0');
        return { hash: hashHex, salt };
      }
    }

    async function verifyPin(pin, storedHash, storedSalt) {
      if (!storedHash || !storedSalt) return false;
      const { hash } = await hashPin(pin, storedSalt);
      return hash === storedHash;
    }`;

const newHashPinCode = `// Slow-Hashed PBKDF2 PIN Storage (Web Crypto API, 100,000 rounds of SHA-256)
    async function hashPinPBKDF2(pin, saltHex) {
      const cleanPin = String(pin).trim();
      let saltBytes;
      if (!saltHex) {
        saltBytes = new Uint8Array(16);
        if (window.crypto && window.crypto.getRandomValues) {
          window.crypto.getRandomValues(saltBytes);
        } else {
          for (let i = 0; i < 16; i++) saltBytes[i] = Math.floor(Math.random() * 256);
        }
        saltHex = Array.from(saltBytes).map(b => b.toString(16).padStart(2, '0')).join('');
      } else {
        const matches = saltHex.match(/.{1,2}/g) || [];
        saltBytes = new Uint8Array(matches.map(b => parseInt(b, 16)));
      }

      if (window.crypto && window.crypto.subtle) {
        const enc = new TextEncoder();
        const keyMaterial = await window.crypto.subtle.importKey(
          'raw',
          enc.encode(cleanPin),
          { name: 'PBKDF2' },
          false,
          ['deriveBits']
        );
        const derivedBits = await window.crypto.subtle.deriveBits(
          {
            name: 'PBKDF2',
            salt: saltBytes,
            iterations: 100000,
            hash: 'SHA-256'
          },
          keyMaterial,
          256
        );
        const hashHex = Array.from(new Uint8Array(derivedBits))
          .map(b => b.toString(16).padStart(2, '0'))
          .join('');
        return { hash: 'pbkdf2:' + hashHex, salt: saltHex };
      } else {
        // Fallback for non-subtle crypto environments
        let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
        const str = saltHex + ':' + cleanPin;
        for (let round = 0; round < 10000; round++) {
          for (let i = 0; i < str.length; i++) {
            const ch = str.charCodeAt(i);
            h1 = Math.imul(h1 ^ ch, 2654435761);
            h2 = Math.imul(h2 ^ ch, 1597334677);
          }
        }
        const hashHex = (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(16, '0');
        return { hash: 'pbkdf2:' + hashHex, salt: saltHex };
      }
    }

    const hashPin = hashPinPBKDF2;

    async function verifyPin(pin, storedHash, storedSalt, profile = null) {
      if (!storedHash || !storedSalt) return false;
      const cleanPin = String(pin).trim();

      // Check PBKDF2 hash
      if (storedHash.startsWith('pbkdf2:')) {
        const { hash } = await hashPinPBKDF2(cleanPin, storedSalt);
        return hash === storedHash;
      }

      // Transparent Migration from legacy SHA-256 format
      let legacyMatches = false;
      if (window.crypto && window.crypto.subtle) {
        const encoder = new TextEncoder();
        const data = encoder.encode(storedSalt + ':' + cleanPin);
        const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
        legacyMatches = (hashHex === storedHash);
      }
      if (!legacyMatches) {
        let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
        const str = storedSalt + ':' + cleanPin;
        for (let i = 0; i < str.length; i++) {
          const ch = str.charCodeAt(i);
          h1 = Math.imul(h1 ^ ch, 2654435761);
          h2 = Math.imul(h2 ^ ch, 1597334677);
        }
        h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
        h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
        const hashHex = (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(16, '0');
        legacyMatches = (hashHex === storedHash);
      }

      if (legacyMatches) {
        // Transparently upgrade profile to PBKDF2 slow hash!
        const upgraded = await hashPinPBKDF2(cleanPin);
        if (profile) {
          profile.pinHash = upgraded.hash;
          profile.pinSalt = upgraded.salt;
          await db.saveProfile(profile);
          if (appState.profiles && appState.profiles[profile.id]) {
            appState.profiles[profile.id].pinHash = upgraded.hash;
            appState.profiles[profile.id].pinSalt = upgraded.salt;
          }
        }
        return true;
      }

      return false;
    }`;

html = html.replace(oldHashPinCode, newHashPinCode);

// -------------------------------------------------------------
// 4. PIN LOCKOUT STATE & TIMERS
// -------------------------------------------------------------
const oldAppStateCode = `let appState = {
      profiles: {},
      activeUserId: 'amina',`;

const newAppStateCode = `let appState = {
      profiles: {},
      activeUserId: null,
      pinFailedAttempts: 0,
      pinLockoutUntil: 0,`;

html = html.replace(oldAppStateCode, newAppStateCode);

// Add lockout timer functions
const lockoutHelperCode = `
    let pinLockoutInterval = null;

    function checkPinLockout() {
      if (appState.pinLockoutUntil && Date.now() < appState.pinLockoutUntil) {
        const remainingSec = Math.ceil((appState.pinLockoutUntil - Date.now()) / 1000);
        const errEl = document.getElementById('pin-error-feedback');
        if (errEl) errEl.textContent = \`Locked out: try again in \${remainingSec}s.\`;
        return true;
      }
      return false;
    }

    function startPinLockoutTimer() {
      if (pinLockoutInterval) clearInterval(pinLockoutInterval);
      pinLockoutInterval = setInterval(() => {
        const now = Date.now();
        if (now >= appState.pinLockoutUntil) {
          clearInterval(pinLockoutInterval);
          pinLockoutInterval = null;
          appState.pinLockoutUntil = 0;
          appState.pinFailedAttempts = 0;
          const errEl = document.getElementById('pin-error-feedback');
          if (errEl) errEl.textContent = '';
          announceFeedback('PIN keypad unlocked. You may enter your passcode.');
        } else {
          const remainingSec = Math.ceil((appState.pinLockoutUntil - now) / 1000);
          const errEl = document.getElementById('pin-error-feedback');
          if (errEl) errEl.textContent = \`Locked out: try again in \${remainingSec}s.\`;
        }
      }, 1000);
    }
`;

html = html.replace('function openPasscodeModal(targetProfile) {', lockoutHelperCode + '\n    function openPasscodeModal(targetProfile) {');

// In openPasscodeModal: check lockout
html = html.replace(
  'document.getElementById(\'pin-error-feedback\').textContent = \'\';',
  'document.getElementById(\'pin-error-feedback\').textContent = \'\';\n      if (checkPinLockout()) { startPinLockoutTimer(); }'
);

// In pressPinKey: integrate lockout
const oldPressPinKey = `function pressPinKey(digit) {
      if (!appState.pendingProfileSwitch || appState.pinInputBuffer.length >= 4) return;
      audioSynth.playClick();
      appState.pinInputBuffer += digit;
      updatePinIndicators();

      if (appState.pinInputBuffer.length === 4) {
        const target = appState.profiles[appState.pendingProfileSwitch];
        // Cryptographic PIN verification
        const isMatch = await verifyPin(appState.pinInputBuffer, target.pinHash, target.pinSalt);

        if (isMatch) {
          audioSynth.playSuccess();
          appState.activeUserId = target.id;
          closePasscodeModal();
          showToast('Account Switched', \`Welcome back, \${target.name}!\`);

          if (target.role === 'educator' || target.role === 'teacher') {
            navigateTo('educator');
          } else if (target.role === 'parent') {
            navigateTo('parent');
          } else {
            navigateTo('studio');
          }
          renderPersonaDropdown();
          refreshAllHeaders();
        } else {
          audioSynth.playRetry();
          const dotsBox = document.getElementById('pin-dots-container');
          dotsBox.classList.add('animate-shake');
          document.getElementById('pin-error-feedback').textContent = 'Incorrect passcode. Try again.';
          setTimeout(() => {
            dotsBox.classList.remove('animate-shake');
            appState.pinInputBuffer = '';
            updatePinIndicators();
          }, 450);
        }
      }
    }`;

const newPressPinKey = `async function pressPinKey(digit) {
      if (checkPinLockout()) {
        audioSynth.playRetry();
        return;
      }
      if (!appState.pendingProfileSwitch || appState.pinInputBuffer.length >= 4) return;
      audioSynth.playClick();
      appState.pinInputBuffer += digit;
      updatePinIndicators();

      if (appState.pinInputBuffer.length === 4) {
        const target = appState.profiles[appState.pendingProfileSwitch];
        const isMatch = await verifyPin(appState.pinInputBuffer, target.pinHash, target.pinSalt, target);

        if (isMatch) {
          appState.pinFailedAttempts = 0;
          appState.pinLockoutUntil = 0;
          if (pinLockoutInterval) { clearInterval(pinLockoutInterval); pinLockoutInterval = null; }
          audioSynth.playSuccess();
          appState.activeUserId = target.id;
          localStorage.setItem('signquest_signed_in_user', target.id);
          closePasscodeModal();
          showToast('Account Switched', \`Welcome back, \${target.name}!\`);

          if (target.role === 'educator' || target.role === 'teacher') {
            navigateTo('educator');
          } else if (target.role === 'parent') {
            navigateTo('parent');
          } else {
            navigateTo('studio');
          }
          renderPersonaDropdown();
          refreshAllHeaders();
        } else {
          audioSynth.playRetry();
          appState.pinFailedAttempts = (appState.pinFailedAttempts || 0) + 1;
          const dotsBox = document.getElementById('pin-dots-container');
          dotsBox.classList.add('animate-shake');

          if (appState.pinFailedAttempts >= 5) {
            appState.pinLockoutUntil = Date.now() + 30000;
            const errEl = document.getElementById('pin-error-feedback');
            if (errEl) errEl.textContent = 'Too many attempts. Locked out for 30s.';
            announceFeedback('Too many wrong attempts. Keypad locked for 30 seconds.');
            startPinLockoutTimer();
          } else {
            const left = 5 - appState.pinFailedAttempts;
            document.getElementById('pin-error-feedback').textContent = \`Incorrect passcode (\${left} \${left === 1 ? 'attempt' : 'attempts'} left).\`;
            announceFeedback(\`Incorrect passcode. \${left} attempts remaining before lockout.\`);
          }

          setTimeout(() => {
            dotsBox.classList.remove('animate-shake');
            appState.pinInputBuffer = '';
            updatePinIndicators();
          }, 450);
        }
      }
    }`;

html = html.replace(oldPressPinKey, newPressPinKey);

// In handlePinPhysicalKeyboard: check lockout
html = html.replace(
  'function handlePinPhysicalKeyboard(e) {\n      const modal = document.getElementById(\'modal-passcode\');\n      if (!modal || modal.classList.contains(\'hidden\')) return;',
  'function handlePinPhysicalKeyboard(e) {\n      const modal = document.getElementById(\'modal-passcode\');\n      if (!modal || modal.classList.contains(\'hidden\')) return;\n      if (checkPinLockout()) return;'
);

// -------------------------------------------------------------
// 5. STAR AWARDING ONLY FROM REAL CAMERA HOLD
// -------------------------------------------------------------
// In recordSignAttempt: honor awardStars flag
const oldRecordSignAttempt = `if (options.mastered) {
        existing.mastered = true;
        if (!profile.mastered) profile.mastered = [];
        if (!profile.mastered.includes(signId)) {
          profile.mastered.push(signId);
          profile.stars = (profile.stars || 0) + 10;
        }
        profile.mistakes = (profile.mistakes || []).filter(id => id !== signId);
      }`;

const newRecordSignAttempt = `if (options.mastered && options.awardStars) {
        existing.mastered = true;
        if (!profile.mastered) profile.mastered = [];
        if (!profile.mastered.includes(signId)) {
          profile.mastered.push(signId);
          profile.stars = (profile.stars || 0) + 10;
        }
        profile.mistakes = (profile.mistakes || []).filter(id => id !== signId);
      } else if (options.practiced || options.mastered) {
        existing.practiced = true;
        if (!profile.practiced) profile.practiced = [];
        if (!profile.practiced.includes(signId)) {
          profile.practiced.push(signId);
        }
        // No stars awarded for practice-only
      }`;

html = html.replace(oldRecordSignAttempt, newRecordSignAttempt);

// Update confirmSignMastery
const oldConfirmSignMastery = `async function confirmSignMastery(fromDwell = false) {
      const user = getActiveProfile();
      const sign = SIGN_CATALOG[appState.currentSignIndex];
      const conf = Math.max(88, Math.round(smoothedConfidence) || 92);

      // Save to IndexedDB persistence
      await recordSignAttempt(user.id, sign.id, {
        confidence: conf,
        mastered: true
      });

      // Reload fresh profile from state/DB
      const freshUser = getActiveProfile();

      audioSynth.playSuccess();
      renderStudioSign(appState.currentSignIndex);
      refreshAllHeaders();

      // Screen reader announcement
      announceFeedback(\`Congratulations! You mastered \${sign.word} with \${conf} percent confidence. You earned 10 stars and your streak is updated.\`);

      // Open Pedagogical Results Summary Modal with live stats
      openSignResultsModal({
        sign,
        confidence: conf,
        user: freshUser
      });
    }`;

const newConfirmSignMastery = `async function confirmSignMastery(fromDwell = false) {
      const user = getActiveProfile();
      const sign = SIGN_CATALOG[appState.currentSignIndex];
      const conf = Math.max(88, Math.round(smoothedConfidence) || 92);

      // Stars are ONLY awarded if learner actually completed the camera dwell hold
      const isRealCameraHold = (fromDwell === true) && !appState.isNoCameraMode;

      if (isRealCameraHold) {
        await recordSignAttempt(user.id, sign.id, {
          confidence: conf,
          mastered: true,
          awardStars: true
        });
        audioSynth.playSuccess();
        announceFeedback(\`Congratulations! You mastered \${sign.word} with \${conf} percent confidence. You earned 10 stars and your streak is updated.\`);
      } else {
        // Mark practiced only, NO stars awarded
        await recordSignAttempt(user.id, sign.id, {
          confidence: conf,
          practiced: true,
          mastered: false,
          awardStars: false
        });
        audioSynth.playClick();
        if (appState.isNoCameraMode) {
          showToast('Practice Mode Active', 'Practiced! Turn on your camera and complete a live camera hold to earn stars.');
          announceFeedback(\`You practiced \${sign.word}. Turn on your camera and complete a live camera hold to earn stars.\`);
        } else {
          showToast('Sign Practiced', 'Practiced! Hold your hand steady until the green ring fills to earn 10 stars.');
          announceFeedback(\`You marked \${sign.word} as practiced without stars. Complete a camera dwell hold to earn 10 stars.\`);
        }
      }

      const freshUser = getActiveProfile();
      renderStudioSign(appState.currentSignIndex);
      refreshAllHeaders();

      openSignResultsModal({
        sign,
        confidence: conf,
        user: freshUser,
        isHoldSuccess: isRealCameraHold
      });
    }`;

html = html.replace(oldConfirmSignMastery, newConfirmSignMastery);

// Update openSignResultsModal to reflect practice vs camera hold success
const oldOpenSignResultsModal = `function openSignResultsModal({ sign, confidence, user }) {
      const modal = document.getElementById('modal-sign-results');
      if (!modal) return;

      document.getElementById('res-modal-title').textContent = \`\${sign.word} Mastered!\`;
      document.getElementById('res-modal-subtitle').textContent = \`Outstanding precision! Your \${(sign.handshape || '').toLowerCase()} was recognized cleanly.\`;
      document.getElementById('res-modal-metric-conf').textContent = \`High match accuracy: \${confidence}% confidence\`;
      document.getElementById('res-modal-metric-form').textContent = \`Correct finger form: \${sign.note}\`;

      // Next sign clue within learner catalog
      const curLearnerIdx = LEARNER_SIGN_CATALOG.findIndex(s => s.id === sign.id);
      const nextLearnerIdx = curLearnerIdx >= 0 ? (curLearnerIdx + 1) % LEARNER_SIGN_CATALOG.length : 0;
      const nextSign = LEARNER_SIGN_CATALOG[nextLearnerIdx];
      document.getElementById('res-modal-next-tip').textContent = \`Next up: \${nextSign.word} (\${nextSign.handshape})\`;

      // Update counters with real live numbers
      const learnerMasteredCount = (user.mastered || []).filter(id => !id.startsWith('ctrl-')).length;
      document.getElementById('res-modal-stars-total').textContent = \`Stars: \${user.stars || 0}\`;
      document.getElementById('res-modal-streak-total').textContent = \`Streak: \${user.streak || 1}d\`;
      document.getElementById('res-modal-mastered-total').textContent = \`Mastered: \${learnerMasteredCount}/86\`;

      modal.classList.remove('hidden');
    }`;

const newOpenSignResultsModal = `function openSignResultsModal({ sign, confidence, user, isHoldSuccess = true }) {
      const modal = document.getElementById('modal-sign-results');
      if (!modal) return;

      const badgeEl = modal.querySelector('span.inline-block');
      if (badgeEl) {
        if (isHoldSuccess) {
          badgeEl.textContent = '+10 Stars Earned';
          badgeEl.className = 'inline-block text-[10px] font-mono font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200';
        } else {
          badgeEl.textContent = '0 Stars (Practice Only)';
          badgeEl.className = 'inline-block text-[10px] font-mono font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200';
        }
      }

      if (isHoldSuccess) {
        document.getElementById('res-modal-title').textContent = \`\${sign.word} Mastered!\`;
        document.getElementById('res-modal-subtitle').textContent = \`Outstanding precision! Your \${(sign.handshape || '').toLowerCase()} was recognized cleanly.\`;
      } else {
        document.getElementById('res-modal-title').textContent = \`\${sign.word} Practiced\`;
        document.getElementById('res-modal-subtitle').textContent = appState.isNoCameraMode
          ? 'In practice mode (no camera), signs are marked as practiced without stars. Turn on your camera and hold steady to earn stars!'
          : 'Sign marked as practiced! Complete a steady camera dwell hold with green confidence to earn 10 stars.';
      }

      document.getElementById('res-modal-metric-conf').textContent = isHoldSuccess
        ? \`Camera hold confirmed: \${confidence}% confidence\`
        : \`Practice mode: Camera dwell hold required for stars\`;
      document.getElementById('res-modal-metric-form').textContent = \`Target form: \${sign.note}\`;

      // Next sign clue within learner catalog
      const curLearnerIdx = LEARNER_SIGN_CATALOG.findIndex(s => s.id === sign.id);
      const nextLearnerIdx = curLearnerIdx >= 0 ? (curLearnerIdx + 1) % LEARNER_SIGN_CATALOG.length : 0;
      const nextSign = LEARNER_SIGN_CATALOG[nextLearnerIdx];
      document.getElementById('res-modal-next-tip').textContent = \`Next up: \${nextSign.word} (\${nextSign.handshape})\`;

      // Update counters with real live numbers
      const learnerMasteredCount = (user.mastered || []).filter(id => !id.startsWith('ctrl-')).length;
      document.getElementById('res-modal-stars-total').textContent = \`Stars: \${user.stars || 0}\`;
      document.getElementById('res-modal-streak-total').textContent = \`Streak: \${user.streak || 1}d\`;
      document.getElementById('res-modal-mastered-total').textContent = \`Mastered: \${learnerMasteredCount}/86\`;

      modal.classList.remove('hidden');
    }`;

html = html.replace(oldOpenSignResultsModal, newOpenSignResultsModal);

// In renderStudioSign: update button text
const oldRenderStudioMasterBtn = `const user = getActiveProfile();
      const isMastered = user.mastered.includes(sign.id);
      const masterBtn = document.getElementById('btn-master-sign');
      if (isMastered) {
        masterBtn.textContent = 'Mastered (Completed)';
        masterBtn.className = 'target-hit flex-1 py-3 px-4 rounded-xl bg-slate-200 text-slate-700 font-bold text-xs transition';
      } else {
        masterBtn.textContent = 'Mark Sign Mastered (+10 Stars)';
        masterBtn.className = 'target-hit flex-1 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition';
      }`;

const newRenderStudioMasterBtn = `const user = getActiveProfile();
      const isMastered = (user.mastered || []).includes(sign.id);
      const isPracticed = (user.practiced || []).includes(sign.id);
      const masterBtn = document.getElementById('btn-master-sign');
      if (masterBtn) {
        if (isMastered) {
          masterBtn.textContent = 'Mastered (10 Stars Earned)';
          masterBtn.className = 'target-hit flex-1 py-3 px-4 rounded-xl bg-slate-200 text-slate-700 font-bold text-xs transition flex items-center justify-center gap-1.5';
        } else if (isPracticed) {
          masterBtn.textContent = 'Practiced (Camera Hold Needed for Stars)';
          masterBtn.className = 'target-hit flex-1 py-3 px-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 font-bold text-xs transition flex items-center justify-center gap-1.5';
        } else {
          masterBtn.textContent = 'Mark Sign Practiced (No Stars)';
          masterBtn.className = 'target-hit flex-1 py-3 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 font-bold text-xs transition flex items-center justify-center gap-1.5';
        }
      }`;

html = html.replace(oldRenderStudioMasterBtn, newRenderStudioMasterBtn);

// In simulateLandmarkDetection: pass false if no-camera mode
html = html.replace(
  'setTimeout(() => {\n        confirmSignMastery(true);\n      }, 500);',
  'setTimeout(() => {\n        confirmSignMastery(!appState.isNoCameraMode);\n      }, 500);'
);

// -------------------------------------------------------------
// 6. EDUCATOR DASHBOARD & FAMILY OVERVIEW LIVE DATA & PROMPT
// -------------------------------------------------------------
const oldRenderEducatorView = `function renderEducatorView() {
      const learners = Object.values(appState.profiles).filter(p => p.role === 'learner' || p.role === 'student');
      const sel = document.getElementById('teacher-learner-select');

      if (learners.length === 0) {
        sel.innerHTML = '<option value="">No Learners Registered</option>';
        document.getElementById('educator-stat-mastery').textContent = '0%';
        document.getElementById('educator-stat-count').textContent = '0 of 86 signs mastered';
        document.getElementById('educator-stat-stars').textContent = '0';
        document.getElementById('educator-stat-streak').textContent = '0 Days';
        document.getElementById('educator-stat-mistakes').textContent = '0';
        document.getElementById('educator-signs-grid').innerHTML = \`
          <div class="col-span-full p-8 text-center bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
            <h4 class="font-bold text-slate-800 text-sm">No Student Profiles Yet</h4>
            <p class="text-xs text-slate-500 max-w-sm mx-auto">Create a learner profile using the menu in the top right to start tracking curriculum progress.</p>
            <button onclick="openProfileModal(null)" class="target-hit px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition">
              + Create Student Profile
            </button>
          </div>
        \`;
        return;
      }

      // Populate selector with real stored learners
      const prevVal = sel.value;
      sel.innerHTML = learners.map(s => \`<option value="\${s.id}">\${s.name} (\${s.ageTag || 'Learner'})\` + (s.isSeedDemo ? ' [Demo]' : '') + \`</option>\`).join('');
      if (prevVal && learners.some(l => l.id === prevVal)) {
        sel.value = prevVal;
      }

      const student = appState.profiles[sel.value] || learners[0];
      const query = (document.getElementById('educator-search-input').value || '').toLowerCase();

      const studentMastered = student.mastered || [];
      const studentMistakes = student.mistakes || [];
      const studentLearnerMastered = studentMastered.filter(id => !id.startsWith('ctrl-'));
      const pct = Math.round((studentLearnerMastered.length / LEARNER_SIGN_CATALOG.length) * 100);

      document.getElementById('educator-stat-mastery').textContent = \`\${pct}%\`;
      document.getElementById('educator-stat-count').textContent = \`\${studentLearnerMastered.length} of 86 signs mastered\`;
      document.getElementById('educator-stat-stars').textContent = student.stars || 0;
      document.getElementById('educator-stat-streak').textContent = \`\${student.streak || 1} Days\`;
      document.getElementById('educator-stat-mistakes').textContent = studentMistakes.length;

      const filterList = [{ id: 'all', label: \`All (\${SIGN_CATALOG.length})\` }, ...UNITS.map(u => ({ id: String(u.id), label: u.code }))];
      document.getElementById('educator-unit-filters').innerHTML = filterList.map(f => \`
        <button onclick="appState.teacherUnitFilter='\${f.id}'; renderEducatorView()" class="px-2.5 py-1 rounded-lg text-xs font-bold transition \${appState.teacherUnitFilter === f.id ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}">
          \${f.label}
        </button>
      \`).join('');

      const signs = SIGN_CATALOG.filter(s => {
        const uMatch = appState.teacherUnitFilter === 'all' || String(s.unit) === appState.teacherUnitFilter;
        const qMatch = !query || s.word.toLowerCase().includes(query) || s.handshape.toLowerCase().includes(query);
        return uMatch && qMatch;
      });

      document.getElementById('educator-signs-grid').innerHTML = signs.map(s => {
        const isDone = studentMastered.includes(s.id);
        const signStats = (student.signProgress && student.signProgress[s.id]) || {};
        const attempts = signStats.attempts || 0;
        const bestConf = signStats.bestConfidence ? \`\${signStats.bestConfidence}%\` : '--';

        return \`
          <div class="p-3.5 rounded-xl border flex items-center justify-between gap-3 \${isDone ? 'bg-emerald-50/50 border-emerald-200' : 'bg-slate-50 border-slate-200'}">
            <div class="flex items-center gap-2.5">
              <div class="w-10 h-10 rounded-lg bg-white border border-slate-200 overflow-hidden shrink-0">
                <img src="\${getSignImageSource(s)}" onerror="this.src='\${s.mirrorUrl}';" alt="\${s.word}" class="w-full h-full object-cover" />
              </div>
              <div>
                <div class="text-xs font-bold text-slate-900">\${s.word}</div>
                <div class="flex items-center gap-2 text-[10px] text-slate-500 font-mono mt-0.5">
                  <span class="\${isDone ? 'text-emerald-700 font-bold' : 'text-slate-500'}">\${isDone ? 'Mastered' : 'In Progress'}</span>
                  <span>•</span>
                  <span>\${attempts} tries</span>
                  <span>•</span>
                  <span>Best: \${bestConf}</span>
                </div>
              </div>
            </div>
            <button onclick="jumpToStudioSign('\${s.id}')" class="px-2.5 py-1 rounded bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 transition">Inspect</button>
          </div>
        \`;
      }).join('');
    }`;

const newRenderEducatorView = `function renderEducatorView() {
      const learners = Object.values(appState.profiles).filter(p => p.role === 'learner' || p.role === 'student');
      const sel = document.getElementById('teacher-learner-select');

      if (learners.length === 0) {
        sel.innerHTML = '<option value="">No Learners Registered</option>';
        document.getElementById('educator-stat-mastery').textContent = '—';
        document.getElementById('educator-stat-count').textContent = '0 of 86 signs mastered';
        document.getElementById('educator-stat-stars').textContent = '0';
        document.getElementById('educator-stat-streak').textContent = '0 Days';
        document.getElementById('educator-stat-mistakes').textContent = '0';
        document.getElementById('educator-signs-grid').innerHTML = \`
          <div class="col-span-full p-8 text-center bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
            <h4 class="font-bold text-slate-800 text-sm">No Student Profiles Yet</h4>
            <p class="text-xs text-slate-500 max-w-sm mx-auto">Create a learner profile using the menu in the top right to start tracking curriculum progress.</p>
            <button onclick="openProfileModal(null)" class="target-hit px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition">
              + Create Student Profile
            </button>
          </div>
        \`;
        return;
      }

      // Populate selector with prompt
      const prevVal = sel.value;
      sel.innerHTML = '<option value="">-- Select a Learner --</option>' +
        learners.map(s => \`<option value="\${s.id}">\${s.name} (\${s.ageTag || 'Learner'})\` + (s.isSeedDemo ? ' [Demo]' : '') + \`</option>\`).join('');
      
      if (prevVal && learners.some(l => l.id === prevVal)) {
        sel.value = prevVal;
      }

      // If no learner is selected: prompt clearly instead of zeros
      if (!sel.value) {
        document.getElementById('educator-stat-mastery').textContent = '—';
        document.getElementById('educator-stat-count').textContent = 'Select a learner';
        document.getElementById('educator-stat-stars').textContent = '—';
        document.getElementById('educator-stat-streak').textContent = '—';
        document.getElementById('educator-stat-mistakes').textContent = '—';
        document.getElementById('educator-signs-grid').innerHTML = \`
          <div class="col-span-full p-8 text-center bg-white border border-slate-200 rounded-2xl shadow-sm space-y-3">
            <div class="w-12 h-12 rounded-2xl bg-brand-50 border border-brand-200 text-brand-700 flex items-center justify-center mx-auto">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"/></svg>
            </div>
            <h4 class="font-extrabold text-slate-900 text-base">Select a Learner</h4>
            <p class="text-xs text-slate-500 max-w-sm mx-auto">
              Please choose a student from the dropdown menu above to inspect their live sign mastery, practice attempts, and stars.
            </p>
          </div>
        \`;
        return;
      }

      // Read live stored data for selected learner
      const student = appState.profiles[sel.value];
      if (!student) return;

      const query = (document.getElementById('educator-search-input').value || '').toLowerCase();
      const studentMastered = student.mastered || [];
      const studentMistakes = student.mistakes || [];
      const studentLearnerMastered = studentMastered.filter(id => !id.startsWith('ctrl-'));
      const pct = Math.round((studentLearnerMastered.length / LEARNER_SIGN_CATALOG.length) * 100);

      document.getElementById('educator-stat-mastery').textContent = \`\${pct}%\`;
      document.getElementById('educator-stat-count').textContent = \`\${studentLearnerMastered.length} of 86 signs mastered\`;
      document.getElementById('educator-stat-stars').textContent = student.stars || 0;
      document.getElementById('educator-stat-streak').textContent = \`\${student.streak || 1} Days\`;
      document.getElementById('educator-stat-mistakes').textContent = studentMistakes.length;

      const filterList = [{ id: 'all', label: \`All (\${SIGN_CATALOG.length})\` }, ...UNITS.map(u => ({ id: String(u.id), label: u.code }))];
      document.getElementById('educator-unit-filters').innerHTML = filterList.map(f => \`
        <button onclick="appState.teacherUnitFilter='\${f.id}'; renderEducatorView()" class="px-2.5 py-1 rounded-lg text-xs font-bold transition \${appState.teacherUnitFilter === f.id ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}">
          \${f.label}
        </button>
      \`).join('');

      const signs = SIGN_CATALOG.filter(s => {
        const uMatch = appState.teacherUnitFilter === 'all' || String(s.unit) === appState.teacherUnitFilter;
        const qMatch = !query || s.word.toLowerCase().includes(query) || s.handshape.toLowerCase().includes(query);
        return uMatch && qMatch;
      });

      document.getElementById('educator-signs-grid').innerHTML = signs.map(s => {
        const isDone = studentMastered.includes(s.id);
        const signStats = (student.signProgress && student.signProgress[s.id]) || {};
        const attempts = signStats.attempts || 0;
        const bestConf = signStats.bestConfidence ? \`\${signStats.bestConfidence}%\` : '--';

        return \`
          <div class="p-3.5 rounded-xl border flex items-center justify-between gap-3 \${isDone ? 'bg-emerald-50/50 border-emerald-200' : 'bg-slate-50 border-slate-200'}">
            <div class="flex items-center gap-2.5">
              <div class="w-10 h-10 rounded-lg bg-white border border-slate-200 overflow-hidden shrink-0">
                <img src="\${getSignImageSource(s)}" onerror="this.src='\${s.mirrorUrl}';" alt="\${s.word}" class="w-full h-full object-cover" />
              </div>
              <div>
                <div class="text-xs font-bold text-slate-900">\${s.word}</div>
                <div class="flex items-center gap-2 text-[10px] text-slate-500 font-mono mt-0.5">
                  <span class="\${isDone ? 'text-emerald-700 font-bold' : 'text-slate-500'}">\${isDone ? 'Mastered' : 'In Progress'}</span>
                  <span>•</span>
                  <span>\${attempts} tries</span>
                  <span>•</span>
                  <span>Best: \${bestConf}</span>
                </div>
              </div>
            </div>
            <button onclick="jumpToStudioSign('\${s.id}')" class="px-2.5 py-1 rounded bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 transition">Inspect</button>
          </div>
        \`;
      }).join('');
    }`;

html = html.replace(oldRenderEducatorView, newRenderEducatorView);

// -------------------------------------------------------------
// 7. BRAND-NEW VISITOR: NO "WELCOME BACK" WITHOUT REAL SIGN-IN
// -------------------------------------------------------------
const oldRenderLandingView = `function renderLandingView() {
      const returningBox = document.getElementById('landing-returning-user');
      if (!returningBox) return;

      const user = getActiveProfile();
      if (user && user.id && user.id !== 'guest') {
        const isAdult = (user.role === 'educator' || user.role === 'parent' || user.role === 'teacher');
        const masteredCount = (user.mastered || []).filter(id => !id.startsWith('ctrl-')).length;

        returningBox.classList.remove('hidden');
        document.getElementById('returning-avatar').textContent = (user.name || 'L')[0];
        document.getElementById('returning-avatar').className = \`w-10 h-10 rounded-xl \${user.avatarColor || 'bg-brand-600'} text-white font-mono font-bold text-sm flex items-center justify-center shrink-0\`;
        document.getElementById('returning-greeting').textContent = \`Welcome back, \${user.name}!\`;

        if (isAdult) {
          const roleLabel = (user.role === 'parent' ? 'Family Account' : 'Educator Account');
          document.getElementById('returning-stats').textContent = \`\${roleLabel} • \${user.stars || 0} stars • \${user.streak || 1}-day streak\`;
          document.getElementById('btn-returning-continue').textContent = \`Open \${user.role === 'parent' ? 'Parent Portal' : 'Educator Syllabus'} →\`;
        } else {
          document.getElementById('returning-stats').textContent = \`\${masteredCount} of 86 signs mastered • \${user.stars || 0} stars • \${user.streak || 1}-day streak\`;
          document.getElementById('btn-returning-continue').textContent = \`Continue Learning as \${user.name} →\`;
        }

        document.getElementById('btn-returning-continue').onclick = () => {
          if (user.role === 'educator' || user.role === 'teacher') navigateTo('educator');
          else if (user.role === 'parent') navigateTo('parent');
          else navigateTo('studio');
        };
      } else {
        returningBox.classList.add('hidden');
      }
    }`;

const newRenderLandingView = `function renderLandingView() {
      const returningBox = document.getElementById('landing-returning-user');
      if (!returningBox) return;

      // Brand-new visitors with no real sign-in on this device must NOT see "Welcome back, [demo name]"
      const signedInUserId = localStorage.getItem('signquest_signed_in_user');
      if (!signedInUserId || !appState.profiles[signedInUserId]) {
        returningBox.classList.add('hidden');
        return;
      }

      const user = appState.profiles[signedInUserId];
      const isAdult = (user.role === 'educator' || user.role === 'parent' || user.role === 'teacher');
      const masteredCount = (user.mastered || []).filter(id => !id.startsWith('ctrl-')).length;

      returningBox.classList.remove('hidden');
      document.getElementById('returning-avatar').textContent = (user.name || 'L')[0];
      document.getElementById('returning-avatar').className = \`w-10 h-10 rounded-xl \${user.avatarColor || 'bg-brand-600'} text-white font-mono font-bold text-sm flex items-center justify-center shrink-0\`;
      document.getElementById('returning-greeting').textContent = \`Welcome back, \${user.name}!\`;

      if (isAdult) {
        const roleLabel = (user.role === 'parent' ? 'Family Account' : 'Educator Account');
        document.getElementById('returning-stats').textContent = \`\${roleLabel} • \${user.stars || 0} stars • \${user.streak || 1}-day streak\`;
        document.getElementById('btn-returning-continue').textContent = \`Open \${user.role === 'parent' ? 'Parent Portal' : 'Educator Syllabus'} →\`;
      } else {
        document.getElementById('returning-stats').textContent = \`\${masteredCount} of 86 signs mastered • \${user.stars || 0} stars • \${user.streak || 1}-day streak\`;
        document.getElementById('btn-returning-continue').textContent = \`Continue Learning as \${user.name} →\`;
      }

      document.getElementById('btn-returning-continue').onclick = () => {
        appState.activeUserId = user.id;
        if (user.role === 'educator' || user.role === 'teacher') navigateTo('educator');
        else if (user.role === 'parent') navigateTo('parent');
        else navigateTo('studio');
      };
    }`;

html = html.replace(oldRenderLandingView, newRenderLandingView);

// In initDatabaseAndProfiles: restore active user from localStorage if signed in, otherwise stay guest/null
const oldInitDbActive = `appState.profiles = seedMap;
        appState.activeUserId = 'amina';
      } else {
        const map = {};
        existing.forEach(p => { map[p.id] = p; });
        appState.profiles = map;
        if (!appState.profiles[appState.activeUserId]) {
          appState.activeUserId = Object.keys(map)[0];
        }
      }`;

const newInitDbActive = `appState.profiles = seedMap;
        const savedSignedIn = localStorage.getItem('signquest_signed_in_user');
        appState.activeUserId = (savedSignedIn && seedMap[savedSignedIn]) ? savedSignedIn : null;
      } else {
        const map = {};
        existing.forEach(p => { map[p.id] = p; });
        appState.profiles = map;
        const savedSignedIn = localStorage.getItem('signquest_signed_in_user');
        appState.activeUserId = (savedSignedIn && map[savedSignedIn]) ? savedSignedIn : null;
      }`;

html = html.replace(oldInitDbActive, newInitDbActive);

// In handleStartLearning(): if not signed in, open profile modal / picker
const oldHandleStartLearning = `function handleStartLearning() {
      const user = getActiveProfile();
      if (user.id === 'guest') {
        openProfileModal(null);
      } else {
        navigateTo('studio');
      }
    }`;

const newHandleStartLearning = `function handleStartLearning() {
      const signedInUserId = localStorage.getItem('signquest_signed_in_user');
      if (!signedInUserId || !appState.profiles[signedInUserId]) {
        // Brand new visitor: prompt for profile select / PIN
        openAdultLoginModal();
      } else {
        appState.activeUserId = signedInUserId;
        navigateTo('studio');
      }
    }`;

html = html.replace(oldHandleStartLearning, newHandleStartLearning);

// Clear signquest_signed_in_user on reset
html = html.replace(
  'await db.clearProfiles();',
  'localStorage.removeItem(\'signquest_signed_in_user\');\n      await db.clearProfiles();'
);
html = html.replace(
  'showToast(\'Demo Restored\', \'Default demo profiles re-initialized.\');',
  'localStorage.removeItem(\'signquest_signed_in_user\');\n      showToast(\'Demo Restored\', \'Default demo profiles re-initialized.\');'
);

Deno.writeTextFileSync(filePath, html);
console.log('Task 8 fixes applied successfully. New file length:', html.length);
