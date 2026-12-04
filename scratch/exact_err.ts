// exact_err.ts
const html = Deno.readTextFileSync('C:/duoling/SignQuest/index.html');
const scriptMatches = html.match(/<script[\s\S]*?>([\s\S]*?)<\/script>/gi) || [];
const code = scriptMatches[4].replace(/<script[\s\S]*?>/i, '').replace(/<\/script>/i, '');

// Parse using acorn or standard binary search on lines
const lines = code.split('\n');

let low = 0, high = lines.length;
while (low < high) {
  const mid = Math.floor((low + high) / 2);
  const snippet = lines.slice(0, mid).join('\n');
  try {
    new Function(snippet + '\n;}');
    low = mid + 1;
  } catch (e) {
    if (e.message.includes('Unexpected token')) {
      // Check if it's the specific error
      if (e.message.includes("Unexpected token 'async'")) {
        high = mid;
      } else {
        low = mid + 1;
      }
    } else {
      low = mid + 1;
    }
  }
}

console.log('Error around line:', high);
for (let j = Math.max(0, high - 10); j <= Math.min(lines.length - 1, high + 10); j++) {
  console.log(`${j + 1}: ${lines[j]}`);
}
