const html = await Deno.readTextFile('SignQuest/reference_gallery.html');
const idx = html.indexOf('stat-approved-count');
console.log(html.substring(idx - 400, idx + 600));
