const html = await Deno.readTextFile('SignQuest/index.html');
const idx = html.indexOf('id="modal-credits"');
console.log('modal-credits index:', idx);
if (idx !== -1) {
  console.log(html.substring(idx - 50, idx + 2000));
}
