const html = await Deno.readTextFile('SignQuest/reference_gallery.html');
const idx = html.indexOf('let reviewDecisions =');
console.log(html.substring(idx, idx + 2000));
