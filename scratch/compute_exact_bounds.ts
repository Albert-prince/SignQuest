const svgText = await Deno.readTextFile('SignQuest/assets/Asl_alphabet_gallaudet.svg');

// Match each group inside layer2
const regex = /<g\s+style="stroke-width:0\.91830212"[\s\S]*?id="([^"]+)">([\s\S]*?)<\/g>\s*(?=<g|<\/g>)/g;
let m;
const letters = [];

// Simple SVG path bounding box calculator
function parsePathBounds(d) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  let curX = 0, curY = 0;
  
  // Tokenize into commands and numbers
  const tokens = d.match(/([a-df-z])|([-+]?[0-9]*\.?[0-9]+(?:[eE][-+]?[0-9]+)?)/gi) || [];
  let cmd = '';
  let i = 0;
  
  while (i < tokens.length) {
    const tok = tokens[i];
    if (/^[a-df-z]$/i.test(tok)) {
      cmd = tok;
      i++;
    }
    
    if (cmd === 'm' || cmd === 'M') {
      const x = parseFloat(tokens[i++]);
      const y = parseFloat(tokens[i++]);
      curX = (cmd === 'm') ? curX + x : x;
      curY = (cmd === 'm') ? curY + y : y;
      minX = Math.min(minX, curX);
      maxX = Math.max(maxX, curX);
      minY = Math.min(minY, curY);
      maxY = Math.max(maxY, curY);
      // Subsequent pairs are treated as l/L
      cmd = (cmd === 'm') ? 'l' : 'L';
    } else if (cmd === 'l' || cmd === 'L') {
      const x = parseFloat(tokens[i++]);
      const y = parseFloat(tokens[i++]);
      curX = (cmd === 'l') ? curX + x : x;
      curY = (cmd === 'l') ? curY + y : y;
      minX = Math.min(minX, curX);
      maxX = Math.max(maxX, curX);
      minY = Math.min(minY, curY);
      maxY = Math.max(maxY, curY);
    } else if (cmd === 'h' || cmd === 'H') {
      const x = parseFloat(tokens[i++]);
      curX = (cmd === 'h') ? curX + x : x;
      minX = Math.min(minX, curX);
      maxX = Math.max(maxX, curX);
    } else if (cmd === 'v' || cmd === 'V') {
      const y = parseFloat(tokens[i++]);
      curY = (cmd === 'v') ? curY + y : y;
      minY = Math.min(minY, curY);
      maxY = Math.max(maxY, curY);
    } else if (cmd === 'c' || cmd === 'C') {
      const x1 = parseFloat(tokens[i++]);
      const y1 = parseFloat(tokens[i++]);
      const x2 = parseFloat(tokens[i++]);
      const y2 = parseFloat(tokens[i++]);
      const x = parseFloat(tokens[i++]);
      const y = parseFloat(tokens[i++]);
      const endX = (cmd === 'c') ? curX + x : x;
      const endY = (cmd === 'c') ? curY + y : y;
      const cp1X = (cmd === 'c') ? curX + x1 : x1;
      const cp1Y = (cmd === 'c') ? curY + y1 : y1;
      const cp2X = (cmd === 'c') ? curX + x2 : x2;
      const cp2Y = (cmd === 'c') ? curY + y2 : y2;
      minX = Math.min(minX, curX, cp1X, cp2X, endX);
      maxX = Math.max(maxX, curX, cp1X, cp2X, endX);
      minY = Math.min(minY, curY, cp1Y, cp2Y, endY);
      maxY = Math.max(maxY, curY, cp1Y, cp2Y, endY);
      curX = endX;
      curY = endY;
    } else if (cmd === 's' || cmd === 'S') {
      const x2 = parseFloat(tokens[i++]);
      const y2 = parseFloat(tokens[i++]);
      const x = parseFloat(tokens[i++]);
      const y = parseFloat(tokens[i++]);
      const endX = (cmd === 's') ? curX + x : x;
      const endY = (cmd === 's') ? curY + y : y;
      minX = Math.min(minX, curX, endX);
      maxX = Math.max(maxX, curX, endX);
      minY = Math.min(minY, curY, endY);
      maxY = Math.max(maxY, curY, endY);
      curX = endX;
      curY = endY;
    } else if (cmd === 'q' || cmd === 'Q') {
      const x1 = parseFloat(tokens[i++]);
      const y1 = parseFloat(tokens[i++]);
      const x = parseFloat(tokens[i++]);
      const y = parseFloat(tokens[i++]);
      const endX = (cmd === 'q') ? curX + x : x;
      const endY = (cmd === 'q') ? curY + y : y;
      const cp1X = (cmd === 'q') ? curX + x1 : x1;
      const cp1Y = (cmd === 'q') ? curY + y1 : y1;
      minX = Math.min(minX, curX, cp1X, endX);
      maxX = Math.max(maxX, curX, cp1X, endX);
      minY = Math.min(minY, curY, cp1Y, endY);
      maxY = Math.max(maxY, curY, cp1Y, endY);
      curX = endX;
      curY = endY;
    } else if (cmd === 't' || cmd === 'T') {
      const x = parseFloat(tokens[i++]);
      const y = parseFloat(tokens[i++]);
      const endX = (cmd === 't') ? curX + x : x;
      const endY = (cmd === 't') ? curY + y : y;
      minX = Math.min(minX, curX, endX);
      maxX = Math.max(maxX, curX, endX);
      minY = Math.min(minY, curY, endY);
      maxY = Math.max(maxY, curY, endY);
      curX = endX;
      curY = endY;
    } else if (cmd === 'z' || cmd === 'Z') {
      // close path
    } else {
      i++;
    }
  }
  return { minX, minY, maxX, maxY };
}

while ((m = regex.exec(svgText)) !== null) {
  const gId = m[1];
  const content = m[2];
  const textMatch = content.match(/<text[\s\S]*?>([\s\S]*?)<\/text>/);
  const letter = textMatch ? textMatch[1].replace(/<[^>]+>/g, '').trim().toUpperCase() : '';
  if (!/^[A-Z]$/.test(letter)) continue;
  
  const dMatches = [...content.matchAll(/d="([^"]+)"/g)].map(x => x[1]);
  let bMinX = Infinity, bMinY = Infinity, bMaxX = -Infinity, bMaxY = -Infinity;
  for (const d of dMatches) {
    const b = parsePathBounds(d);
    if (b) {
      bMinX = Math.min(bMinX, b.minX);
      bMinY = Math.min(bMinY, b.minY);
      bMaxX = Math.max(bMaxX, b.maxX);
      bMaxY = Math.max(bMaxY, b.maxY);
    }
  }
  
  letters.push({
    letter,
    gId,
    bounds: { minX: bMinX, minY: bMinY, maxX: bMaxX, maxY: bMaxY },
    width: bMaxX - bMinX,
    height: bMaxY - bMinY,
    centerX: (bMinX + bMaxX) / 2,
    centerY: (bMinY + bMaxY) / 2,
    content
  });
}

// Sort alphabetically
letters.sort((a, b) => a.letter.localeCompare(b.letter));

console.log('Parsed 26 letters:');
letters.forEach(l => {
  console.log(`${l.letter}: bounds=[${l.bounds.minX.toFixed(1)}, ${l.bounds.minY.toFixed(1)} to ${l.bounds.maxX.toFixed(1)}, ${l.bounds.maxY.toFixed(1)}], size=${l.width.toFixed(1)}x${l.height.toFixed(1)}, center=(${l.centerX.toFixed(1)}, ${l.centerY.toFixed(1)})`);
});
