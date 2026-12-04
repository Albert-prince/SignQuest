const svgText = await Deno.readTextFile('SignQuest/assets/Asl_alphabet_gallaudet.svg');

// Match all group blocks inside layer2
const regex = /<g\s+style="stroke-width:0\.91830212"[\s\S]*?id="([^"]+)">([\s\S]*?)<\/g>\s*(?=<g|<\/g>)/g;
let m;
const letters = [];
while ((m = regex.exec(svgText)) !== null) {
  const gId = m[1];
  const content = m[2];
  
  // Extract letter from text
  const textMatch = content.match(/<text[\s\S]*?>([\s\S]*?)<\/text>/);
  let letter = '';
  if (textMatch) {
    const cleanText = textMatch[1].replace(/<[^>]+>/g, '').trim();
    letter = cleanText;
  }
  
  // Extract path 'd' attributes
  const dMatches = [...content.matchAll(/d="([^"]+)"/g)].map(x => x[1]);
  
  letters.push({
    gId,
    letter,
    pathCount: dMatches.length,
    contentLength: content.length
  });
}

console.log('Total extracted:', letters.length);
console.table(letters);
