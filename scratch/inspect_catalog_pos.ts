const html = await Deno.readTextFile('SignQuest/index.html');
console.log(html.substring(140900, 141200));
