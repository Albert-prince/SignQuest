const report = await Deno.readTextFile('SignQuest/mismatch_report.md');
console.log(report.substring(0, 1500));
