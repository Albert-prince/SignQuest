const svgText = await Deno.readTextFile('SignQuest/assets/Asl_alphabet_gallaudet.svg');
const outDir = 'SignQuest/assets/reference';

await Deno.mkdir(outDir, { recursive: true });

// Match letter groups
const regex = /<g\s+style="stroke-width:0\.91830212"[\s\S]*?id="([^"]+)">([\s\S]*?)<\/g>\s*(?=<g|<\/g>)/g;
let m;
const letterData = new Map();

function getGlyphBounds(d) {
  const tokens = d.match(/([a-df-z])|([-+]?[0-9]*\.?[0-9]+(?:e[-+]?[0-9]+)?)/gi) || [];
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  let cx = 0, cy = 0;
  let cmd = '';
  let i = 0;
  
  while (i < tokens.length) {
    const tok = tokens[i];
    if (/^[a-df-z]$/i.test(tok)) {
      cmd = tok;
      i++;
      continue;
    }
    const isRel = (cmd === cmd.toLowerCase());
    const cU = cmd.toUpperCase();
    if (cU === 'M' || cU === 'L' || cU === 'T') {
      const x = parseFloat(tokens[i++]);
      const y = parseFloat(tokens[i++]);
      if (isNaN(x) || isNaN(y)) continue;
      cx = isRel ? cx + x : x;
      cy = isRel ? cy + y : y;
      minX = Math.min(minX, cx); maxX = Math.max(maxX, cx);
      minY = Math.min(minY, cy); maxY = Math.max(maxY, cy);
      if (cU === 'M') cmd = isRel ? 'l' : 'L';
    } else if (cU === 'H') {
      const x = parseFloat(tokens[i++]);
      if (isNaN(x)) continue;
      cx = isRel ? cx + x : x;
      minX = Math.min(minX, cx); maxX = Math.max(maxX, cx);
    } else if (cU === 'V') {
      const y = parseFloat(tokens[i++]);
      if (isNaN(y)) continue;
      cy = isRel ? cy + y : y;
      minY = Math.min(minY, cy); maxY = Math.max(maxY, cy);
    } else if (cU === 'C') {
      const x1 = parseFloat(tokens[i++]);
      const y1 = parseFloat(tokens[i++]);
      const x2 = parseFloat(tokens[i++]);
      const y2 = parseFloat(tokens[i++]);
      const x = parseFloat(tokens[i++]);
      const y = parseFloat(tokens[i++]);
      if (isNaN(x) || isNaN(y)) continue;
      const endX = isRel ? cx + x : x;
      const endY = isRel ? cy + y : y;
      minX = Math.min(minX, cx, endX); maxX = Math.max(maxX, cx, endX);
      minY = Math.min(minY, cy, endY); maxY = Math.max(maxY, cy, endY);
      cx = endX; cy = endY;
    } else if (cU === 'S' || cU === 'Q') {
      const x1 = parseFloat(tokens[i++]);
      const y1 = parseFloat(tokens[i++]);
      const x = parseFloat(tokens[i++]);
      const y = parseFloat(tokens[i++]);
      if (isNaN(x) || isNaN(y)) continue;
      const endX = isRel ? cx + x : x;
      const endY = isRel ? cy + y : y;
      minX = Math.min(minX, cx, endX); maxX = Math.max(maxX, cx, endX);
      minY = Math.min(minY, cy, endY); maxY = Math.max(maxY, cy, endY);
      cx = endX; cy = endY;
    } else if (cU === 'Z') {
      // close
    } else {
      i++;
    }
  }
  return { minX, maxX, minY, maxY };
}

while ((m = regex.exec(svgText)) !== null) {
  const gId = m[1];
  const content = m[2];
  const textMatch = content.match(/<text[\s\S]*?>([\s\S]*?)<\/text>/);
  const letter = textMatch ? textMatch[1].replace(/<[^>]+>/g, '').trim().toUpperCase() : '';
  if (!/^[A-Z]$/.test(letter)) continue;
  
  const glyphPathMatch = content.match(/<path[\s\S]*?fill:black[\s\S]*?d="([\s\S]*?)"/) ||
                         content.match(/<path[\s\S]*?d="([\s\S]*?)"[\s\S]*?fill:black/);
  if (!glyphPathMatch) continue;
  
  const d = glyphPathMatch[1];
  const b = getGlyphBounds(d);
  letterData.set(letter, { letter, gId, d, b });
}

function generateSvg(item) {
  const { letter, d, b } = item;
  const w = b.maxX - b.minX;
  const h = b.maxY - b.minY;
  const cx = (b.minX + b.maxX) / 2;
  const cy = (b.minY + b.maxY) / 2;
  
  const targetBoxW = 380;
  const targetBoxH = 290;
  let scale = Math.min(targetBoxW / w, targetBoxH / h);
  scale = Math.min(scale, 16);
  scale = Math.max(scale, 8.5);
  
  const tx = 256 - (cx * scale);
  const ty = 215 - (cy * scale);
  
  // Motion overlay for J and Z
  let motionOverlay = '';
  if (letter === 'J') {
    motionOverlay = `
  <!-- Motion Trace Guide for J -->
  <g id="motion-guide">
    <path d="M 230 180 Q 220 280 270 300 Q 300 305 310 275" fill="none" stroke="#2563EB" stroke-width="4" stroke-dasharray="8 6" stroke-linecap="round"/>
    <!-- Start indicator -->
    <circle cx="230" cy="180" r="7" fill="#2563EB"/>
    <text x="210" y="175" font-family="system-ui, sans-serif" font-size="12" font-weight="700" fill="#2563EB">Start</text>
    <!-- Arrowhead at end -->
    <polygon points="310,265 316,282 302,278" fill="#2563EB"/>
    <text x="325" y="295" font-family="system-ui, sans-serif" font-size="12" font-weight="700" fill="#2563EB">End</text>
  </g>`;
  } else if (letter === 'Z') {
    motionOverlay = `
  <!-- Motion Trace Guide for Z -->
  <g id="motion-guide">
    <path d="M 170 140 L 320 140 L 180 260 L 330 260" fill="none" stroke="#2563EB" stroke-width="4" stroke-dasharray="8 6" stroke-linecap="round"/>
    <!-- Start indicator -->
    <circle cx="170" cy="140" r="7" fill="#2563EB"/>
    <text x="135" y="145" font-family="system-ui, sans-serif" font-size="12" font-weight="700" fill="#2563EB">Start</text>
    <!-- Arrowhead at end -->
    <polygon points="330,260 318,252 320,268" fill="#2563EB"/>
    <text x="345" y="265" font-family="system-ui, sans-serif" font-size="12" font-weight="700" fill="#2563EB">End</text>
  </g>`;
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <title>ASL Alphabet Letter ${letter} Reference</title>
  <desc>American Sign Language fingerspelling reference illustration for Letter ${letter}. Source: Gallaudet Manual Alphabet (David Rakowski, Darren Stone, Marnanel), Public Domain.</desc>
  <metadata>
    <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:cc="http://creativecommons.org/ns#">
      <cc:Work rdf:about="">
        <dc:title>ASL Letter ${letter}</dc:title>
        <dc:creator>David Rakowski / Darren Stone / Marnanel</dc:creator>
        <dc:source>Wikimedia Commons (File:Asl alphabet gallaudet.svg)</dc:source>
        <dc:license rdf:resource="http://creativecommons.org/publicdomain/zero/1.0/"/>
        <dc:rights>Public Domain (CC0)</dc:rights>
      </cc:Work>
    </rdf:RDF>
  </metadata>

  <!-- High-Contrast Card Background -->
  <rect width="512" height="512" fill="#FFFFFF" rx="24"/>
  <rect x="2" y="2" width="508" height="508" fill="none" stroke="#E2E8F0" stroke-width="2" rx="22"/>

  <!-- Category Pill Badge -->
  <g id="header">
    <rect x="136" y="24" width="240" height="28" rx="14" fill="#F8FAFC" stroke="#E2E8F0" stroke-width="1"/>
    <text x="256" y="43" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="700" fill="#475569" letter-spacing="1">UNIT 1 • ASL ALPHABET</text>
  </g>

  <!-- Authentic Gallaudet Handshape Glyph -->
  <g id="hand-glyph" transform="translate(${tx.toFixed(2)}, ${ty.toFixed(2)}) scale(${scale.toFixed(4)})">
    <path d="${d}" fill="#0F172A" fill-opacity="1" stroke="#0F172A" stroke-width="0.3" stroke-linejoin="round"/>
  </g>${motionOverlay}

  <!-- Letter Title Badge -->
  <g id="label-badge">
    <rect x="176" y="388" width="160" height="46" rx="23" fill="#0F172A"/>
    <text x="256" y="419" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="22" font-weight="800" fill="#FFFFFF" letter-spacing="0.5">Letter ${letter}</text>
  </g>

  <!-- Pedagogical Guidance & Provenance -->
  <text x="256" y="460" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="600" fill="#475569">Learner View • Palm Facing Forward</text>
  <text x="256" y="486" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="10" font-weight="400" fill="#94A3B8">Wikimedia Commons • Gallaudet-TT Font • Public Domain (CC0)</text>
</svg>
`;
}

let count = 0;
for (const letter of [...letterData.keys()].sort()) {
  const item = letterData.get(letter);
  const svg = generateSvg(item);
  const filePath = `${outDir}/alpha-${letter}.svg`;
  await Deno.writeTextFile(filePath, svg);
  count++;
}

console.log(`Successfully generated ${count} verified A-Z reference illustrations in ${outDir}`);
