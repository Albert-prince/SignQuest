const html = new TextDecoder().decode(Deno.readFileSync('C:/duoling/SignQuest/index.html'));
const s = html.indexOf('id="modal-sign-results"');
console.log(html.substring(s, s + 2000));
