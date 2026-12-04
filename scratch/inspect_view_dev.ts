const html = await Deno.readTextFile('SignQuest/index.html');
const idx = html.indexOf('id="view-dev"');
console.log('view-dev in index.html:');
if (idx !== -1) {
  console.log(html.substring(idx - 50, idx + 800));
}
