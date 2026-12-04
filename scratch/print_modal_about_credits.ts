const html = await Deno.readTextFile('SignQuest/index.html');
const idx = html.indexOf('id="modal-about-credits"');
console.log('modal-about-credits:');
console.log(html.substring(idx - 50, idx + 2500));
