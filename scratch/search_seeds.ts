const html = Deno.readTextFileSync('C:/duoling/SignQuest/index.html');
const lines = html.split('\n');
lines.forEach((line, idx) => {
  if (line.includes('seed') || line.includes('amina') || line.includes('Brian')) {
    console.log((idx+1) + ': ' + line.trim().slice(0, 80));
  }
});
