// Script to rebuild reference_gallery.html

const manifest = JSON.parse(await Deno.readTextFile('SignQuest/assets/reference/manifest.json'));

// Load current reference_gallery.html to get CATALOG
const currentHtml = await Deno.readTextFile('SignQuest/reference_gallery.html');
const catalogMatch = currentHtml.match(/const CATALOG = (\[[\s\S]*?\]);\s*const MANIFEST =/);
if (!catalogMatch) {
  console.error('Could not find CATALOG in reference_gallery.html');
  Deno.exit(1);
}
const catalogStr = catalogMatch[1];

// Lookalike pairs definition
const LOOKALIKE_MAP = {
  'alpha-A': { group: 'A/S/T/N/M', note: 'Thumb on side vs across fist. Must rest upright against index finger side.' },
  'alpha-S': { group: 'A/S/T/N/M', note: 'Thumb crossed directly across front of fingers, unlike A (side) and T (tucked).' },
  'alpha-T': { group: 'A/S/T/N/M', note: 'Thumb tucked strictly between index and middle fingers, poking upward.' },
  'alpha-N': { group: 'A/S/T/N/M', note: 'Thumb tucked under index & middle fingers, resting over ring finger.' },
  'alpha-M': { group: 'A/S/T/N/M', note: 'Thumb tucked under three fingers (index, middle, ring), resting over pinky.' },
  'alpha-U': { group: 'U/V/R', note: 'Index & middle fingers straight up together. Must be pressed parallel, not spread.' },
  'alpha-V': { group: 'U/V/R', note: 'Index & middle fingers straight up spread apart in a clear V shape.' },
  'alpha-R': { group: 'U/V/R', note: 'Index & middle fingers crossed over each other (middle wraps around index).' },
  'alpha-K': { group: 'K/P', note: 'V-hand with thumb touching middle finger knuckle, hand upright.' },
  'alpha-P': { group: 'K/P', note: 'V-hand with thumb touching middle knuckle, pointed downward with wrist angled down.' },
  'alpha-G': { group: 'G/H', note: 'Index finger points forward/left horizontally, thumb parallel. Single finger only.' },
  'alpha-H': { group: 'G/H', note: 'Index & middle fingers pointing horizontally forward together.' },
  'num-6':   { group: '6/W', note: 'Pinky finger tucked touching thumb tip; index, middle, ring extended.' },
  'alpha-W': { group: '6/W', note: 'Three fingers extended upright spread; thumb holds pinky finger down against palm.' },
  'num-9':   { group: '9/F', note: 'Index finger touches thumb tip forming circle; middle, ring, pinky extended.' },
  'alpha-F': { group: '9/F', note: 'Index touches thumb forming circular contact; three outer fingers extended upright.' }
};

const newGalleryHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>SignQuest ML Pro — 89 Reference Asset Quality Review Gallery</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    .focus-ring:focus-visible {
      outline: 3px solid #2563EB;
      outline-offset: 2px;
    }
    .badge-pass { background-color: #ECFDF5; color: #047857; border: 1px solid #A7F3D0; }
    .badge-missing { background-color: #FFFBEB; color: #B45309; border: 1px solid #FDE68A; }
    .badge-flagged { background-color: #FEF2F2; color: #B91C1C; border: 1px solid #FECACA; }
    .card-approved { border-color: #10B981; box-shadow: 0 0 0 1px #10B981; }
    .card-flagged { border-color: #EF4444; box-shadow: 0 0 0 1px #EF4444; }
  </style>
</head>
<body class="bg-slate-50 text-slate-900 font-sans min-h-screen antialiased selection:bg-brand-600 selection:text-white pb-16">

  <!-- Header -->
  <header class="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
      <div class="flex items-center gap-3">
        <a href="index.html" class="flex items-center gap-2.5 focus-ring rounded-lg py-1 px-1">
          <div class="w-8 h-8 rounded-lg bg-blue-700 text-white font-mono font-bold text-sm flex items-center justify-center">SQ</div>
          <div>
            <div class="font-extrabold text-slate-900 text-base leading-none">SignQuest <span class="text-blue-600 text-xs font-semibold">Gallery Review</span></div>
            <div class="text-[10px] text-slate-500 font-medium">89 Teaching Reference Illustrations &amp; Quality Audit</div>
          </div>
        </a>
      </div>

      <div class="flex items-center gap-2 sm:gap-3">
        <button onclick="approveAll()" class="focus-ring px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition flex items-center gap-1.5">
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>
          <span>Approve All (With Confirmation)</span>
        </button>
        <button onclick="resetDecisions()" class="focus-ring px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition">
          Reset (0 Approved)
        </button>
        <button onclick="exportReviewJson()" class="focus-ring px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition flex items-center gap-1.5">
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
          <span>Export Review Decisions (JSON)</span>
        </button>
      </div>
    </div>
  </header>

  <!-- Main Content -->
  <main class="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">

    <!-- Quality Standards & Human Check Banner -->
    <div class="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
      <div class="flex items-start gap-3">
        <div class="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0 mt-0.5">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
        </div>
        <div>
          <h2 class="text-xs font-bold text-amber-900">Pedagogical Integrity: Zero Distorted Hands Policy</h2>
          <p class="text-[11px] text-amber-800 mt-0.5">
            Every sign starts as <strong>Unreviewed (0 approved)</strong>. A wrong picture is worse than no picture. Disfigured AI hands have been moved to <code class="font-mono text-amber-900">/assets/reference_archive/</code>. Letters A–Z use authentic Wikimedia Commons Gallaudet manual alphabet SVGs. Non-letter signs show clean "Picture coming soon" cards until verified stills arrive.
          </p>
        </div>
      </div>
      <a href="missing_assets_report.md" target="_blank" class="px-3 py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-bold underline shrink-0">
        View Missing Assets Report →
      </a>
    </div>

    <!-- Review Progress Stat Cards -->
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
      <div class="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs text-center">
        <div class="text-2xl font-extrabold text-slate-900 font-mono">89</div>
        <div class="text-xs font-semibold text-slate-500 mt-0.5">Total Signs</div>
      </div>
      <div class="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs text-center">
        <div id="stat-approved-count" class="text-2xl font-extrabold text-emerald-700 font-mono">0</div>
        <div class="text-xs font-semibold text-emerald-600 mt-0.5">Approved</div>
      </div>
      <div class="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs text-center">
        <div id="stat-flagged-count" class="text-2xl font-extrabold text-rose-700 font-mono">0</div>
        <div class="text-xs font-semibold text-rose-600 mt-0.5">Flagged as Distorted</div>
      </div>
      <div class="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs text-center">
        <div id="stat-unreviewed-count" class="text-2xl font-extrabold text-slate-600 font-mono">89</div>
        <div class="text-xs font-semibold text-slate-500 mt-0.5">Unreviewed</div>
      </div>
    </div>

    <!-- Filter Bar -->
    <div class="flex flex-wrap items-center gap-2 bg-white p-2.5 rounded-2xl border border-slate-200 shadow-xs">
      <button id="tab-all" onclick="setFilter('all')" class="focus-ring px-3.5 py-1.5 rounded-xl text-xs font-bold bg-slate-900 text-white transition">All (89)</button>
      <button id="tab-lookalikes" onclick="setFilter('lookalikes')" class="focus-ring px-3.5 py-1.5 rounded-xl text-xs font-bold bg-amber-100 hover:bg-amber-200 text-amber-900 transition flex items-center gap-1.5">
        <svg class="w-3.5 h-3.5 text-amber-700" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
        <span>Lookalike Pairs (16)</span>
      </button>
      <button id="tab-unreviewed" onclick="setFilter('unreviewed')" class="focus-ring px-3.5 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition">Unreviewed</button>
      <button id="tab-approved" onclick="setFilter('approved')" class="focus-ring px-3.5 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition">Approved</button>
      <button id="tab-flagged" onclick="setFilter('flagged')" class="focus-ring px-3.5 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition">Flagged</button>
      <div class="h-4 w-px bg-slate-200 mx-1"></div>
      <button id="tab-unit-1" onclick="setFilter('unit-1')" class="focus-ring px-3.5 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition">Unit 1: Alphabet</button>
      <button id="tab-unit-2" onclick="setFilter('unit-2')" class="focus-ring px-3.5 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition">Unit 2: Digits</button>
      <button id="tab-vocab" onclick="setFilter('vocab')" class="focus-ring px-3.5 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition">Units 3–6: Vocab</button>
      <button id="tab-motion" onclick="setFilter('motion')" class="focus-ring px-3.5 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition">Motion Signs</button>
    </div>

    <!-- Gallery Grid -->
    <div id="gallery-grid" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      <!-- Injected by JavaScript -->
    </div>

  </main>

  <script>
    const CATALOG = ${catalogStr};
    const MANIFEST = ${JSON.stringify(manifest)};
    const LOOKALIKE_MAP = ${JSON.stringify(LOOKALIKE_MAP)};

    // Local review state in localStorage (Starts strictly unreviewed: 0 approved, 0 flagged)
    let reviewDecisions = {};
    try {
      const stored = localStorage.getItem('signquest_reference_reviews_v2');
      if (stored) reviewDecisions = JSON.parse(stored);
    } catch (e) {}

    let currentFilter = 'all';

    function setFilter(filter) {
      currentFilter = filter;
      ['all', 'lookalikes', 'unreviewed', 'approved', 'flagged', 'unit-1', 'unit-2', 'vocab', 'motion'].forEach(f => {
        const btn = document.getElementById('tab-' + f);
        if (btn) {
          const isActive = f === filter;
          btn.className = isActive
            ? 'focus-ring px-3.5 py-1.5 rounded-xl text-xs font-bold bg-slate-900 text-white transition'
            : (f === 'lookalikes' 
               ? 'focus-ring px-3.5 py-1.5 rounded-xl text-xs font-bold bg-amber-100 hover:bg-amber-200 text-amber-900 transition flex items-center gap-1.5'
               : 'focus-ring px-3.5 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition');
        }
      });
      renderCards();
    }

    function renderCards() {
      const grid = document.getElementById('gallery-grid');
      let items = CATALOG;

      if (currentFilter === 'lookalikes') {
        items = CATALOG.filter(s => !!LOOKALIKE_MAP[s.id]);
      } else if (currentFilter === 'unreviewed') {
        items = CATALOG.filter(s => !reviewDecisions[s.id] || reviewDecisions[s.id].status === 'unreviewed');
      } else if (currentFilter === 'approved') {
        items = CATALOG.filter(s => reviewDecisions[s.id] && reviewDecisions[s.id].status === 'approved');
      } else if (currentFilter === 'flagged') {
        items = CATALOG.filter(s => reviewDecisions[s.id] && reviewDecisions[s.id].status === 'flagged');
      } else if (currentFilter === 'unit-1') {
        items = CATALOG.filter(s => s.unit === 1);
      } else if (currentFilter === 'unit-2') {
        items = CATALOG.filter(s => s.unit === 2);
      } else if (currentFilter === 'vocab') {
        items = CATALOG.filter(s => s.unit >= 3);
      } else if (currentFilter === 'motion') {
        items = CATALOG.filter(s => {
          const m = MANIFEST[s.id];
          return m && m.motionType !== 'static';
        });
      }

      grid.innerHTML = items.map(sign => {
        const meta = MANIFEST[sign.id] || {};
        const review = reviewDecisions[sign.id] || { status: 'unreviewed', notes: '' };
        const status = review.status || 'unreviewed';
        const lookalike = LOOKALIKE_MAP[sign.id];

        let statusBadge = '<span class="px-2 py-0.5 rounded-md text-[10px] font-bold font-mono bg-slate-100 text-slate-600 border border-slate-200">Unreviewed</span>';
        let cardBorderClass = 'border-slate-200';
        if (status === 'approved') {
          statusBadge = '<span class="px-2 py-0.5 rounded-md text-[10px] font-bold font-mono badge-pass">Approved</span>';
          cardBorderClass = 'card-approved';
        } else if (status === 'flagged') {
          statusBadge = '<span class="px-2 py-0.5 rounded-md text-[10px] font-bold font-mono badge-flagged">Flagged: Distorted</span>';
          cardBorderClass = 'card-flagged';
        }

        // Image or clean placeholder
        let imageHtml = '';
        if (meta.status === 'verified' && meta.imagePath) {
          imageHtml = \`<img src="\${meta.imagePath}" alt="\${meta.altText}" class="w-full h-full object-contain p-2" loading="lazy" />\`;
        } else {
          imageHtml = \`
            <div class="w-full h-full flex flex-col items-center justify-center p-4 bg-gradient-to-b from-slate-50 to-slate-100 text-center">
              <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200 mb-2">Picture coming soon</span>
              <div class="font-bold text-xs text-slate-800 mb-1">\${sign.word}</div>
              <div class="text-[10px] text-slate-500 line-clamp-3 leading-relaxed">\${sign.handshape}</div>
            </div>
          \`;
        }

        let lookalikeBanner = '';
        if (lookalike) {
          lookalikeBanner = \`
            <div class="p-2 rounded-xl bg-amber-50 border border-amber-200 text-[10px] space-y-0.5">
              <div class="font-bold text-amber-900 flex items-center gap-1">
                <svg class="w-3 h-3 text-amber-700" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                <span>Lookalike: \${lookalike.group}</span>
              </div>
              <p class="text-amber-800 leading-tight">\${lookalike.note}</p>
            </div>
          \`;
        }

        return \`
          <div class="bg-white rounded-2xl border \${cardBorderClass} shadow-xs overflow-hidden flex flex-col transition hover:shadow-md">
            <!-- Card Header -->
            <div class="p-3 border-b border-slate-100 flex items-center justify-between gap-2">
              <div>
                <span class="text-[10px] font-mono text-slate-400 font-bold">\${sign.id}</span>
                <h3 class="font-extrabold text-sm text-slate-900 leading-tight">\${sign.word}</h3>
              </div>
              \${statusBadge}
            </div>

            <!-- Card Image / Placeholder Box -->
            <div class="aspect-square bg-slate-50 relative border-b border-slate-100">
              \${imageHtml}
            </div>

            <!-- Card Details -->
            <div class="p-3 flex-1 flex flex-col justify-between space-y-3">
              \${lookalikeBanner}
              
              <div class="space-y-1 text-xs">
                <p class="text-slate-700 font-medium leading-relaxed text-[11px]"><span class="text-slate-400">Handshape:</span> \${sign.handshape}</p>
                <p class="text-slate-500 text-[10px]"><span class="text-slate-400">Source:</span> \${meta.source || 'Awaiting authentic video still'}</p>
              </div>

              <!-- Note on Distortion -->
              <div class="space-y-1">
                <label class="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Review Note:</label>
                <input type="text" id="note-\${sign.id}" value="\${(review.notes || '').replace(/"/g, '&quot;')}" 
                  onchange="updateDecisionNote('\${sign.id}', this.value)"
                  placeholder="Note on distortion (e.g. thumb angle)..." 
                  class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-blue-500" />
              </div>

              <!-- Action Buttons -->
              <div class="grid grid-cols-2 gap-2 pt-1">
                <button onclick="setDecision('\${sign.id}', 'approved')" 
                  class="focus-ring py-2 px-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1 \${status === 'approved' ? 'bg-emerald-600 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}">
                  <svg class="w-3 h-3" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>
                  <span>Approve</span>
                </button>
                <button onclick="setDecision('\${sign.id}', 'flagged')" 
                  class="focus-ring py-2 px-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1 \${status === 'flagged' ? 'bg-rose-600 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}">
                  <svg class="w-3 h-3" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
                  <span>Flag Distorted</span>
                </button>
              </div>
            </div>
          </div>
        \`;
      }).join('');

      updateStats();
    }

    function setDecision(id, status) {
      const input = document.getElementById('note-' + id);
      const notes = input ? input.value : (reviewDecisions[id]?.notes || '');
      reviewDecisions[id] = { status, notes, timestamp: new Date().toISOString() };
      saveDecisions();
      renderCards();
    }

    function updateDecisionNote(id, note) {
      if (!reviewDecisions[id]) {
        reviewDecisions[id] = { status: 'unreviewed', notes: note, timestamp: new Date().toISOString() };
      } else {
        reviewDecisions[id].notes = note;
      }
      saveDecisions();
    }

    function saveDecisions() {
      try {
        localStorage.setItem('signquest_reference_reviews_v2', JSON.stringify(reviewDecisions));
      } catch (e) {}
      updateStats();
    }

    function approveAll() {
      const confirmed = window.confirm(
        "Are you sure you want to approve all 89 reference images?\\n\\nIn accordance with pedagogical guidelines, each sign should be verified individually for anatomical accuracy, especially lookalike pairs."
      );
      if (!confirmed) return;

      CATALOG.forEach(s => {
        const existingNotes = reviewDecisions[s.id]?.notes || '';
        reviewDecisions[s.id] = { status: 'approved', notes: existingNotes, timestamp: new Date().toISOString() };
      });
      saveDecisions();
      renderCards();
    }

    function resetDecisions() {
      const confirmed = window.confirm("Reset all review decisions back to Unreviewed (0 approved, 0 flagged)?");
      if (!confirmed) return;
      reviewDecisions = {};
      try { localStorage.removeItem('signquest_reference_reviews_v2'); } catch(e) {}
      renderCards();
    }

    function updateStats() {
      let approved = 0, flagged = 0, unreviewed = 0;
      CATALOG.forEach(s => {
        const status = reviewDecisions[s.id]?.status || 'unreviewed';
        if (status === 'approved') approved++;
        else if (status === 'flagged') flagged++;
        else unreviewed++;
      });
      const elApp = document.getElementById('stat-approved-count');
      const elFlag = document.getElementById('stat-flagged-count');
      const elUn = document.getElementById('stat-unreviewed-count');
      if (elApp) elApp.textContent = approved;
      if (elFlag) elFlag.textContent = flagged;
      if (elUn) elUn.textContent = unreviewed;
    }

    function exportReviewJson() {
      let approvedCount = 0, flaggedCount = 0, unreviewedCount = 0;
      CATALOG.forEach(s => {
        const st = reviewDecisions[s.id]?.status || 'unreviewed';
        if (st === 'approved') approvedCount++;
        else if (st === 'flagged') flaggedCount++;
        else unreviewedCount++;
      });

      const data = {
        exportedAt: new Date().toISOString(),
        totalSigns: CATALOG.length,
        summary: {
          approved: approvedCount,
          flagged: flaggedCount,
          unreviewed: unreviewedCount
        },
        decisions: reviewDecisions
      };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'signquest_reference_review_approvals.json';
      a.click();
      URL.revokeObjectURL(url);
    }

    // Initialize gallery on load
    document.addEventListener('DOMContentLoaded', () => {
      renderCards();
    });
  </script>
</body>
</html>
`;

await Deno.writeTextFile('SignQuest/reference_gallery.html', newGalleryHtml);
console.log('Successfully rebuilt SignQuest/reference_gallery.html with zero default approvals, lookalikes, notes, and clean placeholders.');
