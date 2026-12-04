// inspect_dwell.ts
const html = Deno.readTextFileSync('C:/duoling/SignQuest/index.html');
const lines = html.split('\n');
lines.forEach((line, idx) => {
  if (line.includes('isDwellHolding') || line.includes('confirmSignMastery') || line.includes('smoothedConfidence') || line.includes('appState.isNoCameraMode')) {
    console.log((idx + 1) + ': ' + line.trim().slice(0, 80));
  }
});
