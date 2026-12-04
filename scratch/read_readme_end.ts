const readme = await Deno.readTextFile('SignQuest/README.md');
console.log('README length:', readme.length);
console.log(readme.substring(readme.length - 800));
