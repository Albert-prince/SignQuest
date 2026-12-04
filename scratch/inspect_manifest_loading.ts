const html = await Deno.readTextFile('SignQuest/index.html');
const loadManifestIdx = html.indexOf('manifest.json');
console.log('manifest.json occurrences in index.html:', loadManifestIdx !== -1);
if (loadManifestIdx !== -1) {
  console.log(html.substring(loadManifestIdx - 100, loadManifestIdx + 200));
}

const refManIdx = html.indexOf('REFERENCE_MANIFEST');
console.log('REFERENCE_MANIFEST definition:');
console.log(html.substring(refManIdx, refManIdx + 300));
