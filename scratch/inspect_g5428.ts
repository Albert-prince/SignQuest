const svgText = await Deno.readTextFile('SignQuest/assets/Asl_alphabet_gallaudet.svg');
const m = svgText.match(/<g\s+style="stroke-width:0\.91830212"[\s\S]*?id="g5428">([\s\S]*?)<\/g>/);
if (m) console.log(m[0].substring(m[0].indexOf('<text')));
