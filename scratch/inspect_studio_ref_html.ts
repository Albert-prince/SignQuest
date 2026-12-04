const html = await Deno.readTextFile('SignQuest/index.html');
const idx = html.indexOf('id="studio-reference-img"');
console.log('studio-reference-img in index.html:');
console.log(html.substring(idx - 300, idx + 600));
