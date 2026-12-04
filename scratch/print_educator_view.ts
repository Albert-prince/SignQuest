// print_educator_view.ts
const html = Deno.readTextFileSync('C:/duoling/SignQuest/index.html');
const start = html.indexOf('function renderEducatorView()');
const end = html.indexOf('function renderParentView()', start);
console.log(html.slice(start, end));
