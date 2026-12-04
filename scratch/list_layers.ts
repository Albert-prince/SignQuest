const svgText = await Deno.readTextFile('SignQuest/assets/Asl_alphabet_gallaudet.svg');
const layers = [...svgText.matchAll(/<g\s+[^>]*id="([^"]+)"[^>]*>/g)].map(x => x[0]);
console.log('All <g> tags with id:');
layers.forEach(l => console.log(l));
