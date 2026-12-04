const svgText = await Deno.readTextFile('SignQuest/assets/Asl_alphabet_gallaudet.svg');
const gHIdx = svgText.indexOf('id="g5469"');
const afterP0 = svgText.indexOf('/>', gHIdx);
console.log(svgText.substring(afterP0, afterP0 + 400));
