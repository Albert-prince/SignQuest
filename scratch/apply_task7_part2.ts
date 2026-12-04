// apply_task7_part2.ts
const filePath = 'C:/duoling/SignQuest/index.html';
let html = Deno.readTextFileSync(filePath);

console.log('Original file length:', html.length);

// -------------------------------------------------------------
// 1. LANDING PAGE COPY & HEADER
// -------------------------------------------------------------

// Header mastered count denominator
html = html.replace(
  '<span id="header-mastered-count" class="font-mono font-bold">14</span><span class="text-slate-400">/89</span>',
  '<span id="header-mastered-count" class="font-mono font-bold">14</span><span class="text-slate-400">/86</span>'
);

// Toast placeholder text
html = html.replace(
  '<div id="toast-desc" class="text-slate-600 mt-0.5">Guidance description goes here.</div>',
  '<div id="toast-desc" class="text-slate-600 mt-0.5">SignQuest guidance and camera feedback appear here.</div>'
);

// Landing hero text
html = html.replace(
  'master 89 signs across 6 curriculum units.',
  'master 86 signs across 5 curriculum units.'
);

// Returning user banner stats
html = html.replace(
  '<p id="returning-stats" class="text-xs text-slate-500 mt-0.5">14 of 89 signs mastered • 248 stars • 4-day streak</p>',
  '<p id="returning-stats" class="text-xs text-slate-500 mt-0.5">14 of 86 signs mastered • 248 stars • 4-day streak</p>'
);

// Feature card: "Authentic Kaggle Datasets" -> "Clear Pictures & Guides"
const oldKaggleCard = `<div class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-3">
          <div class="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
          </div>
          <h3 class="font-extrabold text-base text-slate-900">Authentic Kaggle Datasets</h3>
          <p class="text-xs text-slate-600 leading-relaxed">
            Study real dataset photographs and anatomical diagrams from public Kaggle ASL libraries (grassknoted/asl-alphabet, digits, and WLASL-2000). Zero emojis.
          </p>
        </div>`;

const newPicturesCard = `<div class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-3">
          <div class="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
          </div>
          <h3 class="font-extrabold text-base text-slate-900">Clear Pictures &amp; Guides</h3>
          <p class="text-xs text-slate-600 leading-relaxed">
            See exactly how each sign looks with clear, high-contrast illustrations and step-by-step motion guides created specially for learners.
          </p>
        </div>`;

if (html.includes(oldKaggleCard)) {
  html = html.replace(oldKaggleCard, newPicturesCard);
  console.log('Replaced Kaggle card with Clear Pictures & Guides card');
} else {
  console.log('WARNING: oldKaggleCard not matched exactly');
}

// Step 2 copy: "Copy the Sign Shown"
const oldStep2 = `<h4 class="font-bold text-sm text-slate-900">Copy the Sign Shown</h4>
            <p class="text-xs text-slate-600 leading-relaxed">
              Look at the authentic Kaggle dataset photograph and anatomical finger guidelines, then mirror the handshape with your hand.
            </p>`;

const newStep2 = `<h4 class="font-bold text-sm text-slate-900">Copy the Sign Shown</h4>
            <p class="text-xs text-slate-600 leading-relaxed">
              Look at the clear illustration and finger guidelines, then mirror the handshape with your hand.
            </p>`;

html = html.replace(oldStep2, newStep2);

// Section 3: Curriculum Overview (5 Units / 86 Signs)
const oldCurriculumOverview = `<!-- SECTION 3: CURRICULUM OVERVIEW (6 Units / 89 Signs) & GAMIFICATION -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        <!-- 6 Units (Cols 1-7) -->
        <div class="lg:col-span-7 bg-white border border-slate-200 rounded-3xl p-6 sm:p-7 shadow-sm space-y-5">
          <div>
            <span class="text-xs font-bold uppercase tracking-wider text-brand-600 font-mono">Curriculum Scope</span>
            <h3 class="text-xl font-extrabold text-slate-900 mt-0.5">6 Progressive Units (89 Signs)</h3>
            <p class="text-xs text-slate-500">From the alphabet to daily conversation vocabulary.</p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <div class="font-bold text-slate-900 flex items-center justify-between">
                <span>Unit 01: ASL Alphabet</span>
                <span class="font-mono text-brand-600 font-bold">26 Signs</span>
              </div>
              <p class="text-[11px] text-slate-500">Letters A through Z with Kaggle test photographs.</p>
            </div>

            <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <div class="font-bold text-slate-900 flex items-center justify-between">
                <span>Unit 02: Digits &amp; Numbers</span>
                <span class="font-mono text-emerald-600 font-bold">21 Signs</span>
              </div>
              <p class="text-[11px] text-slate-500">Numbers 0–20 including twist and flick motions.</p>
            </div>

            <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <div class="font-bold text-slate-900 flex items-center justify-between">
                <span>Unit 03: Controls</span>
                <span class="font-mono text-amber-600 font-bold">3 Signs</span>
              </div>
              <p class="text-[11px] text-slate-500">SPACE, DELETE, and NOTHING control classes.</p>
            </div>

            <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <div class="font-bold text-slate-900 flex items-center justify-between">
                <span>Unit 04: Polite &amp; Greetings</span>
                <span class="font-mono text-purple-600 font-bold">12 Signs</span>
              </div>
              <p class="text-[11px] text-slate-500">HELLO, THANK YOU, PLEASE, SORRY, YES, NO.</p>
            </div>

            <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <div class="font-bold text-slate-900 flex items-center justify-between">
                <span>Unit 05: Family &amp; Identity</span>
                <span class="font-mono text-brand-600 font-bold">12 Signs</span>
              </div>
              <p class="text-[11px] text-slate-500">MOTHER, FATHER, SISTER, BROTHER, FRIEND.</p>
            </div>

            <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <div class="font-bold text-slate-900 flex items-center justify-between">
                <span>Unit 06: Daily Actions</span>
                <span class="font-mono text-emerald-600 font-bold">15 Signs</span>
              </div>
              <p class="text-[11px] text-slate-500">BOOK, DRINK, EAT, WATER, SCHOOL, HAPPY.</p>
            </div>
          </div>
        </div>`;

const newCurriculumOverview = `<!-- SECTION 3: CURRICULUM OVERVIEW (5 Units / 86 Signs) & GAMIFICATION -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        <!-- 5 Units (Cols 1-7) -->
        <div class="lg:col-span-7 bg-white border border-slate-200 rounded-3xl p-6 sm:p-7 shadow-sm space-y-5">
          <div>
            <span class="text-xs font-bold uppercase tracking-wider text-brand-600 font-mono">Curriculum Scope</span>
            <h3 class="text-xl font-extrabold text-slate-900 mt-0.5">5 Progressive Units (86 Signs)</h3>
            <p class="text-xs text-slate-500">From the alphabet to daily conversation vocabulary.</p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <div class="font-bold text-slate-900 flex items-center justify-between">
                <span>Unit 01: ASL Alphabet</span>
                <span class="font-mono text-brand-600 font-bold">26 Signs</span>
              </div>
              <p class="text-[11px] text-slate-500">Letters A through Z with step-by-step handshape guides.</p>
            </div>

            <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <div class="font-bold text-slate-900 flex items-center justify-between">
                <span>Unit 02: Digits &amp; Numbers</span>
                <span class="font-mono text-emerald-600 font-bold">21 Signs</span>
              </div>
              <p class="text-[11px] text-slate-500">Numbers 0–20 including twist and flick motions.</p>
            </div>

            <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <div class="font-bold text-slate-900 flex items-center justify-between">
                <span>Unit 03: Polite &amp; Greetings</span>
                <span class="font-mono text-purple-600 font-bold">12 Signs</span>
              </div>
              <p class="text-[11px] text-slate-500">HELLO, THANK YOU, PLEASE, SORRY, YES, NO.</p>
            </div>

            <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <div class="font-bold text-slate-900 flex items-center justify-between">
                <span>Unit 04: Family &amp; Identity</span>
                <span class="font-mono text-brand-600 font-bold">12 Signs</span>
              </div>
              <p class="text-[11px] text-slate-500">MOTHER, FATHER, SISTER, BROTHER, FRIEND.</p>
            </div>

            <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1 sm:col-span-2">
              <div class="font-bold text-slate-900 flex items-center justify-between">
                <span>Unit 05: Daily Actions &amp; Objects</span>
                <span class="font-mono text-emerald-600 font-bold">15 Signs</span>
              </div>
              <p class="text-[11px] text-slate-500">BOOK, DRINK, EAT, WATER, SCHOOL, HAPPY, and everyday signs.</p>
            </div>
          </div>
        </div>`;

if (html.includes(oldCurriculumOverview)) {
  html = html.replace(oldCurriculumOverview, newCurriculumOverview);
  console.log('Replaced curriculum overview with 5-unit / 86-sign layout');
} else {
  console.log('WARNING: oldCurriculumOverview not matched');
}

// Curriculum view header
html = html.replace(
  '6 progressive learning units containing 89 standard American Sign Language signs and Kaggle reference classes.',
  '5 progressive learning units containing 86 standard American Sign Language signs.'
);

// Review gallery link title
html = html.replace(
  'title="Open 89-sign reference review gallery"',
  'title="Open reference review gallery"'
);

// Educator view headers & stats
html = html.replace(
  'Audit individual learner completion rates across all 89 ASL curriculum signs.',
  'Audit individual learner completion rates across all 86 ASL curriculum signs.'
);
html = html.replace(
  '<div id="educator-stat-count" class="text-xs text-slate-500 mt-1">0 of 89 signs mastered</div>',
  '<div id="educator-stat-count" class="text-xs text-slate-500 mt-1">0 of 86 signs mastered</div>'
);

// Screen help placeholder
html = html.replace(
  '<div class="p-4 rounded-2xl bg-brand-50/80 border border-brand-100 text-slate-800 text-sm leading-relaxed" id="screen-help-simple">\n          Help description here.\n        </div>',
  '<div class="p-4 rounded-2xl bg-brand-50/80 border border-brand-100 text-slate-800 text-sm leading-relaxed" id="screen-help-simple">\n          Welcome to SignQuest! Select a help topic or tap any question mark icon to learn how this screen works.\n        </div>'
);

// Results modal initial mastered text
html = html.replace(
  '<span id="res-modal-mastered-total">Mastered: 0</span>',
  '<span id="res-modal-mastered-total">Mastered: 0/86</span>'
);

// -------------------------------------------------------------
// 2. FOOTER & ABOUT & CREDITS MODAL
// -------------------------------------------------------------

// Add Global Footer right before </main>
const footerHtml = `
    <!-- Global Accessible Footer -->
    <footer class="max-w-6xl mx-auto px-4 py-8 border-t border-slate-200 mt-12 text-center text-xs text-slate-500 space-y-3">
      <div class="flex flex-wrap items-center justify-center gap-3 sm:gap-4 text-xs font-semibold text-slate-600">
        <button onclick="navigateTo('landing')" class="focus-ring hover:text-brand-600 transition">Home</button>
        <span aria-hidden="true">•</span>
        <button onclick="navigateTo('studio')" class="focus-ring hover:text-brand-600 transition">Practice Studio</button>
        <span aria-hidden="true">•</span>
        <button onclick="navigateTo('curriculum')" class="focus-ring hover:text-brand-600 transition">Curriculum Map (86 Signs)</button>
        <span aria-hidden="true">•</span>
        <button onclick="navigateTo('arena')" class="focus-ring hover:text-brand-600 transition">Drills &amp; Quizzes</button>
        <span aria-hidden="true">•</span>
        <button onclick="openDataPrivacyModal()" class="focus-ring hover:text-brand-600 transition">Privacy &amp; Data</button>
        <span aria-hidden="true">•</span>
        <button onclick="openCreditsModal()" id="footer-btn-credits" class="focus-ring text-brand-600 hover:text-brand-700 font-bold underline transition">About &amp; Credits</button>
      </div>
      <p class="text-[11px] text-slate-400">
        SignQuest ML Pro • Educational ASL Learning Game • Client-side AI with MediaPipe Hand Tracking • No camera video uploaded.
      </p>
    </footer>
  </main>`;

html = html.replace('  </main>', footerHtml);

// Link to Credits in Privacy Modal
const privacyCreditsLink = `<!-- Data Provenance & Attribution Link -->
      <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs flex items-center justify-between">
        <div>
          <div class="font-bold text-slate-900">Datasets &amp; Open Licenses</div>
          <p class="text-[11px] text-slate-500 mt-0.5">Learn more about the public datasets, fonts, and open source libraries powering SignQuest.</p>
        </div>
        <button onclick="openCreditsModal()" class="target-hit px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-brand-700 font-bold text-xs transition shrink-0">
          View Credits
        </button>
      </div>

      <div class="text-right pt-1">`;

html = html.replace('<div class="text-right pt-1">', privacyCreditsLink);

// Add "About & Credits" in Persona dropdown
const oldPersonaDropdown = `<button onclick="openDataPrivacyModal(); togglePersonaMenu();" class="target-hit w-full text-left px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2">`;
const newPersonaDropdown = `<button onclick="openCreditsModal(); togglePersonaMenu();" class="target-hit w-full text-left px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2">
            <svg class="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
            About &amp; Credits
          </button>
          <button onclick="openDataPrivacyModal(); togglePersonaMenu();" class="target-hit w-full text-left px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2">`;
html = html.replace(oldPersonaDropdown, newPersonaDropdown);

// Add the About & Credits modal markup right before modal-camera-onboarding
const creditsModalHtml = `
  <!-- =========================================================
       SYSTEM MODAL: ABOUT & DATASET CREDITS
       ========================================================= -->
  <div id="modal-about-credits" class="fixed inset-0 z-50 hidden bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto" role="dialog" aria-modal="true" aria-labelledby="credits-modal-title">
    <div class="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl border border-slate-200 space-y-5 my-auto max-h-[85vh] overflow-y-auto">
      <div class="flex items-center justify-between border-b border-slate-100 pb-3">
        <div>
          <span class="text-[10px] font-bold uppercase tracking-wider text-brand-700 font-mono">Open Data &amp; Attribution</span>
          <h2 id="credits-modal-title" class="font-extrabold text-xl text-slate-900">About &amp; Credits</h2>
        </div>
        <button onclick="closeCreditsModal()" class="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500 transition" aria-label="Close credits modal">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
        </button>
      </div>

      <p class="text-xs text-slate-600 leading-relaxed">
        SignQuest ML Pro is an educational game dedicated to making American Sign Language accessible, engaging, and private. We gratefully acknowledge the researchers, artists, and open source communities whose contributions make this application possible.
      </p>

      <div class="space-y-3.5">
        <!-- Dataset 1: ASL Alphabet -->
        <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1">
          <div class="flex items-center justify-between">
            <h3 class="font-bold text-slate-900">ASL Alphabet Dataset</h3>
            <span class="font-mono text-[10px] px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">CC0 Public Domain</span>
          </div>
          <p class="text-slate-600 text-[11px] leading-relaxed">
            Curated by Akash Nagaraj (<code class="font-mono text-slate-800">grassknoted/asl-alphabet</code>). Provides reference training photographs for manual letters A through Z and fingerspelling controllers.
          </p>
        </div>

        <!-- Dataset 2: Sign Language Digits -->
        <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1">
          <div class="flex items-center justify-between">
            <h3 class="font-bold text-slate-900">Sign Language Digits Dataset</h3>
            <span class="font-mono text-[10px] px-2 py-0.5 rounded bg-blue-100 text-blue-800 font-bold">ODbL License</span>
          </div>
          <p class="text-slate-600 text-[11px] leading-relaxed">
            Created by Arda Mavi &amp; Zeynep Dicle (<code class="font-mono text-slate-800">ardamavi/sign-language-digits</code>). Supplies numerical handshape exemplars and wrist gesture references for digits 0 through 20.
          </p>
        </div>

        <!-- Dataset 3: WLASL -->
        <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1">
          <div class="flex items-center justify-between">
            <h3 class="font-bold text-slate-900">WLASL: Word-Level ASL Dataset</h3>
            <span class="font-mono text-[10px] px-2 py-0.5 rounded bg-purple-100 text-purple-800 font-bold">Research &amp; Educational</span>
          </div>
          <p class="text-slate-600 text-[11px] leading-relaxed">
            Compiled by Dongxu Li et al. (WACV). Used for phrase reference motions, dynamic greetings, family roles, and high-frequency conversational sign vocabulary.
          </p>
        </div>

        <!-- Engine: Google MediaPipe -->
        <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1">
          <div class="flex items-center justify-between">
            <h3 class="font-bold text-slate-900">Google MediaPipe Hand Landmark Tracking</h3>
            <span class="font-mono text-[10px] px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">Apache 2.0</span>
          </div>
          <p class="text-slate-600 text-[11px] leading-relaxed">
            High-fidelity 21 3D joint perception running 100% locally in-browser via WebAssembly and WebGL shaders, ensuring zero camera feed transmission.
          </p>
        </div>

        <!-- Illustrations & Fonts -->
        <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1">
          <div class="flex items-center justify-between">
            <h3 class="font-bold text-slate-900">SignQuest Teaching Illustrations &amp; Fonts</h3>
            <span class="font-mono text-[10px] px-2 py-0.5 rounded bg-slate-200 text-slate-800 font-bold">CC0 / SIL OFL</span>
          </div>
          <p class="text-slate-600 text-[11px] leading-relaxed">
            Vector reference poses produced by the SignQuest Vector Hand Engine (<code class="font-mono text-slate-800">assets/reference/</code>, CC0 1.0 Universal). Dyslexia-friendly reading powered by OpenDyslexic (Abelardo Gonzalez, SIL Open Font License).
          </p>
        </div>
      </div>

      <div class="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
        <button onclick="closeCreditsModal()" class="target-hit px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition">
          Close Credits
        </button>
      </div>
    </div>
  </div>
`;

html = html.replace(
  '  <!-- =========================================================\n       SYSTEM MODAL 6: FIRST-TIME CAMERA ONBOARDING',
  creditsModalHtml + '\n  <!-- =========================================================\n       SYSTEM MODAL 6: FIRST-TIME CAMERA ONBOARDING'
);

Deno.writeTextFileSync(filePath, html);
console.log('Part 2.1 applied successfully. New file length:', html.length);
