// SignQuest/scratch/verify_skip_link_fix.ts
const html = Deno.readTextFileSync("SignQuest/index.html");

let failures = 0;
function check(name: string, cond: boolean, msg: string) {
  console.log(`[${cond ? "PASS" : "FAIL"}] ${name}: ${msg}`);
  if (!cond) failures++;
}

// 1. "Start guided tour" skip link removed
check(
  "Removed Start guided tour link",
  !html.includes("Start guided tour") && !html.includes('href="#sq-tour-launch"'),
  "No top 'Start guided tour' link or #sq-tour-launch href remains"
);

// 2. Skip to main content kept and hidden until focus
check(
  "Skip to main content link present",
  html.includes('<a id="skip-link" href="#main-content" class="skip-link">Skip to main content</a>'),
  "Single skip link targeting #main-content is present"
);

check(
  "Skip link hidden by default & visible on focus",
  html.includes("top: -120px;") &&
    html.includes("opacity: 0;") &&
    html.includes("pointer-events: none;") &&
    html.includes(".skip-link:focus") &&
    html.includes("opacity: 1;") &&
    html.includes("pointer-events: auto;"),
  "CSS hides .skip-link off-screen with opacity:0 until :focus"
);

check(
  "Main content focusable target",
  html.includes('<main id="main-content" tabindex="-1"'),
  "#main-content has tabindex=-1 for skip link focus target"
);

// 3. Three guided tour entry points intact
check(
  "Tour entry 1: Landing 'Take a Quick Tour'",
  html.includes('onclick="takeQuickTour()"') && html.includes("function takeQuickTour()"),
  "Landing page quick tour button intact"
);

check(
  "Tour entry 2: Accessibility Settings '#sq-tour-launch'",
  html.includes('id="sq-tour-launch"') && html.includes('onclick="startTour(); closeA11ySettings();"'),
  "Accessibility panel tour button intact"
);

check(
  "Tour entry 3: Help panel 'Take Tour'",
  html.includes('onclick="closeScreenHelp(); startTour();"'),
  "Help modal tour button intact"
);

check(
  "startTour() function & overlay intact",
  html.includes("function startTour()") && html.includes('id="sq-tour-overlay"'),
  "Tour controller and overlay present"
);

// 4. JS syntax check
const scriptBlocks = [...html.matchAll(/<script(?![^>]*src=)[^>]*>([\s\S]*?)<\/script>/gi)];
let syntaxErrs = 0;
scriptBlocks.forEach((b, i) => {
  try {
    new Function(b[1]);
  } catch (e: any) {
    syntaxErrs++;
    console.error(`Script ${i} error:`, e.message);
  }
});
check("Inline JS syntax", syntaxErrs === 0, `${scriptBlocks.length} script blocks valid`);

if (failures > 0) {
  Deno.exit(1);
}
console.log("\nALL SKIP-LINK & TOUR ENTRY POINT CHECKS PASSED!");
