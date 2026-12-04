// search_domcontentloaded.ts
const html = Deno.readTextFileSync('C:/duoling/SignQuest/index.html');
const lines = html.split('\n');
lines.forEach((line, idx) => {
  if (line.includes('DOMContentLoaded') || line.includes('load') && line.includes('addEventListener') || line.includes('generateSeedProfiles')) {
    console.log((idx + 1) + ': ' + line.trim());
  }
});
