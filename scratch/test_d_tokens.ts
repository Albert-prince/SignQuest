const svgText = await Deno.readTextFile('SignQuest/assets/Asl_alphabet_gallaudet.svg');
const m = svgText.match(/id="path936"[\s\S]*?d="([^"]+)"/);
if (m) {
  const d = m[1];
  // Coordinates can be separated by spaces or commas or minus sign! e.g. "c -0.201909,-0.0055"
  // Let's test a proper coordinate extractor:
  const matches = [...d.matchAll(/([a-df-z])|([-+]?[0-9]*\.?[0-9]+(?:e[-+]?[0-9]+)?)/gi)].map(x => x[0]);
  console.log('Total tokens in path936:', matches.length);
  console.log('First 20 tokens:', matches.slice(0, 20));
}
