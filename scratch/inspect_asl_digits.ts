// SignQuest/scratch/inspect_asl_digits.ts
const root = "Datasets/ASL Digits";

function getImageInfo(bytes: Uint8Array, ext: string): { width: number; height: number; color: string } {
  if (ext === ".png" && bytes.length >= 26) {
    // PNG IHDR: width at 16..19, height at 20..23, colorType at 25
    const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const width = dv.getUint32(16, false);
    const height = dv.getUint32(20, false);
    const colorType = bytes[25];
    const colorMap: Record<number, string> = {
      0: "greyscale",
      2: "RGB color",
      3: "indexed color",
      4: "greyscale+alpha",
      6: "RGBA color"
    };
    return { width, height, color: colorMap[colorType] || `png_type_${colorType}` };
  }
  if ((ext === ".jpg" || ext === ".jpeg") && bytes.length >= 4) {
    // Scan JPEG SOF0/SOF2 markers
    let i = 2;
    while (i + 9 < bytes.length) {
      if (bytes[i] !== 0xff) break;
      const marker = bytes[i + 1];
      const len = (bytes[i + 2] << 8) | bytes[i + 3];
      if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
        const height = (bytes[i + 5] << 8) | bytes[i + 6];
        const width = (bytes[i + 7] << 8) | bytes[i + 8];
        const comps = bytes[i + 9];
        const color = comps === 1 ? "greyscale" : comps === 3 ? "RGB/YCbCr color" : `${comps} channels`;
        return { width, height, color };
      }
      if (len < 2) break;
      i += 2 + len;
    }
  }
  return { width: 0, height: 0, color: "unknown" };
}

const docs: string[] = [];
const extCounts: Record<string, number> = {};
const resolutions = new Set<string>();
const colors = new Set<string>();
const signerPrefixes = new Set<string>();
const classCounts: Record<string, number> = {};
const testClassCounts: Record<string, number> = {};
const sampleFilenames: string[] = [];

function walk(dir: string) {
  for (const entry of Deno.readDirSync(dir)) {
    const full = `${dir}/${entry.name}`;
    if (entry.isDirectory) {
      walk(full);
    } else {
      const lower = entry.name.toLowerCase();
      if (lower.includes("readme") || lower.includes("license") || lower.endsWith(".txt") || lower.endsWith(".md") || lower.endsWith(".json") || lower.endsWith(".csv")) {
        docs.push(full);
        continue;
      }
      const dot = lower.lastIndexOf(".");
      const ext = dot >= 0 ? lower.slice(dot) : "(none)";
      extCounts[ext] = (extCounts[ext] || 0) + 1;

      if (sampleFilenames.length < 15) sampleFilenames.push(full);

      // Parse signer prefix if like hand1_0_bot_seg_1_cropped.jpeg
      const m = entry.name.match(/^(hand\d+|signer\d+|person\d+|p\d+|user\d+)[_-]/i);
      if (m) signerPrefixes.add(m[1].toLowerCase());

      // Class folder
      const parts = full.replace(root + "/", "").split("/");
      if (parts[0] === "asl_dataset_digits" && parts.length === 3) {
        classCounts[parts[1]] = (classCounts[parts[1]] || 0) + 1;
      } else if (parts[0] === "test" && parts.length === 3) {
        testClassCounts[parts[1]] = (testClassCounts[parts[1]] || 0) + 1;
      } else if (parts[0] === "test" && parts.length === 2) {
        testClassCounts["(root)"] = (testClassCounts["(root)"] || 0) + 1;
      }

      if (ext === ".png" || ext === ".jpg" || ext === ".jpeg") {
        // Read first 4KB for header
        const f = Deno.openSync(full, { read: true });
        const buf = new Uint8Array(4096);
        const n = f.readSync(buf) || 0;
        f.close();
        const info = getImageInfo(buf.subarray(0, n), ext);
        if (info.width > 0) resolutions.add(`${info.width}x${info.height}`);
        colors.add(info.color);
      }
    }
  }
}

walk(root);

console.log("=== DOCS / LICENSE FILES ===");
console.log(docs.length ? docs : "NONE FOUND");

console.log("\n=== FILE EXTENSIONS ===");
console.log(extCounts);

console.log("\n=== TRAIN CLASSES (asl_dataset_digits) ===");
console.log(classCounts);

console.log("\n=== TEST FOLDER ===");
console.log(testClassCounts);

console.log("\n=== RESOLUTIONS ===");
console.log([...resolutions]);

console.log("\n=== COLOR MODES ===");
console.log([...colors]);

console.log("\n=== DETECTED SIGNER PREFIXES ===");
console.log([...signerPrefixes].sort());

console.log("\n=== SAMPLE FILENAMES ===");
console.log(sampleFilenames);
