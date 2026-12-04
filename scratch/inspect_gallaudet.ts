const s = await Deno.readTextFile("C:/duoling/SignQuest/assets/Asl_alphabet_gallaudet.svg");
const gs = [...s.matchAll(/<g\s+[^>]*id="(g\d+)"[\s\S]*?<\/g>/g)];
const row4 = gs.filter(m => m[0].includes("272.87735")).map(m => {
  const g = m[0];
  const id = m[1];
  const x = parseFloat((g.match(/x="([^"]+)"/) || [])[1] || "0");
  // get all text content inside <text>...</text>
  const textBlock = (g.match(/<text[\s\S]*?<\/text>/) || [""])[0];
  const plainText = textBlock.replace(/<[^>]+>/g, "").trim();
  // get black hand glyph path (second path, or the one with font-family:Gallaudet)
  const paths = [...g.matchAll(/<path[^>]*d="([^"]+)"[^>]*>/g)];
  const glyphPath = paths.find(p => p[0].includes("Gallaudet")) || paths[paths.length - 1];
  return { id, x, plainText, pathLen: glyphPath ? glyphPath[1].length : 0, dStart: glyphPath ? glyphPath[1].slice(0, 60) : "" };
}).sort((a, b) => a.x - b.x);

for (const item of row4) {
  console.log(item.id, "x=" + item.x.toFixed(2), "text=" + JSON.stringify(item.plainText), "pathLen=" + item.pathLen);
}
