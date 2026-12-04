const mismatch = JSON.parse(await Deno.readTextFile('SignQuest/mismatch_report.json'));
const motionSigns = mismatch.items.filter(s => s.status === 'MOTION_SEQUENCE');
console.log(`Total MOTION_SEQUENCE signs: ${motionSigns.length}`);
console.table(motionSigns.map((s, i) => ({
  num: i + 1,
  id: s.id,
  word: s.word,
  unit: s.unit,
  motionType: s.motionType,
  pedagogicalNotes: s.pedagogicalNotes.substring(0, 45) + '...'
})));
