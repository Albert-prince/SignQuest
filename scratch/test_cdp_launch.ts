// test_cdp_launch.ts
const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const tempDir = await Deno.makeTempDir({ prefix: "chrome_test_" });

const port = 9333;
const p = new Deno.Command(chromePath, {
  args: [
    "--headless=new",
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${tempDir}`,
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-background-networking",
    "--disable-sync",
    "--disable-translate",
    "--hide-scrollbars",
    "--metrics-recording-only",
    "--mute-audio",
    "--no-sandbox",
    "--disable-setuid-sandbox",
    "--disable-dev-shm-usage",
    "about:blank"
  ],
  stdout: "piped",
  stderr: "piped"
}).spawn();

console.log("Spawned Chrome, waiting for port...");

let versionData = null;
for (let i = 0; i < 20; i++) {
  await new Promise(r => setTimeout(r, 300));
  try {
    const res = await fetch(`http://127.0.0.1:${port}/json/version`);
    if (res.ok) {
      versionData = await res.json();
      break;
    }
  } catch (_e) {
    // waiting
  }
}

if (versionData) {
  console.log("Connected to Chrome via CDP:", versionData.Browser);
} else {
  console.error("Could not connect to Chrome CDP");
}

p.kill();
try {
  await Deno.remove(tempDir, { recursive: true });
} catch (_e) {}
