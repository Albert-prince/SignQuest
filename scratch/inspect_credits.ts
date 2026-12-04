const html = await Deno.readTextFile('SignQuest/index.html');
const idx = html.indexOf('About &amp; Credits') !== -1 ? html.indexOf('About &amp; Credits') : html.indexOf('About & Credits');
console.log('About & Credits index:', idx);
if (idx !== -1) {
  console.log(html.substring(idx - 100, idx + 1200));
}
