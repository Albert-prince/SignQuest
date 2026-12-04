const html = await Deno.readTextFile('SignQuest/reference_gallery.html');
const idx = html.indexOf('function toggleDecision');
console.log(html.substring(idx, idx + 2000));
