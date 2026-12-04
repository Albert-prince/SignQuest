// fix_double_async.ts
const filePath = 'C:/duoling/SignQuest/index.html';
let html = Deno.readTextFileSync(filePath);

html = html.replace('async async function pressPinKey', 'async function pressPinKey');
Deno.writeTextFileSync(filePath, html);
console.log('Fixed double async');
