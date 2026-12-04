const html = Deno.readTextFileSync('C:/duoling/SignQuest/index.html');
const lines = html.split('\n');
lines.forEach((line, idx) => {
  if (line.includes('ctrl-') || line.includes('CTRL_SPECS')) {
    console.log((idx+1) + ': ' + line.trim().slice(0, 80));
  }
});
