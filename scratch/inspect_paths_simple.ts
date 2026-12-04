const svgText = await Deno.readTextFile('SignQuest/assets/Asl_alphabet_gallaudet.svg');

// For letters A to Z, let's just extract all numbers from d="..."
// Every coordinate in d="..." has X and Y.
// In SVG paths, coordinates after commands are X, Y pairs.
const regex = /<g\s+style="stroke-width:0\.91830212"[\s\S]*?id="([^"]+)">([\s\S]*?)<\/g>\s*(?=<g|<\/g>)/g;
let m;
const letters = [];

while ((m = regex.exec(svgText)) !== null) {
  const gId = m[1];
  const content = m[2];
  const textMatch = content.match(/<text[\s\S]*?>([\s\S]*?)<\/text>/);
  const letter = textMatch ? textMatch[1].replace(/<[^>]+>/g, '').trim().toUpperCase() : '';
  if (!/^[A-Z]$/.test(letter)) continue;
  
  const textX = parseFloat(content.match(/x="([^"]+)"/)[1]);
  const textY = parseFloat(content.match(/y="([^"]+)"/)[1]);
  
  // Extract all paths
  const paths = [...content.matchAll(/<path[\s\S]*?\/>/g)].map(x => x[0]);
  
  letters.push({ letter, gId, textX, textY, paths, content });
}

letters.sort((a, b) => a.letter.localeCompare(b.letter));

// Let's print letter A's full paths to see how they look
console.log('Letter A paths:');
letters[0].paths.forEach((p, i) => console.log(`Path ${i}:`, p.substring(0, 150)));
