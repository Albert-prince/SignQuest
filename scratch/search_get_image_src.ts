const html = await Deno.readTextFile('SignQuest/index.html');
const matches = [...html.matchAll(/getSignImageSource\([^\)]+\)/g)];
console.log('getSignImageSource occurrences:', matches.length);
matches.forEach((m, i) => {
  const idx = m.index;
  console.log(`Match ${i}: at ${idx}:`);
  console.log(html.substring(Math.max(0, idx - 80), Math.min(html.length, idx + 120)));
});
