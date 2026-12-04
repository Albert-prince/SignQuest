const refManifest = JSON.parse(await Deno.readTextFile('SignQuest/assets/reference/manifest.json'));

const videoManifest = {};
let motionCount = 0;

for (const [id, item] of Object.entries(refManifest)) {
  const isJorZ = id === 'alpha-J' || id === 'alpha-Z';
  const isDigitMotion = item.unit === 2 && ['num-10', 'num-11', 'num-12', 'num-13', 'num-14', 'num-15', 'num-16', 'num-17', 'num-18', 'num-19', 'num-20'].includes(id);
  const isVocabMotion = item.unit >= 4;
  const isMotionSign = isJorZ || isDigitMotion || isVocabMotion || (item.movement && !item.movement.toLowerCase().includes('steady') && !item.movement.toLowerCase().includes('hold'));

  if (isMotionSign) motionCount++;

  videoManifest[id] = {
    id: id,
    word: item.word,
    unit: item.unit,
    isMotion: isMotionSign,
    hasVideo: false, // Initially false until authentic clips are dropped into /assets/video/
    mp4: `assets/video/${id}.mp4`,
    webm: `assets/video/${id}.webm`,
    poster: item.imagePath || `assets/reference/${id}.svg`,
    duration: isMotionSign ? 2.5 : 1.5,
    captions: `${item.word}: ${item.handshape}. Movement: ${item.movement}.`,
    motionType: item.motionType || (isMotionSign ? 'motion_guided' : 'static'),
    movementDescription: item.movement || 'Hold steady',
    handshapeDescription: item.handshape || '',
    note: item.note || ''
  };
}

await Deno.mkdir('SignQuest/assets/video', { recursive: true });
await Deno.writeTextFile('SignQuest/assets/video/manifest.json', JSON.stringify(videoManifest, null, 2));
console.log(`Successfully created assets/video/manifest.json with ${Object.keys(videoManifest).length} signs (${motionCount} motion signs).`);
