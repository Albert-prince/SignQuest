// patch_educator_view.ts
const filePath = 'C:/duoling/SignQuest/index.html';
let html = Deno.readTextFileSync(filePath);

const startIdx = html.indexOf('function renderEducatorView() {');
const endIdx = html.indexOf('function renderParentView() {', startIdx);

if (startIdx === -1 || endIdx === -1) {
  console.error('Could not find renderEducatorView boundaries');
  Deno.exit(1);
}

const newEducatorView = `function renderEducatorView() {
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
    }\n\n    `;

html = html.slice(0, startIdx) + newEducatorView + html.slice(endIdx);
Deno.writeTextFileSync(filePath, html);
console.log('Successfully patched renderEducatorView');
