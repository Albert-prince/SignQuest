let readme = await Deno.readTextFile('SignQuest/README.md');

const section14 = `
---

## 14. Reference Asset Replacement & Pedagogical Quality Standards (Task 9)

### 14.1 Zero Distorted Hands Policy & Asset Archiving
- **Archiving of Synthesized Graphics**: In accordance with the pedagogical principle that a distorted picture is worse than no picture for a learner, all previous AI/code-synthesized illustrations have been permanently retired from the active UI and moved to \`assets/reference_archive/\`.
- **Strict Verification Filter**: The learner practice studio and curriculum map only load reference images that have \`status === "verified"\` in \`assets/reference/manifest.json\`.
- **Clean "Picture Coming Soon" Placeholders**: Any sign lacking a verified image displays a structured placeholder card showing the sign title, anatomical handshape description, a polite *"Picture coming soon"* notification, and video playback whenever a motion clip is available.

### 14.2 Wikimedia Commons Gallaudet Manual Alphabet (A–Z)
- **Authentic Vectors**: All 26 letters of the ASL Manual Alphabet (A through Z) have been extracted from the authentic Gallaudet manual alphabet vector chart (\`Asl alphabet gallaudet.svg\` on Wikimedia Commons).
- **Attribution & Public Domain Licensing**:
  - Original font design by David Rakowski (1991).
  - Vectorized and formatted by Darren Stone and Marnanel on Wikimedia Commons.
  - License: Public Domain (\`CC0-1.0 Universal\`).
- **Standardized 512x512 Canvas**: Each letter is formatted into a square 512x512 SVG with generous margins, a clean high-contrast card background, pedagogical category headers, and clear title badges.
- **Directional Motion Guidance**: Motion letters (J and Z) include vector motion paths with explicit Start indicators and directional arrowheads.

### 14.3 Incoming Reference Asset Ingestion Pipeline
- **Drop Folder**: External team assets, hand drawings, and studio photographs can be dropped directly into \`assets/reference_incoming/\`.
- **Automated Registration**:
  \`\`\`bash
  deno run --allow-read --allow-write SignQuest/scratch/ingest_incoming.ts
  \`\`\`
  Matches filenames to sign IDs or sign glosses, normalizes them into \`assets/reference/[signId].[ext]\`, and registers them into \`manifest.json\` under status \`needs_review\`.

### 14.4 Quality Review Gallery Overhaul (\`reference_gallery.html\`)
- **Unreviewed Default Baseline**: Every sign starts as **Unreviewed (0 approved, 0 flagged, 89 unreviewed)** to enforce genuine human pedagogical auditing.
- **Deliberate Actions**: Approvals require individual per-sign review clicks. "Approve All" requires explicit modal confirmation.
- **Distortion Flagging & Notes**: Each card features a *"Flag as Wrong/Distorted"* button and an inline notes field for recording anatomical flaws (e.g. thumb angle or joint tucking).
- **Lookalike Group Highlighting**: Special alert banners highlight high-confusion minimal pairs:
  - \`A / S / T / N / M\`: Thumb placement and tucking across closed fists.
  - \`U / V / R\`: Index and middle finger separation, crossing, or parallel extension.
  - \`K / P\`: V-hand with thumb touching middle knuckle (upright vs downward).
  - \`G / H\`: Index vs index+middle horizontal pointing.
  - \`6 / W\`: 3-finger extension with pinky vs thumb tuck.
  - \`9 / F\`: Index-thumb circular contact vs 3 outer fingers.
- **Data Export**: Decisions and reviewer notes can be exported as \`signquest_reference_review_approvals.json\`.

### 14.5 Mandatory Human Pedagogical Review Notice
> [!IMPORTANT]
> **Human ASL Signer Verification Required**: While the manual alphabet vectors have been verified against MediaPipe landmark geometric definitions, **fluent ASL signers or Deaf educators must review and verify all reference imagery, video clips, and motion cues prior to public release**.
`;

readme += section14;
await Deno.writeTextFile('SignQuest/README.md', readme);
console.log('Successfully appended Section 14 to SignQuest/README.md');
