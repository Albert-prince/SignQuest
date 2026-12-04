const svgText = await Deno.readTextFile('SignQuest/assets/Asl_alphabet_gallaudet.svg');
const gA = svgText.match(/<g\s+style="stroke-width:0\.91830212"[\s\S]*?id="g5421">([\s\S]*?)<\/g>/)[1];
const p857 = gA.indexOf('id="path857"');
console.log(gA.substring(p857 - 50, p857 + 300));
