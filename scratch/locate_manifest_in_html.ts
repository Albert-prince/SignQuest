const html = await Deno.readTextFile('SignQuest/index.html');
const start = html.indexOf('const REFERENCE_MANIFEST =');
const end = html.indexOf('function getSignImageSource');
console.log('REFERENCE_MANIFEST start:', start, 'end:', end);
console.log(html.substring(start, start + 300));
console.log('...');
console.log(html.substring(end - 300, end));
