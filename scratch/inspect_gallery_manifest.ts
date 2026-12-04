const html = await Deno.readTextFile('SignQuest/reference_gallery.html');
const idx = html.indexOf('MANIFEST');
console.log('MANIFEST in reference_gallery.html:');
console.log(html.substring(idx - 50, idx + 300));
