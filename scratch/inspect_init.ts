// inspect_init.ts
const html = Deno.readTextFileSync('C:/duoling/SignQuest/index.html');
const start = html.indexOf('async function initSignQuestApp()');
console.log(html.slice(start, start + 1800));
