// update_readme.ts
const readmePath = 'C:/duoling/SignQuest/README.md';
let md = Deno.readTextFileSync(readmePath);

// Update Section 1 mentions of Kaggle & 89 signs
md = md.replace(
  '- **Step 2: Copy the Sign Shown** — Follow authentic Kaggle dataset photographs and anatomical diagrams.',
  '- **Step 2: Copy the Sign Shown** — Follow clear high-contrast illustrations and step-by-step motion guides.'
);

md = md.replace(
  'Breakdown of all 6 Units (89 Signs total).',
  'Breakdown of 5 Progressive Units (86 Signs total).'
);

// Add Section 8 at the end
const section8 = `

---

## 8. Pure Game Learner Experience & Dataset Tools Migration (Task 7)

To ensure SignQuest ML Pro feels like a delightful, engaging game rather than an academic dataset viewer:

### 8.1 Pure Game Navigation
- **Kaggle Library Tab Removed**: Removed from top desktop navigation and mobile bottom tab bar.
- **Hidden Developer Workspace (\`#view-dev\`)**: Dataset mapping tools, table search, Export JSON/CSV utilities, and local folder mounting have been migrated to a dedicated developer page.
- **Adult Role Gate**: Access to the developer tools requires an active Educator or Parent PIN session. Unauthenticated learners are greeted with a warm passcode prompt and cannot access raw dataset utilities.

### 8.2 Practice Studio Polish
- Replaced technical badges with friendly curriculum labels (e.g., *"Unit 01 • ASL Alphabet"*).
- Renamed *"Dataset Reference Photo"* to *"Sign Guide & Illustration"*.
- Eliminated all Kaggle filenames and dataset provenance tags from learner practice panels.

### 8.3 86-Sign Progressive Curriculum (Control Classes Hidden)
- **5 Progressive Units**:
  - **Unit 01**: ASL Alphabet (26 Signs)
  - **Unit 02**: Digits & Numbers (21 Signs)
  - **Unit 03**: Polite & Greetings (12 Signs)
  - **Unit 04**: Family & Identity (12 Signs)
  - **Unit 05**: Daily Actions & Objects (15 Signs)
- **Recognition Classes Filtered**: Internal machine learning control classes (\`SPACE\`, \`DELETE\`, \`NOTHING\`) remain active in the underlying vision classifier for letter boundary detection, but are hidden from the learner curriculum, quick-jump modal, practice studio navigation, and mastery denominators ($14/86$).
- **Drill Arena Isolation**: Drill modes draw strictly from \`LEARNER_SIGN_CATALOG\` so control tokens never appear as quiz distractors or questions.

### 8.4 Open Data & Dataset Credits Modal
- Added accessible **"About & Credits"** modal accessible from the global footer, Privacy modal, and user menu.
- Full transparent attributions for:
  - \`grassknoted/asl-alphabet\` by Akash Nagaraj (CC0 Public Domain)
  - \`ardamavi/sign-language-digits\` by Arda Mavi (ODbL License)
  - \`WLASL: Word-Level ASL\` by Dongxu Li et al. (Research & Educational Access)
  - \`Google MediaPipe Hands\` (Apache 2.0)
  - \`OpenDyslexic Font\` by Abelardo Gonzalez (SIL Open Font License)
  - \`SignQuest Vector Hand Engine\` (\`assets/reference/\`, CC0 1.0 Universal)

### 8.5 Live Pedagogical Results Modal
- Modal dynamically renders live session statistics from IndexedDB ($+10$ stars, current streak, active mastered count out of 86, and actual classifier confidence).
- Zero placeholder strings remain in the production codebase.
`;

md = md + section8;

Deno.writeTextFileSync(readmePath, md);
console.log('README.md updated successfully.');
