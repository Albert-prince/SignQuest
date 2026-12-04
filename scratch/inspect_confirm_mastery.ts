const html = new TextDecoder().decode(Deno.readFileSync('C:/duoling/SignQuest/index.html'));
const s = html.indexOf('function confirmSignMastery');
console.log(html.substring(s, s + 1000));
