const html = Deno.readTextFileSync('C:/duoling/SignQuest/index.html');
const lines = html.split('\n');
lines.forEach((line, idx) => {
  if (line.includes('Synthetic') || line.includes('synthetic')) {
    console.log((idx+1) + ': ' + line.trim());
  }
});
