const html = await Deno.readTextFile('SignQuest/index.html');
const idx = html.indexOf('function getSignImageSource');
console.log(html.substring(idx, idx + 2500));
