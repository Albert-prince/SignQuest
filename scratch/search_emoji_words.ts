const html = Deno.readTextFileSync('C:/duoling/SignQuest/index.html');
const lines = html.split('\n');
lines.forEach((line, idx) => {
  if (line.toLowerCase().includes('emoji')) {
    console.log((idx+1) + ': ' + line.trim());
  }
});
