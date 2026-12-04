const refDir = "SignQuest/assets/reference";
const archiveDir = "SignQuest/assets/reference_archive";

await Deno.mkdir(archiveDir, { recursive: true });

let movedCount = 0;
for await (const entry of Deno.readDir(refDir)) {
  if (entry.isFile && entry.name.endsWith(".svg")) {
    const src = `${refDir}/${entry.name}`;
    const dest = `${archiveDir}/${entry.name}`;
    await Deno.rename(src, dest);
    movedCount++;
  }
}

console.log(`Successfully moved ${movedCount} SVG files to ${archiveDir}`);
