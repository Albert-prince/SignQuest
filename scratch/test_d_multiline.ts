const svgText = await Deno.readTextFile('SignQuest/assets/Asl_alphabet_gallaudet.svg');
const gA = svgText.match(/<g\s+style="stroke-width:0\.91830212"[\s\S]*?id="g5421">([\s\S]*?)<\/g>/)[1];
const paths = [...gA.matchAll(/<path\s+([\s\S]*?)\/>/g)].map(x => x[1]);
console.log('Path count in g5421:', paths.length);
for (const p of paths) {
  const dMatch = p.match(/d="([\s\S]*?)"/);
  const idMatch = p.match(/id="([^"]+)"/);
  console.log(`Path ${idMatch ? idMatch[1] : 'unknown'}, d length: ${dMatch ? dMatch[1].length : 0}`);
}
