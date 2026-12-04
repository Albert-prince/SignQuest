// Script to ingest, rename by sign ID, and register incoming reference images

const incomingDir = 'SignQuest/assets/reference_incoming';
const targetDir = 'SignQuest/assets/reference';
const manifestPath = 'SignQuest/assets/reference/manifest.json';

// Load catalog or manifest
let manifest = {};
try {
  manifest = JSON.parse(await Deno.readTextFile(manifestPath));
} catch (e) {
  console.error('Failed to load manifest.json:', e);
  Deno.exit(1);
}

// Build lookup maps for flexible matching
const idMap = new Map();
const wordMap = new Map();

for (const [id, item] of Object.entries(manifest)) {
  idMap.set(id.toLowerCase(), id);
  if (item.word) {
    wordMap.set(item.word.toLowerCase().replace(/[^a-z0-9]/g, ''), id);
  }
}

// Check incoming files
let processed = 0;
let skipped = 0;

try {
  for await (const entry of Deno.readDir(incomingDir)) {
    if (!entry.isFile || entry.name === 'README.md') continue;
    
    const ext = entry.name.substring(entry.name.lastIndexOf('.')).toLowerCase();
    if (!['.svg', '.png', '.jpg', '.jpeg', '.webp'].includes(ext)) {
      console.log(`Skipping non-image file: ${entry.name}`);
      skipped++;
      continue;
    }
    
    const baseName = entry.name.substring(0, entry.name.lastIndexOf('.'));
    const cleanBase = baseName.toLowerCase().replace(/[^a-z0-9_\-]/g, '');
    
    // Find matching sign ID
    let matchedId = idMap.get(cleanBase) || idMap.get(cleanBase.replace(/_/g, '-'));
    if (!matchedId) {
      const strippedWord = cleanBase.replace(/^(sign|alpha|letter|num|digit|word)[_\-]?/i, '');
      matchedId = wordMap.get(strippedWord) || idMap.get('alpha-' + strippedWord.toUpperCase()) || idMap.get('num-' + strippedWord);
    }
    
    if (!matchedId) {
      console.warn(`Could not match incoming file "${entry.name}" to any sign ID. Please name it like "num-5.png" or "alpha-C.jpg".`);
      skipped++;
      continue;
    }
    
    const targetFileName = `${matchedId}${ext}`;
    const srcPath = `${incomingDir}/${entry.name}`;
    const destPath = `${targetDir}/${targetFileName}`;
    
    // Copy/move file to target reference dir
    await Deno.copyFile(srcPath, destPath);
    
    // Register in manifest
    if (manifest[matchedId]) {
      manifest[matchedId].imagePath = `assets/reference/${targetFileName}`;
      manifest[matchedId].status = 'needs_review';
      manifest[matchedId].source = 'Hand-drawn / Photographed Team Asset';
      manifest[matchedId].license = 'Team Educational Asset (Needs Review)';
      manifest[matchedId].viewpoint = manifest[matchedId].viewpoint || 'Learner POV • Palm facing viewer (Mirror)';
    }
    
    console.log(`Successfully registered: ${entry.name} -> ${targetFileName} (Sign: ${matchedId})`);
    processed++;
  }
  
  if (processed > 0) {
    await Deno.writeTextFile(manifestPath, JSON.stringify(manifest, null, 2));
    console.log(`Updated manifest.json with ${processed} newly registered image(s).`);
  } else {
    console.log('No incoming reference images found to process in assets/reference_incoming/.');
  }
} catch (err) {
  console.error('Error during ingestion:', err);
}
