const svgText = await Deno.readTextFile('SignQuest/assets/Asl_alphabet_gallaudet.svg');
const gHIdx = svgText.indexOf('id="g5469"');
const endG = svgText.indexOf('</g>', gHIdx);
console.log('Group g5469 paths and text:');
console.log(svgText.substring(gHIdx, gHIdx + 1200));
