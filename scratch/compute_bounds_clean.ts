const svgText = await Deno.readTextFile('SignQuest/assets/Asl_alphabet_gallaudet.svg');

// Match all letter groups inside layer2
const regex = /<g\s+style="stroke-width:0\.91830212"[\s\S]*?id="([^"]+)">([\s\S]*?)<\/g>\s*(?=<g|<\/g>)/g;
let m;
const letterMap = new Map();

// Helper to extract all coordinate numbers from any path d string
function getCoordRange(dStr) {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  // dStr has commands followed by numbers
  // Matches all numbers including decimals and scientific notation
  const nums = dStr.match(/[-+]?[0-9]*\.?[0-9]+(?:e[-+]?[0-9]+)?/gi) || [];
  // For most commands (m, l, c, s, q, t), numbers come in (x, y) pairs
  // Commands like v or h have single numbers, but absolute coordinate ranges are well-approximated by scanning
  // Let's parse commands and relative deltas properly:
  const tokens = dStr.match(/([a-df-z])|([-+]?[0-9]*\.?[0-9]+(?:e[-+]?[0-9]+)?)/gi) || [];
  let cmd = '';
  let cx = 0, cy = 0;
  let i = 0;
  
  while (i < tokens.length) {
    const tok = tokens[i];
    if (/^[a-df-z]$/i.test(tok)) {
      cmd = tok;
      i++;
      continue;
    }
    
    const isRel = (cmd === cmd.toLowerCase());
    const cUpper = cmd.toUpperCase();
    
    if (cUpper === 'M' || cUpper === 'L' || cUpper === 'T') {
      const x = parseFloat(tokens[i++]);
      const y = parseFloat(tokens[i++]);
      if (isNaN(x) || isNaN(y)) continue;
      cx = isRel ? cx + x : x;
      cy = isRel ? cy + y : y;
      minX = Math.min(minX, cx); maxX = Math.max(maxX, cx);
      minY = Math.min(minY, cy); maxY = Math.max(maxY, cy);
      if (cUpper === 'M') cmd = isRel ? 'l' : 'L';
    } else if (cUpper === 'H') {
      const x = parseFloat(tokens[i++]);
      if (isNaN(x)) continue;
      cx = isRel ? cx + x : x;
      minX = Math.min(minX, cx); maxX = Math.max(maxX, cx);
    } else if (cUpper === 'V') {
      const y = parseFloat(tokens[i++]);
      if (isNaN(y)) continue;
      cy = isRel ? cy + y : y;
      minY = Math.min(minY, cy); maxY = Math.max(maxY, cy);
    } else if (cUpper === 'C') {
      const x1 = parseFloat(tokens[i++]);
      const y1 = parseFloat(tokens[i++]);
      const x2 = parseFloat(tokens[i++]);
      const y2 = parseFloat(tokens[i++]);
      const x = parseFloat(tokens[i++]);
      const y = parseFloat(tokens[i++]);
      if (isNaN(x) || isNaN(y)) continue;
      const endX = isRel ? cx + x : x;
      const endY = isRel ? cy + y : y;
      const cp1X = isRel ? cx + x1 : x1;
      const cp1Y = isRel ? cy + y1 : y1;
      const cp2X = isRel ? cx + x2 : x2;
      const cp2Y = isRel ? cy + y2 : y2;
      minX = Math.min(minX, cx, cp1X, cp2X, endX); maxX = Math.max(maxX, cx, cp1X, cp2X, endX);
      minY = Math.min(minY, cy, cp1Y, cp2Y, endY); maxY = Math.max(maxY, cy, cp1Y, cp2Y, endY);
      cx = endX; cy = endY;
    } else if (cUpper === 'S' || cUpper === 'Q') {
      const x1 = parseFloat(tokens[i++]);
      const y1 = parseFloat(tokens[i++]);
      const x = parseFloat(tokens[i++]);
      const y = parseFloat(tokens[i++]);
      if (isNaN(x) || isNaN(y)) continue;
      const endX = isRel ? cx + x : x;
      const endY = isRel ? cy + y : y;
      const cp1X = isRel ? cx + x1 : x1;
      const cp1Y = isRel ? cy + y1 : y1;
      minX = Math.min(minX, cx, cp1X, endX); maxX = Math.max(maxX, cx, cp1X, endX);
      minY = Math.min(minY, cy, cp1Y, endY); maxY = Math.max(maxY, cy, cp1Y, endY);
      cx = endX; cy = endY;
    } else if (cUpper === 'A') {
      // rx ry x-axis-rotation large-arc sweep x y
      const rx = parseFloat(tokens[i++]);
      const ry = parseFloat(tokens[i++]);
      const rot = parseFloat(tokens[i++]);
      const laf = parseFloat(tokens[i++]);
      const sf = parseFloat(tokens[i++]);
      const x = parseFloat(tokens[i++]);
      const y = parseFloat(tokens[i++]);
      if (isNaN(x) || isNaN(y)) continue;
      cx = isRel ? cx + x : x;
      cy = isRel ? cy + y : y;
      minX = Math.min(minX, cx); maxX = Math.max(maxX, cx);
      minY = Math.min(minY, cy); maxY = Math.max(maxY, cy);
    } else if (cUpper === 'Z') {
      // Close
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
  
  // Extract the d attribute of path0 and path1
  const paths = [...content.matchAll(/d="([\s\S]*?)"/g)].map(x => x[1]);
  let bMinX = Infinity, bMaxX = -Infinity, bMinY = Infinity, bMaxY = -Infinity;
  
  for (const d of paths) {
    const b = getCoordRange(d);
    bMinX = Math.min(bMinX, b.minX);
    bMaxX = Math.max(bMaxX, b.maxX);
    bMinY = Math.min(bMinY, b.minY);
    bMaxY = Math.max(bMaxY, b.maxY);
  }
  
  // Also check text
  const txM = content.match(/x="([^"]+)"/);
  const tyM = content.match(/y="([^"]+)"/);
  const tx = txM ? parseFloat(txM[1]) : (bMinX + bMaxX) / 2;
  const ty = tyM ? parseFloat(tyM[1]) : bMaxY + 5;
  
  letterMap.set(letter, {
    letter,
    gId,
    content,
    bounds: { minX: bMinX, maxX: bMaxX, minY: bMinY, maxY: bMaxY },
    textPos: { tx, ty },
    width: bMaxX - bMinX,
    height: bMaxY - bMinY,
    centerX: (bMinX + bMaxX) / 2,
    centerY: (bMinY + bMaxY) / 2
  });
}

const sorted = [...letterMap.values()].sort((a, b) => a.letter.localeCompare(b.letter));
console.log(`Parsed ${sorted.length} letters:`);
for (const s of sorted) {
  console.log(`${s.letter}: X=[${s.bounds.minX.toFixed(2)}, ${s.bounds.maxX.toFixed(2)}] (w=${s.width.toFixed(2)}), Y=[${s.bounds.minY.toFixed(2)}, ${s.bounds.maxY.toFixed(2)}] (h=${s.height.toFixed(2)}), center=(${s.centerX.toFixed(2)}, ${s.centerY.toFixed(2)}), textAt=(${s.textPos.tx.toFixed(2)}, ${s.textPos.ty.toFixed(2)})`);
}
