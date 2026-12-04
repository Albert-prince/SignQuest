const html = Deno.readTextFileSync('C:/duoling/SignQuest/index.html');
const lines = html.split('\n');
lines.forEach((line, idx) => {
  if (line.includes('const REFERENCE_MANIFEST') || line.includes('function getSignImageSource') || line.includes('function getSignAltText')) {
    console.log((idx+1) + ': ' + line.trim().slice(0, 60));
  }
});
