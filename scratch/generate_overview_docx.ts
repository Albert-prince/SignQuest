// Generates a valid Word (.docx) document and matching Markdown file
// covering SignQuest's codebase/languages and HCI evaluation.

const encoder = new TextEncoder();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc ^= bytes[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function createZip(files: { name: string; data: Uint8Array }[]): Uint8Array {
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const file of files) {
    const nameBytes = encoder.encode(file.name);
    const crc = crc32(file.data);
    const size = file.data.length;

    const local = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true); // UTF-8
    lv.setUint16(8, 0, true); // store
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    local.set(nameBytes, 30);

    localParts.push(local, file.data);

    const central = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(central.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    central.set(nameBytes, 46);

    centralParts.push(central);
    offset += local.length + size;
  }

  let centralSize = 0;
  for (const c of centralParts) centralSize += c.length;

  const end = new Uint8Array(22);
  const ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const totalSize = offset + centralSize + end.length;
  const out = new Uint8Array(totalSize);
  let pos = 0;
  for (const p of localParts) { out.set(p, pos); pos += p.length; }
  for (const c of centralParts) { out.set(c, pos); pos += c.length; }
  out.set(end, pos);
  return out;
}

function escXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

type DocBlock =
  | { type: "title"; text: string }
  | { type: "subtitle"; text: string }
  | { type: "h1"; text: string }
  | { type: "h2"; text: string }
  | { type: "p"; text: string }
  | { type: "bullet"; label?: string; text: string }
  | { type: "table"; headers: string[]; rows: string[][] };

const blocks: DocBlock[] = [
  { type: "title", text: "SignQuest — Technical Architecture & HCI Evaluation" },
  { type: "subtitle", text: "Overview of Languages, Code Modules, Machine Learning Pipeline, and Human-Computer Interaction Assessment" },

  { type: "h1", text: "1. Project Overview" },
  {
    type: "p",
    text: "SignQuest is an educational, kid-friendly web application for learning American Sign Language (ASL) using on-device webcam hand tracking. The learner curriculum covers 36 signs across 2 units: Unit 01 (Alphabet A–Z, 26 signs) and Unit 02 (Digits 0–9, 10 signs), supported by 3 adult/developer recognition control classes (SPACE, DELETE, NOTHING). All camera processing and profile data stay locally in the user's browser."
  },

  { type: "h1", text: "2. Languages, Technologies, and What Each Code Module Does" },
  {
    type: "table",
    headers: ["Language / Tech", "Key Files", "Purpose in SignQuest"],
    rows: [
      [
        "HTML5",
        "index.html, app.html, reference_gallery.html",
        "Defines semantic page structure, WCAG 2.2 AA landmarks (banner, main, dialog), ARIA live regions, the kid-friendly sign-in/sign-up entry page, and the multi-view learning app (Home, Practice, Map, Drills, Educator/Parent/Dev portals)."
      ],
      [
        "CSS3 & Tailwind CSS",
        "index.html, app.html (<style> + Tailwind CDN)",
        "Provides responsive mobile/desktop layout, the kid-friendly sky/indigo/amber theme, tactile button states, keyframe animations (wave-bob, card-enter, dot-pop, shake), High Contrast mode (html.hc-mode), text scaling (--text-scale), dyslexia-friendly font mode (html.font-dyslexia), and prefers-reduced-motion support."
      ],
      [
        "JavaScript (ES6+)",
        "auth.js, app.html (<script>), models/digits/features.js, models/digits/digit_classifier.js",
        "Powers local-first IndexedDB storage (SignQuestDB), Web Crypto PBKDF2-SHA256 PIN hashing, sessionStorage auth routing, real-time MediaPipe tracking loop (startTrackingPump), geometric landmark classification, lazy-loaded digits MLP inference, 800ms dwell hold scoring, Web Audio API feedback (SoundEngine), and role-based DOM gating."
      ],
      [
        "TypeScript (Deno)",
        "ml/digits/*.ts, scratch/*.ts",
        "Used offline for extracting 21-landmark features from the Sign Language Digits dataset (extract_landmarks.ts), training/evaluating the digits MLP classifier (train_and_eval.ts), extracting Public Domain SVG cards from Asl_alphabet_gallaudet.svg, and running automated verification suites."
      ],
      [
        "SVG (Scalable Vector Graphics)",
        "assets/Asl_alphabet_gallaudet.svg, assets/reference/alpha-[A-Z].svg, assets/reference/num-[0-9].svg",
        "Delivers crisp, resolution-independent 512x512 handshape reference illustrations for all 36 learner signs, plus decorative UI icons and background accents."
      ],
      [
        "JSON & Markdown",
        "models/digits/digits_mlp_v1.json, assets/reference/manifest.json, docs/model-card.md",
        "Stores trained neural network weights, sign asset metadata/licenses, and model documentation."
      ],
      [
        "Netlify Config & Shell",
        "_redirects, scripts/process_videos.ps1, scripts/process_videos.sh",
        "Configures clean /signin and /app routes on Netlify without breaking static assets, and provides media-processing helper scripts."
      ]
    ]
  },

  { type: "h2", text: "2.1 Core Application Modules" },
  { type: "bullet", label: "Entry & Authentication (index.html + auth.js): ", text: "Provides avatar + name profile cards, a 4-digit PIN keypad (touch + keyboard), an optional username & passcode form, profile creation with age-band guidance, adult-assisted Forgot PIN recovery, 5-attempt lockout, and Guest mode." },
  { type: "bullet", label: "Main Learning Workspace (app.html): ", text: "Hosts Home, Practice (live camera + handshape guide + dwell hold), Map (2 units / 36 signs), Drills (Photo Match, Handshape Clue, Review Mistakes), and adult-gated Educator, Parent, and Dataset Dev views." },
  { type: "bullet", label: "Hand Tracking & Sign Recognition: ", text: "MediaPipe Hands extracts 21 3D hand landmarks in-browser. Alphabet signs use normalized geometric rules (evaluateLandmarkPose); Digits 0–9 route to the lazy-loaded MLP classifier (SignQuestDigitClassifier) trained on normalized landmarks." },

  { type: "h1", text: "3. Human-Computer Interaction (HCI) Evaluation" },
  {
    type: "p",
    text: "The interface was evaluated against established HCI heuristics (Nielsen's 10 Usability Heuristics, Shneiderman's Eight Golden Rules, and WCAG 2.2 AA accessibility guidelines) with a focus on young learners (ages 6–14), educators, and parents."
  },
  {
    type: "table",
    headers: ["HCI Characteristic", "Implementation in SignQuest", "Evaluation & Rating"],
    rows: [
      [
        "Visibility of System Status",
        "Live confidence bar, predicted sign badge, triple-redundant status pill (color + icon + text), 0.8s circular dwell timer ring, lighting/camera status dot, and header star/mastery counters.",
        "Strong — learners receive continuous, non-punitive feedback during camera holds and drills."
      ],
      [
        "Match Between System & Real World",
        "Plain-language copy (no ML/engineering jargon in learner views), mirrored self-view camera matching a mirror, and clear Gallaudet illustrations paired with finger/palm descriptions.",
        "Strong — concrete visual and spatial cues align with how children imitate handshapes."
      ],
      [
        "User Control & Freedom",
        "Back/Next sign controls, Quick Jump sign finder, Practice-without-Camera toggle, Clear/Backspace/Escape on the PIN pad, and Switch Profile / Sign out buttons.",
        "Strong — learners can exit modals, switch signs, or practice without a camera at any time."
      ],
      [
        "Consistency & Standards",
        "Single source of truth for curriculum counts (2 units, 36 signs), unified kid-friendly sky/indigo/amber palette across sign-in and main app, and >=44px touch targets (target-hit).",
        "Strong — predictable navigation and visual hierarchy across desktop and mobile widths."
      ],
      [
        "Error Prevention & Recovery",
        "4-digit PIN confirmation on signup, 5-attempt lockout timer, adult-assisted PIN reset (without child email), onerror image fallback, and tailored camera permission/missing-device recovery guides.",
        "Strong — prevents accidental lockouts and guides users out of webcam permission blocks."
      ],
      [
        "Recognition Rather Than Recall",
        "Visual avatar + name cards on sign-in, side-by-side reference illustrations in Practice, inline '?' help buttons on every screen, and an interactive Quick Tour.",
        "Strong — young learners do not need to memorize usernames, commands, or sign names."
      ],
      [
        "Flexibility & Efficiency of Use",
        "Physical keyboard support for PIN entry (digits, arrows, Backspace, Escape), optional username + passcode sign-in, and Quick Jump search.",
        "Good — supports both touch-first children and keyboard/screen-reader users."
      ],
      [
        "Accessibility & Inclusivity (WCAG 2.2 AA)",
        "High Contrast mode, Text Size scaling (0.9x–1.4x), on-demand OpenDyslexic font, prefers-reduced-motion support, visual sound captions for Deaf/Hard-of-Hearing learners, and skip-to-main link.",
        "Strong — directly addresses visual, motor, cognitive, and Deaf/HoH accessibility needs."
      ],
      [
        "Privacy, Safety & Child Trust",
        "100% local camera processing, zero email/phone collection, local IndexedDB storage with export/delete controls, and DOM-level gating of Educator/Parent/Dev tools.",
        "Strong — minimizes data exposure and keeps adult/developer tools unreachable to children."
      ]
    ]
  },

  { type: "h2", text: "3.1 Identified Limitations & Recommendations" },
  { type: "bullet", label: "Cross-Device Sync: ", text: "Because profiles live strictly in browser IndexedDB for privacy, progress does not follow a learner across different computers unless exported." },
  { type: "bullet", label: "Dynamic Motion Signs: ", text: "Static landmark frames handle static letters and digits 0–9 accurately, while dynamic motion letters (J, Z) cannot be fully verified by single-frame geometry alone." },
  { type: "bullet", label: "Empirical User Testing: ", text: "Automated syntax, routing, and model accuracy checks pass; live classroom usability testing with target-age children (6–11) is recommended to validate dwell timing (800ms) and hint readability." }
];

// Build word/document.xml
function renderParagraph(text: string, style?: string, boldPrefix?: string): string {
  const pPr = style ? `<w:pPr><w:pStyle w:val="${style}"/></w:pPr>` : `<w:pPr><w:spacing w:after="120" w:line="276" w:lineRule="auto"/></w:pPr>`;
  let runs = "";
  if (boldPrefix) {
    runs += `<w:r><w:rPr><w:b/></w:rPr><w:t xml:space="preserve">${escXml(boldPrefix)}</w:t></w:r>`;
  }
  runs += `<w:r><w:t xml:space="preserve">${escXml(text)}</w:t></w:r>`;
  return `<w:p>${pPr}${runs}</w:p>`;
}

function renderBullet(text: string, label?: string): string {
  const pPr = `<w:pPr><w:ind w:left="420" w:hanging="220"/><w:spacing w:after="80" w:line="264" w:lineRule="auto"/></w:pPr>`;
  let runs = `<w:r><w:t xml:space="preserve">• </w:t></w:r>`;
  if (label) {
    runs += `<w:r><w:rPr><w:b/></w:rPr><w:t xml:space="preserve">${escXml(label)}</w:t></w:r>`;
  }
  runs += `<w:r><w:t xml:space="preserve">${escXml(text)}</w:t></w:r>`;
  return `<w:p>${pPr}${runs}</w:p>`;
}

function renderTable(headers: string[], rows: string[][]): string {
  const tblPr = `
    <w:tblPr>
      <w:tblW w:w="9360" w:type="dxa"/>
      <w:tblBorders>
        <w:top w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/>
        <w:left w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/>
        <w:bottom w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/>
        <w:right w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/>
        <w:insideH w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/>
        <w:insideV w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/>
      </w:tblBorders>
      <w:tblCellMar>
        <w:top w:w="90" w:type="dxa"/>
        <w:left w:w="120" w:type="dxa"/>
        <w:bottom w:w="90" w:type="dxa"/>
        <w:right w:w="120" w:type="dxa"/>
      </w:tblCellMar>
    </w:tblPr>`;

  const colW = Math.floor(9360 / headers.length);
  const grid = `<w:tblGrid>${headers.map(() => `<w:gridCol w:w="${colW}"/>`).join("")}</w:tblGrid>`;

  const headerRow = `<w:tr>${headers.map(h => `
    <w:tc>
      <w:tcPr><w:tcW w:w="${colW}" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="E0F2FE"/></w:tcPr>
      <w:p><w:pPr><w:spacing w:after="40"/></w:pPr><w:r><w:rPr><w:b/><w:color w:val="0F172A"/><w:sz w:val="20"/></w:rPr><w:t xml:space="preserve">${escXml(h)}</w:t></w:r></w:p>
    </w:tc>`).join("")}</w:tr>`;

  const bodyRows = rows.map((r, idx) => {
    const fill = idx % 2 === 1 ? "F8FAFC" : "FFFFFF";
    return `<w:tr>${r.map((cell, ci) => `
      <w:tc>
        <w:tcPr><w:tcW w:w="${colW}" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="${fill}"/></w:tcPr>
        <w:p><w:pPr><w:spacing w:after="40"/></w:pPr><w:r><w:rPr>${ci === 0 ? "<w:b/>" : ""}<w:sz w:val="19"/></w:rPr><w:t xml:space="preserve">${escXml(cell)}</w:t></w:r></w:p>
      </w:tc>`).join("")}</w:tr>`;
  }).join("");

  return `<w:tbl>${tblPr}${grid}${headerRow}${bodyRows}</w:tbl><w:p><w:pPr><w:spacing w:after="120"/></w:pPr></w:p>`;
}

const bodyXml = blocks.map(b => {
  switch (b.type) {
    case "title": return renderParagraph(b.text, "Title");
    case "subtitle": return renderParagraph(b.text, "Subtitle");
    case "h1": return renderParagraph(b.text, "Heading1");
    case "h2": return renderParagraph(b.text, "Heading2");
    case "p": return renderParagraph(b.text);
    case "bullet": return renderBullet(b.text, b.label);
    case "table": return renderTable(b.headers, b.rows);
  }
}).join("\n");

const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    ${bodyXml}
    <w:sectPr>
      <w:pgSz w:w="12240" w:h="15840"/>
      <w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/>
    </w:sectPr>
  </w:body>
</w:document>`;

const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault>
      <w:rPr>
        <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>
        <w:sz w:val="22"/>
        <w:color w:val="1E293B"/>
      </w:rPr>
    </w:rPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:styleId="Title">
    <w:name w:val="Title"/>
    <w:pPr><w:spacing w:after="80"/></w:pPr>
    <w:rPr><w:b/><w:sz w:val="44"/><w:color w:val="0369A1"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Subtitle">
    <w:name w:val="Subtitle"/>
    <w:pPr><w:spacing w:after="240"/></w:pPr>
    <w:rPr><w:i/><w:sz w:val="22"/><w:color w:val="475569"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading1">
    <w:name w:val="Heading 1"/>
    <w:pPr><w:spacing w:before="240" w:after="100"/><w:keepNext/></w:pPr>
    <w:rPr><w:b/><w:sz w:val="30"/><w:color w:val="0F172A"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading2">
    <w:name w:val="Heading 2"/>
    <w:pPr><w:spacing w:before="180" w:after="80"/><w:keepNext/></w:pPr>
    <w:rPr><w:b/><w:sz w:val="25"/><w:color w:val="1D4ED8"/></w:rPr>
  </w:style>
</w:styles>`;

const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
</Types>`;

const relsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

const docRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

const zipBytes = createZip([
  { name: "[Content_Types].xml", data: encoder.encode(contentTypesXml) },
  { name: "_rels/.rels", data: encoder.encode(relsXml) },
  { name: "word/_rels/document.xml.rels", data: encoder.encode(docRelsXml) },
  { name: "word/styles.xml", data: encoder.encode(stylesXml) },
  { name: "word/document.xml", data: encoder.encode(documentXml) }
]);

const docxPath = "C:/duoling/SignQuest/docs/SignQuest_Technical_and_HCI_Overview.docx";
await Deno.writeFile(docxPath, zipBytes);
console.log(`Wrote ${docxPath} (${zipBytes.length} bytes)`);
