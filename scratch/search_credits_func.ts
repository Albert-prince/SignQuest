const html = await Deno.readTextFile('SignQuest/index.html');
const idx = html.indexOf('footer-btn-credits');
console.log('footer-btn-credits in index.html:');
if (idx !== -1) {
  console.log(html.substring(idx - 50, idx + 400));
}
const idx2 = html.indexOf('openAboutCreditsModal') !== -1 ? html.indexOf('openAboutCreditsModal') : html.indexOf('Credits');
console.log('Credits search:');
const matches = [...html.matchAll(/function\s+[a-zA-Z0-9_]*credit[a-zA-Z0-9_]*/gi)];
console.log(matches.map(m => m[0]));
