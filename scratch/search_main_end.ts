const html = Deno.readTextFileSync('C:/duoling/SignQuest/index.html');
const lines = html.split('\n');
lines.forEach((line, idx) => {
  if (line.includes('</main>') || line.includes('<footer') || line.includes('</body')) {
    console.log((idx+1) + ': ' + line.trim());
  }
});
