const svgText = await Deno.readTextFile('SignQuest/assets/Asl_alphabet_gallaudet.svg');
const gTags = svgText.match(/<g\s+[^>]*id="g5\d+"[^>]*>/g) || [];
console.log('Group tags count:', gTags.length);
gTags.forEach(g => {
  const idM = g.match(/id="([^"]+)"/);
  const trM = g.match(/transform="([^"]+)"/);
  console.log(`${idM ? idM[1] : '?'}: transform=${trM ? trM[1] : 'none'}`);
});
