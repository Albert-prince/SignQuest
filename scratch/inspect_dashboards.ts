// inspect_dashboards.ts
const html = Deno.readTextFileSync('C:/duoling/SignQuest/index.html');
const edStart = html.indexOf('function renderEducatorView()');
const edEnd = html.indexOf('function renderParentView()', edStart);
const parentEnd = html.indexOf('async function quickLinkLearnerToParent', edEnd);

console.log('=== EDUCATOR VIEW ===');
console.log(html.slice(edStart, edEnd));

console.log('\n=== PARENT VIEW ===');
console.log(html.slice(edEnd, parentEnd));
