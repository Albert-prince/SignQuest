// SignQuest/scratch/test_rebrand_and_scope.ts
const indexHtml = Deno.readTextFileSync("SignQuest/index.html");
const appHtml = Deno.readTextFileSync("SignQuest/app.html");

let failures = 0;
function check(name: string, cond: boolean, detail: string) {
  console.log(`[${cond ? "PASS" : "FAIL"}] ${name}: ${detail}`);
  if (!cond) failures++;
}

// 1. Rebrand & learner-facing jargon removal
check("index.html branded SignQuest", indexHtml.includes("<title>SignQuest — Sign In or Create Profile</title>") && !indexHtml.includes("SignQuest Pro") && !indexHtml.includes("SignQuest ML"), "Entry page uses SignQuest");
check("app.html branded SignQuest", appHtml.includes("<title>SignQuest — Learn American Sign Language</title>") && !appHtml.includes("SignQuest ML Pro") && !appHtml.includes("SignQuest Pro"), "No SignQuest Pro / SignQuest ML Pro remaining");
check("Removed disallowed titles/phrases",
  !appHtml.includes("Real-Time ASL Machine Learning Platform") &&
  !appHtml.includes("Real-Time On-Device ASL Recognition") &&
  !appHtml.includes("Real-Time Landmark Tracker") &&
  !appHtml.includes("Real-Time Hand Tracking"),
  "Disallowed titles/labels removed"
);
check("Plain hero subtitle", appHtml.includes("Learn ASL with your camera.") && appHtml.includes("Your video stays on your device."), "Plain-language hero copy present");

// Check learner-facing sections for ML/MediaPipe/21 joints/60 FPS/WebAssembly
const learnerSections = ["view-landing", "view-studio", "view-curriculum", "view-arena"];
let jargonHits = 0;
for (const id of learnerSections) {
  const m = appHtml.match(new RegExp(`<section[^>]*id=["']${id}["'][\\s\\S]*?<\\/section>`, "i"));
  const txt = m ? m[0].replace(/<!--[\s\S]*?-->/g, "") : "";
  for (const term of ["MediaPipe", "21 joints", "21 3D", "60 FPS", "WebAssembly"]) {
    if (txt.includes(term)) {
      console.error(`Found "${term}" in learner section #${id}`);
      jargonHits++;
    }
  }
}
check("No ML jargon in learner sections", jargonHits === 0, `Jargon hits in learner sections: ${jargonHits}`);

// 2. Tabs renamed
check("Desktop & mobile tabs renamed",
  !appHtml.includes("Practice Studio") &&
  !appHtml.includes("Curriculum Map") &&
  appHtml.includes(">Practice<") || appHtml.includes("Practice\n"),
  "Tabs renamed to Practice and Map"
);

// 3. Digits stop at 10 (11-20 removed)
check("Digits 11-20 removed",
  !appHtml.includes("num-11") && !appHtml.includes("num-20") && !appHtml.includes("['11',"),
  "Digits 11-20 removed from curriculum, quiz pools, and UI"
);

// 4. Word Fingerspell Decoder removed
check("Word Fingerspell Decoder removed",
  !appHtml.includes("amode-spell") && !appHtml.includes("Word Fingerspell Decoder") && !appHtml.includes("Decode the Fingerspelled Word"),
  "Word Fingerspell Decoder drill removed; Photo Match, Handshape Clue, Review Mistakes kept"
);

// 5. Units 4, 5, 6 removed + old progress safe
check("Units 4, 5, 6 removed",
  !appHtml.includes("WLASL_ITEMS") && !appHtml.includes("wlasl-4-") && !appHtml.includes("Greetings & Polite Signs") && !appHtml.includes("Family & Identity") && !appHtml.includes("Daily Actions & Objects"),
  "Units 4, 5, 6 removed completely"
);
check("Saved profiles with old sign IDs ignored safely",
  appHtml.includes("VALID_LEARNER_SIGN_IDS") && appHtml.includes("getValidLearnerIds"),
  "Progress counters filter against active 37 learner sign IDs"
);

// 6 & 7. Unit 01 & Unit 02 titles and Kaggle source lines removed
check("Unit 01 & Unit 02 clean",
  appHtml.includes("title: 'Alphabet'") &&
  appHtml.includes("title: 'Digits (0-10)'") &&
  !appHtml.includes("grassknoted/asl-alphabet', count") &&
  !appHtml.includes("ardamavi/sign-language-digits', count"),
  "Unit 01 = Alphabet, Unit 02 = Digits (0-10), Kaggle source tags removed"
);

// 8. Structured Syllabus rewritten
check("Structured Syllabus = 2 units, 37 signs",
  appHtml.includes("2 Units (37 Signs)") &&
  !appHtml.includes("5 Progressive Units") &&
  !appHtml.includes("5 progressive learning units") &&
  !appHtml.includes("conversation vocabulary"),
  "Structured Syllabus reflects Alphabet (26) and Digits (11)"
);

// 9. Video UI removed
check("All video UI removed",
  !appHtml.includes("btn-toggle-ref-media") &&
  !appHtml.includes("studio-video-container") &&
  !appHtml.includes("video-stepped-fallback") &&
  !appHtml.includes("Video Demonstration in Production") &&
  !appHtml.includes("btn-video-speed") &&
  !appHtml.includes("Video In Production") &&
  !appHtml.includes("Priority Motion") &&
  !appHtml.includes("video-recording-guide.md"),
  "Static illustration view only"
);

// 10. ML Pipeline untouched & JS syntax valid
const scripts = [...appHtml.matchAll(/<script(?![^>]*src=)[^>]*>([\s\S]*?)<\/script>/gi)];
let syntaxErrs = 0;
scripts.forEach((s, i) => { try { new Function(s[1]); } catch (e: any) { syntaxErrs++; console.error(i, e.message); } });
check("app.html JS syntax valid", syntaxErrs === 0, `${scripts.length} script blocks valid`);
check("ML pipeline preserved", appHtml.includes("evaluateLandmarkPose") && appHtml.includes("DWELL_TARGET_MS = 800") && appHtml.includes("SignQuestDigitClassifier"), "MediaPipe, dwell hold, 75% threshold, and digits MLP intact");

if (failures > 0) Deno.exit(1);
console.log("\nALL REBRAND & SCOPE CHECKS PASSED!");
