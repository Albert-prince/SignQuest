const svgText = await Deno.readTextFile('SignQuest/assets/Asl_alphabet_gallaudet.svg');
const mH = svgText.match(/<g[\s\S]*?id="g5469"[\s\S]*?>([\s\S]*?)<\/g>\s*(?=<g|<\/g>)/);
if (mH) {
  console.log('Group g5469 start:');
  console.log(mH[0].substring(0, 400));
}
