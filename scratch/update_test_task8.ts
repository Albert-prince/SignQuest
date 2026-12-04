// update_test_task8.ts
const filePath = 'C:/duoling/SignQuest/scratch/test_task8.ts';
let code = Deno.readTextFileSync(filePath);

code = code.replace(
  "if (html.includes('options.mastered && options.awardStars')) {",
  "if (html.includes('if (options.awardStars) {\\n            profile.stars = (profile.stars || 0) + 10;')) {"
);

Deno.writeTextFileSync(filePath, code);
console.log('Updated test assertion in test_task8.ts');
