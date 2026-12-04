// fix_record_attempt.ts
const filePath = 'C:/duoling/SignQuest/index.html';
let html = Deno.readTextFileSync(filePath);

const oldCode = `if (options.mastered && options.awardStars) {
        existing.mastered = true;
        if (!profile.mastered) profile.mastered = [];
        if (!profile.mastered.includes(signId)) {
          profile.mastered.push(signId);
          profile.stars = (profile.stars || 0) + 10;
        }
        profile.mistakes = (profile.mistakes || []).filter(id => id !== signId);
      } else if (options.practiced || options.mastered) {
        existing.practiced = true;
        if (!profile.practiced) profile.practiced = [];
        if (!profile.practiced.includes(signId)) {
          profile.practiced.push(signId);
        }
        // No stars awarded for practice-only
      }`;

const newCode = `if (options.mastered) {
        existing.mastered = true;
        if (!profile.mastered) profile.mastered = [];
        if (!profile.mastered.includes(signId)) {
          profile.mastered.push(signId);
          if (options.awardStars) {
            profile.stars = (profile.stars || 0) + 10;
          }
        }
        profile.mistakes = (profile.mistakes || []).filter(id => id !== signId);
      }
      if (options.practiced) {
        existing.practiced = true;
        if (!profile.practiced) profile.practiced = [];
        if (!profile.practiced.includes(signId)) {
          profile.practiced.push(signId);
        }
      }`;

if (html.includes(oldCode)) {
  html = html.replace(oldCode, newCode);
  Deno.writeTextFileSync(filePath, html);
  console.log('Updated recordSignAttempt cleanly');
} else {
  console.error('Could not find oldCode in index.html');
}
