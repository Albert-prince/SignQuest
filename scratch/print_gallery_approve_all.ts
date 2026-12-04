const html = await Deno.readTextFile('SignQuest/reference_gallery.html');
const idx = html.indexOf('function approveAll');
console.log(html.substring(idx, idx + 1200));
