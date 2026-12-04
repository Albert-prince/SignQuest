// search_pin_text.ts
const html = Deno.readTextFileSync('C:/duoling/SignQuest/index.html');
const lines = html.split('\n');
lines.forEach((line, idx) => {
  if (line.includes('cryptographic') || line.includes('Passcode') || line.includes('bank') || line.includes('casual access') || line.includes('plain text')) {
    console.log((idx + 1) + ': ' + line.trim());
  }
});
