const html = await Deno.readTextFile('SignQuest/index.html');
const idx = html.indexOf('function openCreditsModal');
console.log(html.substring(idx - 100, idx + 800));
