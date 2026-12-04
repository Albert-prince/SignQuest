const svgText = await Deno.readTextFile('SignQuest/assets/Asl_alphabet_gallaudet.svg');

// Let's examine how layer2 and its children are structured
const layer2Match = svgText.match(/<g[\s\S]*?id="layer2"[\s\S]*?<\/g>\s*<\/g>/);
console.log('Layer2 found:', !!layer2Match);

// Let's inspect each child <g> inside layer2
const regex = /<g\s+style="stroke-width:0\.91830212"[\s\S]*?id="([^"]+)">([\s\S]*?)<\/g>/g;
let m;
const groups = [];
while ((m = regex.exec(svgText)) !== null) {
  groups.push({ id: m[1], content: m[2].trim() });
}
console.log('Found groups count:', groups.length);
groups.forEach((g, idx) => {
  // Look for text or paths or id inside
  const textMatches = g.content.match(/<text[\s\S]*?>([\s\S]*?)<\/text>/g) || [];
  const paths = g.content.match(/<path/g) || [];
  console.log(`Group ${idx} (${g.id}): paths=${paths.length}, text elements=${textMatches.length}`);
  if (textMatches.length) {
    console.log('   Text:', textMatches.map(t => t.replace(/<[^>]+>/g, '').trim()).join(' | '));
  }
});
