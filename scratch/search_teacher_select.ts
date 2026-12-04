// search_teacher_select.ts
const html = Deno.readTextFileSync('C:/duoling/SignQuest/index.html');
const lines = html.split('\n');
lines.forEach((line, idx) => {
  if (line.includes('teacher-learner-select')) {
    console.log((idx + 1) + ': ' + line.trim());
  }
});
