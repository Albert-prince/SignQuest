const svgText = await Deno.readTextFile('SignQuest/assets/Asl_alphabet_gallaudet.svg');

// Look for groups with a text element inside
const groupMatches = svgText.match(/<g\s+style="stroke-width:0\.91830212"[\s\S]*?id="([^"]+)">([\s\S]*?)<\/g>\s*(?=<g|<\/g>)/g) || [];
console.log('Total group matches:', groupMatches.length);

const items = [];
const regex = /<g\s+style="stroke-width:0\.91830212"[\s\S]*?id="([^"]+)">([\s\S]*?)<\/g>/;

for (const raw of groupMatches) {
  const m = raw.match(regex);
  if (!m) continue;
  const id = m[1];
  const content = m[2];
  const textM = content.match(/<tspan[^>]*>([a-z0-9])<\/tspan>/i);
  const letter = textM ? textM[1] : '?';
  
  // Extract text element x, y
  const textEl = content.match(/<text[^>]*x="([^"]+)"[^>]*y="([^"]+)"/);
  const tx = textEl ? parseFloat(textEl[1]) : 0;
  const ty = textEl ? parseFloat(textEl[2]) : 0;
  
  items.push({ id, letter, tx, ty, rawLength: raw.length });
}

console.log('Parsed items:');
items.forEach(it => {
  console.log(`${it.letter} (${it.id}): text at (${it.tx}, ${it.ty})`);
});
