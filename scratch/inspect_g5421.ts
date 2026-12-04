const svgText = await Deno.readTextFile('SignQuest/assets/Asl_alphabet_gallaudet.svg');

const regex = /<g\s+style="stroke-width:0\.91830212"[\s\S]*?id="g5421">([\s\S]*?)<\/g>/;
const match = svgText.match(regex);
if (match) {
  console.log('Group g5421 content:');
  console.log(match[0]);
}
