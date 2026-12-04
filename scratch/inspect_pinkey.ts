// inspect_pinkey.ts
const html = Deno.readTextFileSync('C:/duoling/SignQuest/index.html');
const start = html.indexOf('function pressPinKey(');
console.log(html.slice(start, start + 1500));
