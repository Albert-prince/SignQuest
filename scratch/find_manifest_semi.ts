const html = await Deno.readTextFile('SignQuest/index.html');
const start = html.indexOf('const REFERENCE_MANIFEST =');
const afterSemi = html.indexOf(';\n', start);
console.log('Semicolon at:', afterSemi);
console.log(html.substring(afterSemi - 100, afterSemi + 150));
