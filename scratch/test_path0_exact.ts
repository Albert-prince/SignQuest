const svgText = await Deno.readTextFile('SignQuest/assets/Asl_alphabet_gallaudet.svg');

// Match letter groups
const regex = /<g\s+style="stroke-width:0\.91830212"[\s\S]*?id="([^"]+)">([\s\S]*?)<\/g>\s*(?=<g|<\/g>)/g;
let m;
const list = [];

function getPath0Bounds(content) {
  // Path 0 has fill:#ffb380
  const p0Match = content.match(/<path[\s\S]*?style="[^"]*fill:#ffb380[^"]*"[\s\S]*?d="([\s\S]*?)"/);
  if (!p0Match) return null;
  const d = p0Match[1];
  
  // Parse commands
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
  
  const b = getPath0Bounds(content);
  list.push({ letter, gId, b });
}

list.sort((a, b) => a.letter.localeCompare(b.letter));
for (const it of list) {
  if (!it.b) continue;
  const w = it.b.maxX - it.b.minX;
  const h = it.b.maxY - it.b.minY;
  const cx = (it.b.minX + it.b.maxX) / 2;
  const cy = (it.b.minY + it.b.maxY) / 2;
  console.log(`${it.letter}: X=[${it.b.minX.toFixed(2)}, ${it.b.maxX.toFixed(2)}] (w=${w.toFixed(2)}), Y=[${it.b.minY.toFixed(2)}, ${it.b.maxY.toFixed(2)}] (h=${h.toFixed(2)}), center=(${cx.toFixed(2)}, ${cy.toFixed(2)})`);
}
