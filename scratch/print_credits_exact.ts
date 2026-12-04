const html = await Deno.readTextFile('SignQuest/index.html');
const idx = html.indexOf('Vector reference poses');
console.log(html.substring(idx - 350, idx + 400));
