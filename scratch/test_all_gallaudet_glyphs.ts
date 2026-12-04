const svgText = await Deno.readTextFile('SignQuest/assets/Asl_alphabet_gallaudet.svg');

// Match letter groups
const regex = /<g\s+style="stroke-width:0\.91830212"[\s\S]*?id="([^"]+)">([\s\S]*?)<\/g>\s*(?=<g|<\/g>)/g;
let m;
const glyphs = [];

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
  
  // Find the path with fill:black or style with Gallaudet
  const glyphPathMatch = content.match(/<path[\s\S]*?fill:black[\s\S]*?d="([\s\S]*?)"/) ||
                         content.match(/<path[\s\S]*?d="([\s\S]*?)"[\s\S]*?fill:black/);
  if (!glyphPathMatch) {
    console.log(`No glyph path found for ${letter}`);
    continue;
  }
  
  const d = glyphPathMatch[1];
  const b = getGlyphBounds(d);
  
  // Also get the text x, y
  const tx = parseFloat(content.match(/x="([^"]+)"/)[1]);
  const ty = parseFloat(content.match(/y="([^"]+)"/)[1]);
  
  glyphs.push({ letter, gId, b, tx, ty, dLength: d.length });
}

glyphs.sort((a, b) => a.letter.localeCompare(b.letter));
console.log(`Found ${glyphs.length} Gallaudet glyphs:`);
for (const g of glyphs) {
  const w = g.b.maxX - g.b.minX;
  const h = g.b.maxY - g.b.minY;
  const cx = (g.b.minX + g.b.maxX) / 2;
  const cy = (g.b.minY + g.b.maxY) / 2;
  console.log(`${g.letter}: X=[${g.b.minX.toFixed(2)}, ${g.b.maxX.toFixed(2)}] (w=${w.toFixed(2)}), Y=[${g.b.minY.toFixed(2)}, ${g.b.maxY.toFixed(2)}] (h=${h.toFixed(2)}), center=(${cx.toFixed(2)}, ${cy.toFixed(2)}), text=(${g.tx.toFixed(2)}, ${g.ty.toFixed(2)})`);
}
