const html = await Deno.readTextFile('SignQuest/index.html');
const idx = html.indexOf('Vector Hand Engine');
console.log('Vector Hand Engine at:', idx);
if (idx !== -1) {
  console.log(html.substring(idx - 100, idx + 300));
}
