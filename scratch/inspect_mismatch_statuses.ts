const mismatch = JSON.parse(await Deno.readTextFile('SignQuest/mismatch_report.json'));
console.log('Keys in mismatch report item 0:', Object.keys(mismatch.items[0]));
console.log('Sample item 0:', mismatch.items[0]);
// Unique statuses
const statuses = [...new Set(mismatch.items.map(s => s.status))];
console.log('Statuses in mismatch_report.json:', statuses);
// Let's check which signs have movement in their movement string or motion in notes
const motionInDesc = mismatch.items.filter(s => 
  s.motionCategory !== 'static' || 
  (s.movement && !s.movement.toLowerCase().includes('hold')) ||
  s.id === 'alpha-J' || s.id === 'alpha-Z'
);
console.log('motionInDesc count:', motionInDesc.length);
statuses.forEach(st => {
  console.log(`Status "${st}":`, mismatch.items.filter(s => s.status === st).length);
});
