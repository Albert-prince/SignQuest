// inspect_master_btn.ts
const html = Deno.readTextFileSync('C:/duoling/SignQuest/index.html');
const lines = html.split('\n');
lines.forEach((line, idx) => {
  if (line.includes('confirmSignMastery') || line.includes('btn-master-sign') || line.includes('hashPin') || line.includes('verifyPin') || line.includes('recordSignAttempt')) {
    console.log((idx + 1) + ': ' + line.trim());
  }
});
