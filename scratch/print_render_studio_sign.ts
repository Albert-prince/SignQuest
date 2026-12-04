const html = await Deno.readTextFile('SignQuest/index.html');
const idx = html.indexOf('function renderStudioSign(');
console.log(html.substring(idx, idx + 1800));
