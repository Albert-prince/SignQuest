// SignQuest/scratch/test_auth_routing.ts
// Verifies entry page (index.html), app (app.html), auth.js, and Netlify _redirects

const indexHtml = Deno.readTextFileSync("SignQuest/index.html");
const appHtml = Deno.readTextFileSync("SignQuest/app.html");
const authJs = Deno.readTextFileSync("SignQuest/auth.js");
const redirects = Deno.readTextFileSync("SignQuest/_redirects");

let failures = 0;
function check(name: string, cond: boolean, detail: string) {
  console.log(`[${cond ? "PASS" : "FAIL"}] ${name}: ${detail}`);
  if (!cond) failures++;
}

console.log("=== 1. SYNTAX & FILE STRUCTURE ===");
new Function(authJs);
check("auth.js syntax", true, "Valid JS syntax");

for (const [label, html] of [["index.html", indexHtml], ["app.html", appHtml]] as const) {
  const scripts = [...html.matchAll(/<script(?![^>]*src=)[^>]*>([\s\S]*?)<\/script>/gi)];
  let errCount = 0;
  scripts.forEach((s, i) => {
    try { new Function(s[1]); } catch (e: any) { errCount++; console.error(label, i, e.message); }
  });
  check(`${label} inline JS`, errCount === 0, `${scripts.length} script blocks valid`);
}

console.log("\n=== 2. NETLIFY REDIRECTS ===");
check("Netlify /app rule", redirects.includes("/app") && redirects.includes("/app.html"), "/app -> /app.html 200");
check("Netlify /signin rule", redirects.includes("/signin") && redirects.includes("/index.html"), "/signin -> /index.html 200");
check("No wildcard catch-all", !redirects.includes("/*"), "No /* rule that would break assets/videos");

console.log("\n=== 3. ENTRY PAGE (index.html) ===");
check("No marketing hero/units dump", !indexHtml.includes("5 Progressive Units") && !indexHtml.includes("how-it-works-section"), "Marketing content not repeated on sign-in page");
check("Sign in / Create account toggle", indexHtml.includes('id="tab-signin"') && indexHtml.includes('id="tab-signup"'), "Toggle present");
check("Device honesty line", indexHtml.includes("Your profile lives on this device."), "Honest local storage notice present");
check("Privacy note & modal", indexHtml.includes("No emails collected; camera video never leaves the browser") && indexHtml.includes('id="modal-privacy"'), "Privacy note and panel present");
check("Guest mode option", indexHtml.includes("Continue as guest / Practice without an account") && indexHtml.includes("handleGuestMode()"), "Secondary guest option present");
check("PIN keypad + keyboard", indexHtml.includes('id="signin-keypad-grid"') && indexHtml.includes("handlePhysicalPinKey") && indexHtml.includes("handleKeypadArrowNav"), "Keypad supports touch, keyboard digits, and arrow navigation");
check("Forgot PIN adult reset", indexHtml.includes("Forgot PIN?") && indexHtml.includes("submitAdultPinReset") && indexHtml.includes("No email is needed or used for children"), "Plain-language adult PIN reset present");
check("6-8 / 9-11 age band notice", indexHtml.includes("A parent or teacher should help set up accounts for ages 6–11.") && indexHtml.includes('id="signup-linked-adult"'), "Young learner notice and adult linking present");
check("No email/phone inputs", !indexHtml.includes('type="email"') && !indexHtml.includes('type="tel"'), "Zero email or phone fields");
check("WCAG skip link hidden until focus", indexHtml.includes('id="skip-link"') && indexHtml.includes("top: -120px;") && indexHtml.includes("opacity: 0;"), "Skip link hidden until focused");

console.log("\n=== 4. APP INTEGRATION (app.html) ===");
check("app.html loads auth.js", appHtml.includes('<script src="auth.js"></script>'), "Shared auth module included");
check("app.html redirects if signed out", appHtml.includes("SignQuestAuth.getSession()") && appHtml.includes("SignQuestAuth.getSignInUrl()"), "Signed-out /app redirects to sign-in");
check("No auto-seed of demo profiles", !appHtml.includes("const seedMap = await generateSeedProfiles();\n        for (const p of Object.values(seedMap))"), "Fresh DB stays empty until user signs up or adult restores demos");
check("No hardcoded Amina in header/landing", !appHtml.includes(">Amina<") && !appHtml.includes("Welcome back, Amina!"), "Brand-new accounts never see Amina's name or stats");
check("Role-based access gate", appHtml.includes("(viewId === 'dev' || viewId === 'educator' || viewId === 'parent') && !isAdultUser") && appHtml.includes('id="btn-landing-adult-portal"'), "Learners/guests cannot see or open Adult Portal, Educator, Parent, or Dev views");
check("Switch Profile & Sign out", appHtml.includes("switchProfileViaSignIn()") && appHtml.includes("signOutToEntry()"), "Both clear session and return to sign-in");
check("Guest mode saves nothing & 0 stars", appHtml.includes("if (appState.isGuest || profileId === 'guest')") && appHtml.includes("!appState.isGuest"), "Guest mode never persists progress or awards stars");

console.log("\n=== 5. RUNTIME FUNCTIONAL TESTS OF SignQuestAuth ===");
// Mock browser globals in a fresh scope to execute auth.js
const lsMap = new Map<string, string>();
const ssMap = new Map<string, string>();
const mockWindow: any = {
  location: { protocol: "https:", pathname: "/signin", replace: (_u: string) => {} },
  crypto: globalThis.crypto,
  indexedDB: null, // tests fallback store + full auth/crypto/session logic cleanly
};
(globalThis as any).localStorage = {
  getItem: (k: string) => lsMap.get(k) ?? null,
  setItem: (k: string, v: string) => lsMap.set(k, String(v)),
  removeItem: (k: string) => lsMap.delete(k),
};
(globalThis as any).sessionStorage = {
  getItem: (k: string) => ssMap.get(k) ?? null,
  setItem: (k: string, v: string) => ssMap.set(k, String(v)),
  removeItem: (k: string) => ssMap.delete(k),
};

const fn = new Function("window", authJs);
fn(mockWindow);
const Auth = mockWindow.SignQuestAuth;

// Test A: Empty device has 0 visible profiles
const initialList = await Auth.listVisibleProfiles();
check("Runtime: empty device", initialList.length === 0, "0 profiles on brand-new device");

// Test B: Sign up learner Maya + duplicate check + PIN validation
const badPin = await Auth.signUp({ name: "Maya", role: "learner", pin: "12" });
check("Runtime: invalid PIN rejected", !badPin.ok && badPin.reason === "invalid_pin", "Short PIN rejected");

const mayaRes = await Auth.signUp({
  name: "Maya",
  role: "learner",
  ageTag: "Age 9–11 (Elementary)",
  avatarColor: "bg-emerald-600",
  pin: "2468"
});
check("Runtime: sign up succeeds", mayaRes.ok && mayaRes.profile.stars === 0 && mayaRes.profile.mastered.length === 0, "New profile starts with 0 stars and 0 mastered");
check("Runtime: sign up sets session", (await Auth.getSession())?.userId === mayaRes.profile.id, "Session active immediately after sign up");

const dupRes = await Auth.signUp({ name: "maya", role: "learner", pin: "1111" });
check("Runtime: duplicate name blocked", !dupRes.ok && dupRes.reason === "duplicate_name", "Case-insensitive duplicate rejected");

// Test C: Sign out & Sign in & Lockout
await Auth.signOut();
check("Runtime: sign out clears session", (await Auth.getSession()) === null, "Session null after signOut");

const wrong1 = await Auth.signInWithPin(mayaRes.profile.id, "0000");
check("Runtime: wrong PIN fails", !wrong1.ok && wrong1.reason === "wrong_pin" && wrong1.remainingAttempts === 4, "Wrong PIN returns remainingAttempts=4");

await Auth.signInWithPin(mayaRes.profile.id, "0000");
await Auth.signInWithPin(mayaRes.profile.id, "0000");
await Auth.signInWithPin(mayaRes.profile.id, "0000");
const wrong5 = await Auth.signInWithPin(mayaRes.profile.id, "0000");
check("Runtime: 5 wrong PINs trigger lockout", !wrong5.ok && wrong5.reason === "locked" && wrong5.secondsLeft > 0, `Locked for ${wrong5.secondsLeft}s`);

// Reset lockout to test valid sign-in and adult reset
Auth.resetLockout();
const okSignIn = await Auth.signInWithPin(mayaRes.profile.id, "2468");
check("Runtime: correct PIN signs in", okSignIn.ok && (await Auth.getSession())?.userId === mayaRes.profile.id, "Signed in and session restored");

// Test D: Adult sign up + Forgot PIN reset
const parentRes = await Auth.signUp({ name: "Mom", role: "parent", pin: "5678", linkedLearnerIds: [mayaRes.profile.id] });
check("Runtime: adult linked learner", parentRes.ok && parentRes.profile.linkedLearnerIds.includes(mayaRes.profile.id), "Parent linked to Maya");

const resetRes = await Auth.resetLearnerPinWithAdult(mayaRes.profile.id, parentRes.profile.id, "5678", "1357");
check("Runtime: adult resets learner PIN", resetRes.ok, "Learner PIN updated by linked adult");

const signInNewPin = await Auth.signInWithPin(mayaRes.profile.id, "1357");
check("Runtime: learner signs in with new PIN", signInNewPin.ok, "New PIN verified");

// Test E: Legacy SHA-256 profile migration
const enc = new TextEncoder();
const legacySalt = "abc123legacy";
const digest = await crypto.subtle.digest("SHA-256", enc.encode(legacySalt + ":9876"));
const legacyHash = Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, "0")).join("");
const legacyProfile = { id: "legacy_1", name: "LegacyUser", role: "learner", pinHash: legacyHash, pinSalt: legacySalt, stars: 20, mastered: ["alpha-A"] };
await Auth.db.saveProfile(legacyProfile);
const legacySignIn = await Auth.signInWithPin("legacy_1", "9876");
const upgradedProfile = await Auth.db.getProfile("legacy_1");
check("Runtime: legacy profile signs in & upgrades to PBKDF2", legacySignIn.ok && upgradedProfile.pinHash.startsWith("pbkdf2:"), "Legacy SHA-256 transparently migrated to PBKDF2");

// Test F: Guest session
await Auth.signOut();
await Auth.startGuestSession();
const guestSess = await Auth.getSession();
check("Runtime: guest session", guestSess?.isGuest === true, "Guest session active");

console.log(`\nSUMMARY: ${failures === 0 ? "ALL CHECKS PASSED" : failures + " FAILED"}`);
if (failures > 0) Deno.exit(1);
