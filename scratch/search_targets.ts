const html = Deno.readTextFileSync('C:/duoling/SignQuest/index.html');
const lines = html.split('\n');
lines.forEach((line, idx) => {
  if (line.includes('Kaggle') || line.includes('Authentic') || line.includes('Zero emoji') || line.includes('89') || line.includes('Guidance description') || line.includes('Help description')) {
    console.log((idx+1) + ': ' + line.trim());
  }
});
