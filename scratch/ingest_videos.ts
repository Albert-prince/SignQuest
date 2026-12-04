// Ingest video clips from assets/video_incoming/, normalize by sign ID, and register into manifest.json

const incomingDir = 'SignQuest/assets/video_incoming';
const targetDir = 'SignQuest/assets/video';
const manifestPath = 'SignQuest/assets/video/manifest.json';

let manifest = {};
try {
  manifest = JSON.parse(await Deno.readTextFile(manifestPath));
} catch (e) {
  console.error('Failed to load video manifest.json:', e);
  Deno.exit(1);
}

// Build lookup maps
const idMap = new Map();
const wordMap = new Map();

for (const [id, item] of Object.entries(manifest)) {
  idMap.set(id.toLowerCase(), id);
  if (item.word) {
    wordMap.set(item.word.toLowerCase().replace(/[^a-z0-9]/g, ''), id);
  }
}

let processed = 0;
let skipped = 0;

try {
  for await (const entry of Deno.readDir(incomingDir)) {
    if (!entry.isFile || entry.name === 'README.md') continue;

    const ext = entry.name.substring(entry.name.lastIndexOf('.')).toLowerCase();
    if (!['.mp4', '.webm', '.mov', '.mkv'].includes(ext)) {
      console.log(`Skipping non-video file: ${entry.name}`);
      skipped++;
      continue;
    }

    const baseName = entry.name.substring(0, entry.name.lastIndexOf('.'));
    const cleanBase = baseName.toLowerCase().replace(/[^a-z0-9_\-]/g, '');

    let matchedId = idMap.get(cleanBase) || idMap.get(cleanBase.replace(/_/g, '-'));
    if (!matchedId) {
      const stripped = cleanBase.replace(/^(sign|alpha|letter|num|digit|word)[_\-]?/i, '');
      matchedId = wordMap.get(stripped) || idMap.get('alpha-' + stripped.toUpperCase()) || idMap.get('num-' + stripped);
    }

    if (!matchedId) {
      console.warn(`Could not match video "${entry.name}" to any curriculum sign ID.`);
      skipped++;
      continue;
    }

    const targetExt = (ext === '.webm') ? '.webm' : '.mp4';
    const targetFileName = `${matchedId}${targetExt}`;
    const srcPath = `${incomingDir}/${entry.name}`;
    const destPath = `${targetDir}/${targetFileName}`;

    await Deno.copyFile(srcPath, destPath);

    if (manifest[matchedId]) {
      manifest[matchedId].hasVideo = true;
      if (targetExt === '.mp4') manifest[matchedId].mp4 = `assets/video/${targetFileName}`;
      if (targetExt === '.webm') manifest[matchedId].webm = `assets/video/${targetFileName}`;
      manifest[matchedId].poster = `assets/video/${matchedId}-poster.jpg`;
    }

    console.log(`Registered video: ${entry.name} -> ${targetFileName} (Sign: ${matchedId})`);
    processed++;
  }

  if (processed > 0) {
    await Deno.writeTextFile(manifestPath, JSON.stringify(manifest, null, 2));
    console.log(`Successfully updated assets/video/manifest.json with ${processed} video clip(s).`);
  } else {
    console.log('No video files found to process in assets/video_incoming/.');
  }
} catch (err) {
  console.error('Error during video ingestion:', err);
}
