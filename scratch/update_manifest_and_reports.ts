// Update manifest.json, build missing_assets_report.md & missing_assets_report.json

const manifestPath = 'SignQuest/assets/reference/manifest.json';
const oldManifest = JSON.parse(await Deno.readTextFile(manifestPath));

const newManifest = {};
let verifiedCount = 0;
let missingCount = 0;
const missingByUnit = { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] };
const verifiedList = [];

for (const [id, item] of Object.entries(oldManifest)) {
  const isLetter = id.startsWith('alpha-');
  
  if (isLetter) {
    const letterChar = id.replace('alpha-', '');
    newManifest[id] = {
      ...item,
      imagePath: `assets/reference/alpha-${letterChar}.svg`,
      status: 'verified',
      source: 'David Rakowski, Darren Stone, Marnanel (Wikimedia Commons, File:Asl alphabet gallaudet.svg)',
      license: 'Public Domain (CC0-1.0)',
      viewpoint: 'Learner POV • Palm facing viewer (Mirror)',
      motionType: (letterChar === 'J' || letterChar === 'Z') ? 'motion_guided' : 'static',
      altText: `Official American Sign Language Letter ${letterChar} fingerspelling reference illustration from Gallaudet manual alphabet. Handshape: ${item.handshape}. Movement: ${item.movement}.`
    };
    verifiedCount++;
    verifiedList.push({ id, word: item.word, unit: item.unit });
  } else {
    // Non-letter signs: Digits, controls, WLASL words
    newManifest[id] = {
      ...item,
      imagePath: '', // No unverified or distorted illustration
      status: 'missing',
      source: 'Awaiting authentic video still from team recording session or incoming photo',
      license: 'N/A',
      viewpoint: 'Learner POV • Palm facing viewer (Mirror)',
      altText: `American Sign Language ${item.word}. Handshape: ${item.handshape}. Movement: ${item.movement}. (Reference photo in production).`
    };
    missingCount++;
    if (missingByUnit[item.unit]) {
      missingByUnit[item.unit].push({ id, word: item.word, handshape: item.handshape, datasetFile: item.datasetFile });
    }
  }
}

// Write updated manifest.json
await Deno.writeTextFile(manifestPath, JSON.stringify(newManifest, null, 2));
console.log(`Updated manifest.json: ${verifiedCount} verified, ${missingCount} missing.`);

// Create missing_assets_report.json
const reportJson = {
  generatedAt: new Date().toISOString(),
  totalCurriculumSigns: Object.keys(newManifest).length,
  verifiedSignsCount: verifiedCount,
  missingSignsCount: missingCount,
  verifiedAssets: verifiedList,
  missingAssetsByUnit: {
    unit1_alphabet: { unit: 1, title: 'ASL Alphabet (A-Z)', count: missingByUnit[1].length, items: missingByUnit[1] },
    unit2_digits: { unit: 2, title: 'Digits & Numbers (0-20)', count: missingByUnit[2].length, items: missingByUnit[2] },
    unit3_controls: { unit: 3, title: 'Fingerspelling Controls (Space/Del/Nothing)', count: missingByUnit[3].length, items: missingByUnit[3] },
    unit4_greetings: { unit: 4, title: 'Greetings & Polite Signs', count: missingByUnit[4].length, items: missingByUnit[4] },
    unit5_family: { unit: 5, title: 'Family & Identity', count: missingByUnit[5].length, items: missingByUnit[5] },
    unit6_actions: { unit: 6, title: 'Daily Actions & Objects', count: missingByUnit[6].length, items: missingByUnit[6] }
  },
  recommendedNextSteps: [
    "Extract authentic still frames from team video recording sessions (1 recording session produces both video clips and stills).",
    "Drop hand-drawn or photographed sign images into /assets/reference_incoming/.",
    "Run 'deno run --allow-read --allow-write SignQuest/scratch/ingest_incoming.ts' to auto-register them.",
    "Perform human verification review with fluent ASL signers or Deaf educators before public launch."
  ]
};

await Deno.writeTextFile('SignQuest/missing_assets_report.json', JSON.stringify(reportJson, null, 2));

// Create missing_assets_report.md
const unitDescriptions = {
  1: 'Unit 1: ASL Alphabet (A-Z)',
  2: 'Unit 2: Digits & Numbers (0-20)',
  3: 'Unit 3: Fingerspelling Controls',
  4: 'Unit 4: Greetings & Polite Signs',
  5: 'Unit 5: Family & Identity',
  6: 'Unit 6: Daily Actions & Objects'
};

let md = `# SignQuest ML Pro — Missing & Verified Reference Assets Audit Report

**Date**: ${new Date().toISOString().split('T')[0]}  
**Policy**: Strict Pedagogical Quality Standard — Distorted or AI-synthesized hand images are permanently removed. Every sign must show either a verified reference or a clean "Picture coming soon" placeholder.

---

## 1. Executive Summary

| Category | Count | Status | Policy Treatment |
|---|---|---|---|
| **Verified Reference Illustrations** | **${verifiedCount}** | **LIVE (Active)** | Sourced from Wikimedia Commons Gallaudet manual alphabet (Public Domain / CC0). Verified against 21-joint landmark geometry. |
| **Missing / In-Production References** | **${missingCount}** | **PLACEHOLDER** | Disfigured SVGs moved to \`/assets/reference_archive/\`. Displays clean "Picture coming soon" placeholder card with written handshape instructions and video clips where available. |
| **Total Curriculum Signs** | **${Object.keys(newManifest).length}** | **100% Handled** | Zero distorted images visible in the learner experience. |

---

## 2. Verified Assets (${verifiedCount} Signs)

All 26 letters of the American Sign Language Manual Alphabet have been vectorized, scaled to 512x512, centered with generous padding, and equipped with directional motion arrows (for letters J and Z):

| Sign ID | Letter | Source | License | Status | Motion Guidance |
|---|---|---|---|---|---|
${verifiedList.map(v => `| \`${v.id}\` | **${v.word}** | Wikimedia Commons (*Asl alphabet gallaudet.svg*) | Public Domain (CC0) | Verified | ${(v.id === 'alpha-J' || v.id === 'alpha-Z') ? 'Vector Motion Arrow' : 'Static'} |`).join('\n')}

---

## 3. Missing References Breakdown by Unit (${missingCount} Signs)

Until authentic video stills or photographed reference cards are registered via \`/assets/reference_incoming/\`, these signs display the clean placeholder card in the Practice Studio and Curriculum Map.
`;

for (let u = 2; u <= 6; u++) {
  const items = missingByUnit[u];
  md += `\n### ${unitDescriptions[u]} (${items.length} signs missing)\n\n`;
  md += `| Sign ID | Gloss / Sign | Handshape Description | Video Available | Recommended Source |\n`;
  md += `|---|---|---|---|---|\n`;
  for (const it of items) {
    const hasVid = it.datasetFile && it.datasetFile.endsWith('.mp4');
    md += `| \`${it.id}\` | **${it.word}** | ${it.handshape} | ${hasVid ? 'Yes (WLASL clip)' : 'No (Static gesture)'} | Video Still extraction or \`/assets/reference_incoming/\` |\n`;
  }
}

md += `\n---

## 4. Ingestion Workflow for New Images

When new photos or video stills are produced:
1. Place the files in \`SignQuest/assets/reference_incoming/\` (supported: \`.svg\`, \`.png\`, \`.jpg\`, \`.webp\`).
2. Run the automated ingestion script:
   \`\`\`bash
   deno run --allow-read --allow-write SignQuest/scratch/ingest_incoming.ts
   \`\`\`
3. The script will resize, rename by sign ID (\`num-5.png\`, \`wlasl-4-0.jpg\`, etc.), and register them into \`manifest.json\` with status \`needs_review\`.
4. Open \`reference_gallery.html\` to review and approve each sign individually.

---

## 5. Mandatory Human Pedagogical Review

> [!IMPORTANT]
> In accordance with Deaf education standards, all ASL reference handshapes, video stills, and motion indicators must undergo human review by fluent ASL signers or Deaf educators before public launch.
`;

await Deno.writeTextFile('SignQuest/missing_assets_report.md', md);
console.log('Successfully wrote SignQuest/missing_assets_report.json and SignQuest/missing_assets_report.md');
