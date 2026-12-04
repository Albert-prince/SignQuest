const text = Deno.readTextFileSync('C:/duoling/SignQuest/assets/reference/manifest.json');
const manifest = JSON.parse(text);
const units = new Set();
Object.values(manifest).forEach(entry => units.add(entry.unit));
console.log('Manifest units:', Array.from(units));
