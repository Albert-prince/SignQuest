const svgText = await Deno.readTextFile('SignQuest/assets/Asl_alphabet_gallaudet.svg');
const layer2Idx = svgText.indexOf('id="layer2"');
console.log(svgText.substring(layer2Idx - 100, layer2Idx + 300));
