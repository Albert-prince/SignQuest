const svgText = await Deno.readTextFile('SignQuest/assets/Asl_alphabet_gallaudet.svg');

// Match each group inside layer2
const regex = /<g\s+style="stroke-width:0\.91830212"[\s\S]*?id="([^"]+)">([\s\S]*?)<\/g>\s*(?=<g|<\/g>)/g;
let m;
const letters = [];

// Helper to roughly get bounding box from path d string
function getPathBounds(d) {
  // Extract all numbers
  const nums = d.match(/[-+]?[0-9]*\.?[0-9]+(?:[eE][-+]?[0-9]+)?/g);
  if (!nums || nums.length < 2) return null;
  // d has commands like m x,y c dx,dy ...
  // A simple approximation is collecting coordinate pairs
  // Or we can parse svg path commands
  return nums.length;
}

while ((m = regex.exec(svgText)) !== null) {
  const gId = m[1];
  const content = m[2];
  const textMatch = content.match(/<text[\s\S]*?>([\s\S]*?)<\/text>/);
  const letter = textMatch ? textMatch[1].replace(/<[^>]+>/g, '').trim() : '';
  
  // Extract the text x, y
  const textXMatch = content.match(/x="([^"]+)"/);
  const textYMatch = content.match(/y="([^"]+)"/);
  const tx = textXMatch ? parseFloat(textXMatch[1]) : 0;
  const ty = textYMatch ? parseFloat(textYMatch[1]) : 0;
  
  // Extract paths
  const paths = [...content.matchAll(/<path[\s\S]*?d="([^"]+)"[\s\S]*?\/>/g)].map(x => x[0]);
  
  letters.push({ gId, letter, tx, ty, pathCount: paths.length, paths, content });
}

console.log('Total letters parsed:', letters.length);
letters.filter(l => /^[a-z]$/i.test(l.letter)).forEach(l => {
  console.log(`Letter ${l.letter.toUpperCase()} (${l.gId}): text at (${l.tx.toFixed(2)}, ${l.ty.toFixed(2)})`);
});
