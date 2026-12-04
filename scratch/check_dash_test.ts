// check_dash_test.ts
const html = Deno.readTextFileSync('C:/duoling/SignQuest/index.html');

console.log('Check 1:', html.includes('<option value="">-- Select a Learner --</option>'));
console.log('Check 2a:', html.includes('if (!sel.value) {'));
console.log('Check 2b:', html.includes("document.getElementById('educator-stat-count').textContent = 'Select a learner';"));
