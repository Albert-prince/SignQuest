const svgText = await Deno.readTextFile('SignQuest/assets/Asl_alphabet_gallaudet.svg');
const gA = svgText.match(/<g\s+style="stroke-width:0\.91830212"[\s\S]*?id="g5421">([\s\S]*?)<\/g>/)[1];
const p857 = gA.indexOf('id="path857"');
const afterD = gA.indexOf('d="m', p857);
const endQuote = gA.indexOf('"', afterD + 4);
console.log('d length for path857:', endQuote - afterD - 3);
console.log('Followed by:', gA.substring(endQuote, endQuote + 50));
