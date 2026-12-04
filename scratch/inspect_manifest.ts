const manifest = JSON.parse(await Deno.readTextFile('SignQuest/assets/reference/manifest.json'));
const ids = Object.keys(manifest);
console.log('Total manifest items:', ids.length);
console.log('Sample item alpha-A:', manifest['alpha-A']);
console.log('Sample item num-0:', manifest['num-0']);
console.log('Sample item wlasl-4-0:', manifest['wlasl-4-0']);
