const html = new TextDecoder().decode(Deno.readFileSync('C:/duoling/SignQuest/index.html'));
const s = html.indexOf('res-modal-stars-total');
console.log(html.substring(s - 150, s + 350));
