const html = Deno.readTextFileSync('C:/duoling/SignQuest/index.html');
const lines = html.split('\n');
lines.forEach((line, idx) => {
  if (line.includes('89')) {
    console.log((idx+1) + ': ' + line.trim());
  }
});
