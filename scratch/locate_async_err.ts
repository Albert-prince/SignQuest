// locate_async_err.ts
const html = Deno.readTextFileSync('C:/duoling/SignQuest/index.html');
const lines = html.split('\n');

for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('async') && !lines[i].includes('async function') && !lines[i].includes('async () =>')) {
    console.log(`${i + 1}: ${lines[i]}`);
  }
}
