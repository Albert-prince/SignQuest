const html = await Deno.readTextFile('SignQuest/index.html');
const start = html.indexOf('const SIGN_CATALOG = [');
const end = html.indexOf('];\n', start);
console.log('start:', start, 'end:', end);
const rawCatalog = html.substring(start + 'const SIGN_CATALOG = '.length, end + 1);
const catalog = new Function('return ' + rawCatalog)();
console.log('Successfully parsed catalog! Length:', catalog.length);
console.log('Sample item 0:', catalog[0].id, catalog[0].word);
console.log('Sample item 88:', catalog[88].id, catalog[88].word);

// Check motion signs
let mismatchReport = null;
try {
  mismatchReport = JSON.parse(await Deno.readTextFile('SignQuest/mismatch_report.json'));
} catch (e) {}

if (mismatchReport && mismatchReport.items) {
  const motionInReport = mismatchReport.items.filter(s => s.status === 'MOTION_REQUIRED');
  console.log(`Signs flagged as MOTION_REQUIRED in mismatch_report.json: ${motionInReport.length}`);
  console.table(motionInReport.map(s => ({ id: s.id, word: s.word, unit: s.unit })));
}
