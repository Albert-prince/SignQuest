// find_syntax_err.ts
const html = Deno.readTextFileSync('C:/duoling/SignQuest/index.html');
const scriptMatches = html.match(/<script[\s\S]*?>([\s\S]*?)<\/script>/gi) || [];
const code = scriptMatches[4].replace(/<script[\s\S]*?>/i, '').replace(/<\/script>/i, '');

// Split lines and find where syntax error happens
const lines = code.split('\n');
for (let i = 10; i < lines.length; i += 20) {
  const chunk = lines.slice(0, i).join('\n');
  try {
    new Function(chunk);
  } catch (e) {
    if (e.message.includes("Unexpected token 'async'") || !e.message.includes('Unexpected end of input')) {
      console.log(`Error around line ${i}:`, e.message);
      for (let j = Math.max(0, i - 15); j <= Math.min(lines.length - 1, i + 5); j++) {
        console.log(`${j + 1}: ${lines[j]}`);
      }
      break;
    }
  }
}
