const svgText = await Deno.readTextFile('SignQuest/assets/Asl_alphabet_gallaudet.svg');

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

console.log('Verifying all 26 letter bounds in 512x512 canvas:');
const issues = [];
const sortedLetters = [...letterData.keys()].sort();

for (const letChar of sortedLetters) {
  const { letter, b } = letterData.get(letChar);
  const w = b.maxX - b.minX;
  const h = b.maxY - b.minY;
  const cx = (b.minX + b.maxX) / 2;
  const cy = (b.minY + b.maxY) / 2;
  
  // Available height: from y=65 (below header) to y=375 (above label) = 310px.
  // Available width: from x=40 to x=472 = 432px.
  const targetBoxW = 380;
  const targetBoxH = 290;
  
  let scale = Math.min(targetBoxW / w, targetBoxH / h);
  scale = Math.min(scale, 16);
  scale = Math.max(scale, 8.5);
  
  const tx = 256 - (cx * scale);
  const ty = 215 - (cy * scale);
  
  const renderMinX = tx + (b.minX * scale);
  const renderMaxX = tx + (b.maxX * scale);
  const renderMinY = ty + (b.minY * scale);
  const renderMaxY = ty + (b.maxY * scale);
  
  const fitsX = renderMinX >= 10 && renderMaxX <= 502;
  const fitsY = renderMinY >= 55 && renderMaxY <= 385;
  
  console.log(`${letter}: X=[${renderMinX.toFixed(1)}, ${renderMaxX.toFixed(1)}] Y=[${renderMinY.toFixed(1)}, ${renderMaxY.toFixed(1)}] scale=${scale.toFixed(2)} -> fitsX:${fitsX}, fitsY:${fitsY}`);
  
  if (!fitsX || !fitsY) {
    issues.push({ letter, renderMinX, renderMaxX, renderMinY, renderMaxY });
  }
}

console.log('Total issues:', issues.length);
