const html = Deno.readTextFileSync('C:/duoling/SignQuest/index.html');
const lines = html.split('\n');
lines.forEach((line, idx) => {
  if (line.includes('goes here') || line.includes('TODO') || line.includes('lorem') || line.includes('Lorem') || line.includes('placeholder here')) {
    console.log((idx+1) + ': ' + line.trim());
  }
});
