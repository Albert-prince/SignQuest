// inspect_logic.ts
const html = Deno.readTextFileSync('C:/duoling/SignQuest/index.html');

function printSnippet(title: string, startMatch: string, endMatch: string) {
  console.log(`\n=== ${title} ===`);
  const start = html.indexOf(startMatch);
  if (start === -1) {
    console.log('START NOT FOUND:', startMatch);
    return;
  }
  const end = html.indexOf(endMatch, start);
  if (end === -1) {
    console.log('END NOT FOUND:', endMatch);
    console.log(html.slice(start, start + 500));
    return;
  }
  console.log(html.slice(start, end + endMatch.length));
}

printSnippet('PIN HASH & VERIFY', 'async function hashPin(', 'return verifyPin(');
printSnippet('CONFIRM SIGN MASTERY', 'async function confirmSignMastery(', 'function closeSignResultsModal(');
printSnippet('MASTER BUTTON IN STUDIO', '<button id="btn-master-sign"', '</button>');
printSnippet('LANDING VIEW RENDER', 'function renderLandingView()', 'function handleStartLearning()');
