const svgText = await Deno.readTextFile('SignQuest/assets/Asl_alphabet_gallaudet.svg');
const p871 = svgText.indexOf('id="path871"');
const dStart = svgText.indexOf('d="m', p871);
console.log(svgText.substring(dStart, dStart + 200));
