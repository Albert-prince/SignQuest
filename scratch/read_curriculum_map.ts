const html = Deno.readTextFileSync('C:/duoling/SignQuest/index.html');
const lines = html.split('\n');
let start = -1;
lines.forEach((line, idx) => {
  if (line.includes('function renderCurriculumMap')) start = idx;
});
if (start !== -1) {
  console.log(lines.slice(start, start + 80).join('\n'));
}
