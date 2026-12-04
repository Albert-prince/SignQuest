const svgText = await Deno.readTextFile('SignQuest/assets/Asl_alphabet_gallaudet.svg');

// Match letter groups
const regex = /<g\s+style="stroke-width:0\.91830212"[\s\S]*?id="([^"]+)">([\s\S]*?)<\/g>\s*(?=<g|<\/g>)/g;
let m;
const digits = [];

while ((m = regex.exec(svgText)) !== null) {
  const gId = m[1];
  const content = m[2];
  const textMatch = content.match(/<text[\s\S]*?>([\s\S]*?)<\/text>/);
  const text = textMatch ? textMatch[1].replace(/<[^>]+>/g, '').trim() : '';
  if (!/^[0-9]$/.test(text)) continue;
  
  digits.push({ digit: text, gId, content });
}

digits.sort((a, b) => parseInt(a.digit) - parseInt(b.digit));
console.log(`Found ${digits.length} digit glyphs in Gallaudet chart:`);
digits.forEach(d => console.log(`Digit ${d.digit}: ${d.gId}`));
