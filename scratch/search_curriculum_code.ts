const html = Deno.readTextFileSync('C:/duoling/SignQuest/index.html');
const lines = html.split('\n');
lines.forEach((line, idx) => {
  if (line.includes('SIGN_CATALOG') || line.includes('renderCurriculumMap') || line.includes('renderQuickJumpList') || line.includes('navigateStudioSign')) {
    console.log((idx+1) + ': ' + line.trim());
  }
});
