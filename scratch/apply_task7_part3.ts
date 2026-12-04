// apply_task7_part3.ts
const filePath = 'C:/duoling/SignQuest/index.html';
let html = Deno.readTextFileSync(filePath);

console.log('Original file length:', html.length);

// -------------------------------------------------------------
// 1. ADD LEARNER_SIGN_CATALOG & LEARNER_UNITS
// -------------------------------------------------------------
const learnerRegistryCode = `
    // 86-Sign Learner Curriculum Registry (Hiding control classes ctrl-space, ctrl-del, ctrl-nothing)
    const LEARNER_SIGN_CATALOG = SIGN_CATALOG.filter(s => !s.id.startsWith('ctrl-'));

    const LEARNER_UNITS = [
      { id: 1, originalUnitId: 1, code: 'UNIT 01', title: 'ASL Alphabet (A–Z)', count: 26, description: 'Letters A through Z with step-by-step handshape guides.' },
      { id: 2, originalUnitId: 2, code: 'UNIT 02', title: 'Digits & Numbers (0–20)', count: 21, description: 'Numbers 0–20 including twist and flick motions.' },
      { id: 3, originalUnitId: 4, code: 'UNIT 03', title: 'Greetings & Polite Signs', count: 12, description: 'HELLO, THANK YOU, PLEASE, SORRY, YES, NO, and everyday greetings.' },
      { id: 4, originalUnitId: 5, code: 'UNIT 04', title: 'Family & Identity', count: 12, description: 'MOTHER, FATHER, SISTER, BROTHER, FRIEND, and family roles.' },
      { id: 5, originalUnitId: 6, code: 'UNIT 05', title: 'Daily Actions & Objects', count: 15, description: 'BOOK, DRINK, EAT, WATER, SCHOOL, HAPPY, and common daily verbs.' }
    ];
`;

html = html.replace('    function getSignImageSource(sign) {', learnerRegistryCode + '\n    function getSignImageSource(sign) {');

// -------------------------------------------------------------
// 2. MODAL CREDITS FUNCTIONS & ESCAPE HANDLER
// -------------------------------------------------------------
const creditsFunctions = `
    function openCreditsModal() {
      const dropdown = document.getElementById('persona-dropdown-menu');
      if (dropdown) dropdown.classList.add('hidden');
      const privacyModal = document.getElementById('modal-data-privacy');
      if (privacyModal) privacyModal.classList.add('hidden');
      const modal = document.getElementById('modal-about-credits');
      if (modal) modal.classList.remove('hidden');
    }

    function closeCreditsModal() {
      const modal = document.getElementById('modal-about-credits');
      if (modal) modal.classList.add('hidden');
    }
`;

html = html.replace('    // Children\'s Privacy, Data Export & Wipe Controller', creditsFunctions + '\n    // Children\'s Privacy, Data Export & Wipe Controller');

// Wire closeCreditsModal into escape listener
html = html.replace(
  'if (e.key === \'Escape\') closePasscodeModal();',
  'if (e.key === \'Escape\') { closePasscodeModal(); closeCreditsModal(); }'
);
html = html.replace(
  'if (e.key === \'Escape\') {\n          hideTip();\n          closeA11ySettings();\n          skipTour();\n        }',
  'if (e.key === \'Escape\') {\n          hideTip();\n          closeA11ySettings();\n          skipTour();\n          closeCreditsModal();\n        }'
);

// -------------------------------------------------------------
// 3. UPDATE RENDERSTUDIOSIGN & NAVIGATESTUDIOSIGN
// -------------------------------------------------------------
// Unit badge in renderStudioSign
html = html.replace(
  'const unit = UNITS.find(u => u.id === sign.unit) || UNITS[0];\n\n      document.getElementById(\'studio-unit-badge\').textContent = `${unit.code} • ${unit.title}`;',
  'const learnerUnit = LEARNER_UNITS.find(u => u.originalUnitId === sign.unit) || LEARNER_UNITS[0];\n\n      document.getElementById(\'studio-unit-badge\').textContent = `${learnerUnit.code} • ${learnerUnit.title.replace(/\\s*\\(.*\\)/, \'\')}`;'
);

// navigateStudioSign - step among LEARNER_SIGN_CATALOG
const newNavigateStudioSign = `function navigateStudioSign(delta) {
      audioSynth.playClick();
      const currentSign = SIGN_CATALOG[appState.currentSignIndex];
      let curLearnerIdx = LEARNER_SIGN_CATALOG.findIndex(s => s.id === currentSign.id);
      if (curLearnerIdx === -1) curLearnerIdx = 0;
      let nextLearnerIdx = (curLearnerIdx + delta + LEARNER_SIGN_CATALOG.length) % LEARNER_SIGN_CATALOG.length;
      const targetSign = LEARNER_SIGN_CATALOG[nextLearnerIdx];
      const targetCatalogIdx = SIGN_CATALOG.findIndex(s => s.id === targetSign.id);
      renderStudioSign(targetCatalogIdx >= 0 ? targetCatalogIdx : 0);
    }`;

html = html.replace(/function navigateStudioSign\(delta\) \{[\s\S]*?renderStudioSign\(appState\.currentSignIndex \+ delta\);\s*\}/, newNavigateStudioSign);

// confirmSignMastery - await record and reload fresh active user
const oldConfirmSign = `async function confirmSignMastery(fromDwell = false) {
      const user = getActiveProfile();
      const sign = SIGN_CATALOG[appState.currentSignIndex];
      const conf = Math.max(88, Math.round(smoothedConfidence) || 92);

      // Save to IndexedDB persistence
      await recordSignAttempt(user.id, sign.id, {
        confidence: conf,
        mastered: true
      });

      audioSynth.playSuccess();
      renderStudioSign(appState.currentSignIndex);
      refreshAllHeaders();

      // Screen reader announcement
      announceFeedback(\`Congratulations! You mastered \${sign.word} with \${conf} percent confidence. You earned 10 stars and your streak is updated.\`);

      // Open Pedagogical Results Summary Modal
      openSignResultsModal({
        sign,
        confidence: conf,
        user
      });
    }`;

const newConfirmSign = `async function confirmSignMastery(fromDwell = false) {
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

html = html.replace(oldConfirmSign, newConfirmSign);

// openSignResultsModal - live values and next learner sign
const oldOpenSignResults = `function openSignResultsModal({ sign, confidence, user }) {
      const modal = document.getElementById('modal-sign-results');
      if (!modal) return;

      document.getElementById('res-modal-title').textContent = \`\${sign.word} Mastered!\`;
      document.getElementById('res-modal-subtitle').textContent = \`Outstanding precision! Your \${sign.handshape.toLowerCase()} was recognized cleanly.\`;
      document.getElementById('res-modal-metric-conf').textContent = \`High match accuracy: \${confidence}% confidence\`;
      document.getElementById('res-modal-metric-form').textContent = \`Correct finger form: \${sign.note}\`;

      // Next sign clue
      const nextIndex = (appState.currentSignIndex + 1) % SIGN_CATALOG.length;
      const nextSign = SIGN_CATALOG[nextIndex];
      document.getElementById('res-modal-next-tip').textContent = \`Next up: \${nextSign.word} (\${nextSign.handshape})\`;

      // Update counters
      document.getElementById('res-modal-stars-total').textContent = \`Stars: \${user.stars || 0}\`;
      document.getElementById('res-modal-streak-total').textContent = \`Streak: \${user.streak || 1}d\`;
      document.getElementById('res-modal-mastered-total').textContent = \`Mastered: \${user.mastered ? user.mastered.length : 1}\`;

      modal.classList.remove('hidden');
    }`;

const newOpenSignResults = `function openSignResultsModal({ sign, confidence, user }) {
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

html = html.replace(oldOpenSignResults, newOpenSignResults);

// -------------------------------------------------------------
// 4. UPDATE RENDERCURRICULUMVIEW & RENDERQUICKJUMPLIST
// -------------------------------------------------------------
const oldCurriculumView = `function renderCurriculumView() {
      const user = getActiveProfile();
      const total = SIGN_CATALOG.length;
      const done = user.mastered.length;
      const pct = Math.round((done / total) * 100);
      document.getElementById('curriculum-overall-pct').textContent = \`\${pct}% (\${done}/\${total})\`;

      // Alphabet Quick Strip
      const alphabetSigns = SIGN_CATALOG.filter(s => s.unit === 1);
      document.getElementById('alphabet-quick-strip').innerHTML = alphabetSigns.map((s, idx) => {
        const isDone = user.mastered.includes(s.id);
        return \`
          <button onclick="jumpToStudioSign('\${s.id}')" class="target-hit px-3 py-1.5 rounded-lg text-xs font-bold font-mono transition border \${isDone ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'}">
            \${s.shortLabel}
          </button>
        \`;
      }).join('');

      // Render 6 Units Cards
      document.getElementById('curriculum-units-container').innerHTML = UNITS.map(unit => {
        const unitSigns = SIGN_CATALOG.filter(s => s.unit === unit.id);
        const unitDone = unitSigns.filter(s => user.mastered.includes(s.id)).length;
        const unitPct = Math.round((unitDone / unitSigns.length) * 100);

        const nodesHtml = unitSigns.map(s => {
          const isDone = user.mastered.includes(s.id);
          return \`
            <button onclick="jumpToStudioSign('\${s.id}')" class="p-3 rounded-xl border text-left transition flex items-center justify-between gap-3 \${isDone ? 'bg-emerald-50/60 border-emerald-200 hover:bg-emerald-50' : 'bg-white border-slate-200 hover:bg-slate-50'}">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                  <img src="\${getSignImageSource(s)}" onerror="this.src='\${s.mirrorUrl}';" alt="\${s.word}" class="w-full h-full object-cover" />
                </div>
                <div>
                  <div class="text-xs font-bold text-slate-900">\${s.word}</div>
                  <div class="text-[10px] text-slate-500 font-mono truncate max-w-[180px]">\${s.datasetFile}</div>
                </div>
              </div>
              <span class="text-[10px] font-bold font-mono px-2 py-0.5 rounded \${isDone ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'}">
                \${isDone ? 'Mastered' : 'Practice'}
              </span>
            </button>
          \`;
        }).join('');

        return \`
          <div class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <span class="text-xs font-bold uppercase tracking-wider text-brand-600 font-mono">\${unit.code}</span>
                <h3 class="text-lg font-bold text-slate-900">\${unit.title}</h3>
                <p class="text-xs text-slate-500">Kaggle Source: <code class="font-mono text-slate-700">\${unit.dataset}</code></p>
              </div>
              <div class="text-right">
                <div class="text-xs font-bold text-slate-800 font-mono">\${unitDone}/\${unitSigns.length} (\${unitPct}%)</div>
                <div class="w-32 h-2 rounded-full bg-slate-100 overflow-hidden mt-1">
                  <div class="h-full bg-brand-600 rounded-full" style="width: \${unitPct}%"></div>
                </div>
              </div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              \${nodesHtml}
            </div>
          </div>
        \`;
      }).join('');
    }`;

const newCurriculumView = `function renderCurriculumView() {
      const user = getActiveProfile();
      const total = LEARNER_SIGN_CATALOG.length;
      const done = (user.mastered || []).filter(id => !id.startsWith('ctrl-')).length;
      const pct = Math.round((done / total) * 100);
      document.getElementById('curriculum-overall-pct').textContent = \`\${pct}% (\${done}/\${total})\`;

      // Alphabet Quick Strip
      const alphabetSigns = LEARNER_SIGN_CATALOG.filter(s => s.unit === 1);
      document.getElementById('alphabet-quick-strip').innerHTML = alphabetSigns.map((s) => {
        const isDone = (user.mastered || []).includes(s.id);
        return \`
          <button onclick="jumpToStudioSign('\${s.id}')" class="target-hit px-3 py-1.5 rounded-lg text-xs font-bold font-mono transition border \${isDone ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'}">
            \${s.shortLabel}
          </button>
        \`;
      }).join('');

      // Render 5 Learner Units Cards (excluding control classes)
      document.getElementById('curriculum-units-container').innerHTML = LEARNER_UNITS.map(unit => {
        const unitSigns = LEARNER_SIGN_CATALOG.filter(s => s.unit === unit.originalUnitId);
        const unitDone = unitSigns.filter(s => (user.mastered || []).includes(s.id)).length;
        const unitPct = Math.round((unitDone / unitSigns.length) * 100);

        const nodesHtml = unitSigns.map(s => {
          const isDone = (user.mastered || []).includes(s.id);
          return \`
            <button onclick="jumpToStudioSign('\${s.id}')" class="p-3 rounded-xl border text-left transition flex items-center justify-between gap-3 \${isDone ? 'bg-emerald-50/60 border-emerald-200 hover:bg-emerald-50' : 'bg-white border-slate-200 hover:bg-slate-50'}">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                  <img src="\${getSignImageSource(s)}" onerror="this.src='\${s.mirrorUrl}';" alt="\${s.word}" class="w-full h-full object-cover" />
                </div>
                <div>
                  <div class="text-xs font-bold text-slate-900">\${s.word}</div>
                  <div class="text-[10px] text-slate-500 font-medium truncate max-w-[180px]">\${s.handshape || s.note}</div>
                </div>
              </div>
              <span class="text-[10px] font-bold font-mono px-2 py-0.5 rounded \${isDone ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'}">
                \${isDone ? 'Mastered' : 'Practice'}
              </span>
            </button>
          \`;
        }).join('');

        return \`
          <div class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <span class="text-xs font-bold uppercase tracking-wider text-brand-600 font-mono">\${unit.code}</span>
                <h3 class="text-lg font-bold text-slate-900">\${unit.title}</h3>
                <p class="text-xs text-slate-500">\${unit.description}</p>
              </div>
              <div class="text-right">
                <div class="text-xs font-bold text-slate-800 font-mono">\${unitDone}/\${unitSigns.length} (\${unitPct}%)</div>
                <div class="w-32 h-2 rounded-full bg-slate-100 overflow-hidden mt-1">
                  <div class="h-full bg-brand-600 rounded-full" style="width: \${unitPct}%"></div>
                </div>
              </div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              \${nodesHtml}
            </div>
          </div>
        \`;
      }).join('');
    }`;

html = html.replace(oldCurriculumView, newCurriculumView);

// Quick Jump List - filter from LEARNER_SIGN_CATALOG
const oldQuickJump = `function renderQuickJumpList() {
      const q = (document.getElementById('quick-jump-search').value || '').toLowerCase();
      const filtered = SIGN_CATALOG.filter(s => !q || s.word.toLowerCase().includes(q) || s.datasetFile.toLowerCase().includes(q));

      document.getElementById('quick-jump-list').innerHTML = filtered.map(s => \`
        <button onclick="jumpToStudioSign('\${s.id}'); closeCurriculumQuickJump();" class="w-full text-left p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 flex items-center justify-between transition">
          <div class="flex items-center gap-2.5">
            <span class="w-6 h-6 rounded bg-slate-100 font-mono font-bold text-xs flex items-center justify-center">\${s.shortLabel}</span>
            <span class="text-xs font-bold text-slate-800">\${s.word}</span>
          </div>
          <span class="text-[10px] font-mono text-slate-500">\${s.datasetFile}</span>
        </button>
      \`).join('');
    }`;

const newQuickJump = `function renderQuickJumpList() {
      const q = (document.getElementById('quick-jump-search').value || '').toLowerCase();
      const filtered = LEARNER_SIGN_CATALOG.filter(s => !q || s.word.toLowerCase().includes(q) || s.shortLabel.toLowerCase().includes(q));

      document.getElementById('quick-jump-list').innerHTML = filtered.map(s => {
        const u = LEARNER_UNITS.find(lu => lu.originalUnitId === s.unit) || LEARNER_UNITS[0];
        return \`
        <button onclick="jumpToStudioSign('\${s.id}'); closeCurriculumQuickJump();" class="w-full text-left p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 flex items-center justify-between transition">
          <div class="flex items-center gap-2.5">
            <span class="w-6 h-6 rounded bg-slate-100 font-mono font-bold text-xs flex items-center justify-center">\${s.shortLabel}</span>
            <span class="text-xs font-bold text-slate-800">\${s.word}</span>
          </div>
          <span class="text-[10px] font-mono text-slate-500">\${u.code}</span>
        </button>
        \`;
      }).join('');
    }`;

html = html.replace(oldQuickJump, newQuickJump);

// -------------------------------------------------------------
// 5. UPDATE REFRESHALLHEADERS & RENDERLANDINGVIEW
// -------------------------------------------------------------
const oldRefreshAllHeaders = `function refreshAllHeaders() {
      const user = getActiveProfile();
      const masteredList = user.mastered || [];
      document.getElementById('header-mastered-count').textContent = masteredList.length;`;

const newRefreshAllHeaders = `function refreshAllHeaders() {
      const user = getActiveProfile();
      const masteredList = (user.mastered || []).filter(id => !id.startsWith('ctrl-'));
      document.getElementById('header-mastered-count').textContent = masteredList.length;`;

html = html.replace(oldRefreshAllHeaders, newRefreshAllHeaders);

// In renderLandingView: update masteredCount and stats text
html = html.replace(
  'const masteredCount = (user.mastered || []).length;',
  'const masteredCount = (user.mastered || []).filter(id => !id.startsWith(\'ctrl-\')).length;'
);

html = html.replace(
  'document.getElementById(\'returning-stats\').textContent = `${masteredCount} of 89 signs mastered • ${user.stars || 0} stars • ${user.streak || 1}-day streak`;',
  'document.getElementById(\'returning-stats\').textContent = `${masteredCount} of 86 signs mastered • ${user.stars || 0} stars • ${user.streak || 1}-day streak`;'
);

// -------------------------------------------------------------
// 6. UPDATE EDUCATOR & PARENT VIEWS
// -------------------------------------------------------------
html = html.replace(
  'const pct = Math.round((studentMastered.length / SIGN_CATALOG.length) * 100);\n\n      document.getElementById(\'educator-stat-mastery\').textContent = `${pct}%`;\n      document.getElementById(\'educator-stat-count\').textContent = `${studentMastered.length} of 89 signs mastered`;',
  'const studentLearnerMastered = studentMastered.filter(id => !id.startsWith(\'ctrl-\'));\n      const pct = Math.round((studentLearnerMastered.length / LEARNER_SIGN_CATALOG.length) * 100);\n\n      document.getElementById(\'educator-stat-mastery\').textContent = `${pct}%`;\n      document.getElementById(\'educator-stat-count\').textContent = `${studentLearnerMastered.length} of 86 signs mastered`;'
);

html = html.replace(
  'const pct = Math.round((studentMastered.length / SIGN_CATALOG.length) * 100);',
  'const studentLearnerMastered = (s.mastered || []).filter(id => !id.startsWith(\'ctrl-\'));\n        const pct = Math.round((studentLearnerMastered.length / LEARNER_SIGN_CATALOG.length) * 100);'
);

html = html.replace(
  '<div><strong class="block text-sm font-mono text-emerald-600">${studentMastered.length}</strong>Signs</div>',
  '<div><strong class="block text-sm font-mono text-emerald-600">${studentLearnerMastered.length}/86</strong>Signs</div>'
);

// -------------------------------------------------------------
// 7. DRILL ARENA POOL CALIBRATION
// -------------------------------------------------------------
html = html.replace(
  'let pool = SIGN_CATALOG;\n      if (appState.arenaMode === \'mistakes\') {\n        const mistakeSigns = SIGN_CATALOG.filter(s => user.mistakes.includes(s.id));\n        pool = mistakeSigns.length ? mistakeSigns : SIGN_CATALOG.slice(0, 26);\n      }',
  'let pool = LEARNER_SIGN_CATALOG;\n      if (appState.arenaMode === \'mistakes\') {\n        const mistakeSigns = LEARNER_SIGN_CATALOG.filter(s => user.mistakes.includes(s.id));\n        pool = mistakeSigns.length ? mistakeSigns : LEARNER_SIGN_CATALOG.slice(0, 26);\n      }'
);

html = html.replace(
  'const distractors = SIGN_CATALOG.filter(s => s.id !== target.id).sort(() => 0.5 - Math.random()).slice(0, 2);',
  'const distractors = LEARNER_SIGN_CATALOG.filter(s => s.id !== target.id).sort(() => 0.5 - Math.random()).slice(0, 2);'
);

// -------------------------------------------------------------
// 8. CONTEXTUAL & SCREEN HELP TECHNICAL JARGON CLEAN-UP
// -------------------------------------------------------------
html = html.replace(
  'against trained Kaggle dataset models.',
  'against trained reference models.'
);

html = html.replace(
  'title: \'Kaggle Dataset\',\n        simple: \'A large collection of hand sign photos used to train our artificial intelligence.\',\n        detail: "Our classifier references the grassknoted/asl-alphabet and WLASL-2000 datasets, encompassing tens of thousands of verified sign instances across diverse signers."',
  'title: \'Sign Training Data\',\n        simple: \'Collections of authentic sign language photographs and videos used to train our vision models.\',\n        detail: "Our classifier references public datasets (including grassknoted/asl-alphabet, digits, and WLASL), encompassing verified sign instances across diverse signers."'
);

html = html.replace(
  'classify your hand position against trained Kaggle ASL datasets.',
  'classify your hand position against trained reference hand models.'
);

html = html.replace(
  'simple: \'Here you can explore all 6 Units and 89 American Sign Language signs. You can see which signs you have mastered and pick any sign you want to practice.\',\n        steps: [\n          \'Browse through Unit 1 (Alphabet), Unit 2 (Numbers), and Units 3-6 (Phrases & Daily Signs).\',',
  'simple: \'Here you can explore all 5 Units and 86 American Sign Language signs. You can see which signs you have mastered and pick any sign you want to practice.\',\n        steps: [\n          \'Browse through Unit 1 (Alphabet), Unit 2 (Numbers), and Units 3–5 (Greetings, Family & Daily Signs).\','
);

Deno.writeTextFileSync(filePath, html);
console.log('Part 2.2 applied successfully. New file length:', html.length);
