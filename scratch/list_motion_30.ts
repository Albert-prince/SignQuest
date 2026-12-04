const mismatch = JSON.parse(await Deno.readTextFile('SignQuest/mismatch_report.json'));
console.log('Total items in mismatch_report.json:', mismatch.items.length);
const motionItems = mismatch.items.filter(s => s.status === 'MOTION_REQUIRED');
console.log(`Found ${motionItems.length} signs with status MOTION_REQUIRED:`);
console.table(motionItems.map((s, idx) => ({
  index: idx + 1,
  id: s.id,
  word: s.word,
  unit: s.unit,
  movement: s.movement
})));
