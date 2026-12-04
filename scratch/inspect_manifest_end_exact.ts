const html = await Deno.readTextFile('SignQuest/index.html');
const start = html.indexOf('const REFERENCE_MANIFEST =');
console.log('start at:', start);
const after = html.indexOf('status":"verified"}}', start);
console.log('after at:', after);
console.log(html.substring(after, after + 200));
