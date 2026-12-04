// Extract digits 0-9 from Wikimedia Commons Asl_alphabet_gallaudet.svg
// into 512x512 high-contrast reference cards matching alpha-[A-Z].svg.

const svgText = await Deno.readTextFile("C:/duoling/SignQuest/assets/Asl_alphabet_gallaudet.svg");
const gs = [...svgText.matchAll(/<g\s+[^>]*id="(g\d+)"[\s\S]*?<\/g>/g)];

const row4 = gs
  .filter(m => m[0].includes("272.87735"))
  .map(m => {
    const g = m[0];
    const id = m[1];
    const x = parseFloat((g.match(/x="([^"]+)"/) || [])[1] || "0");
    const textBlock = (g.match(/<text[\s\S]*?<\/text>/) || [""])[0];
    const digit = textBlock.replace(/<[^>]+>/g, "").trim();
    const paths = [...g.matchAll(/<path[^>]*d="([^"]+)"[^>]*>/g)];
    const glyphPath = paths.find(p => p[0].includes("Gallaudet")) || paths[paths.length - 1];
    return { id, x, digit, d: glyphPath ? glyphPath[1] : "" };
  })
  .sort((a, b) => a.x - b.x);

if (row4.length !== 10) {
  throw new Error(`Expected 10 digit groups, found ${row4.length}`);
}

// Compute bounding box of an SVG path 'd' string (supports M/m, L/l, H/h, V/v, Q/q, C/c, Z/z)
function getPathBBox(d: string) {
  const tokens = d.match(/[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+)(?:[eE][-+]?\d+)?/g) || [];
  let i = 0;
  let cx = 0, cy = 0;
  let sx = 0, sy = 0;
  let cmd = "";
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

  function addPt(px: number, py: number) {
    if (px < minX) minX = px;
    if (px > maxX) maxX = px;
    if (py < minY) minY = py;
    if (py > maxY) maxY = py;
  }

  function nextNum() {
    return parseFloat(tokens[i++]);
  }

  while (i < tokens.length) {
    if (/^[a-zA-Z]$/.test(tokens[i])) {
      cmd = tokens[i++];
      if (cmd === "z" || cmd === "Z") {
        cx = sx;
        cy = sy;
        continue;
      }
    }
    switch (cmd) {
      case "M": {
        cx = nextNum(); cy = nextNum(); sx = cx; sy = cy;
        addPt(cx, cy);
        cmd = "L";
        break;
      }
      case "m": {
        cx += nextNum(); cy += nextNum(); sx = cx; sy = cy;
        addPt(cx, cy);
        cmd = "l";
        break;
      }
      case "L": {
        cx = nextNum(); cy = nextNum(); addPt(cx, cy);
        break;
      }
      case "l": {
        cx += nextNum(); cy += nextNum(); addPt(cx, cy);
        break;
      }
      case "H": {
        cx = nextNum(); addPt(cx, cy);
        break;
      }
      case "h": {
        cx += nextNum(); addPt(cx, cy);
        break;
      }
      case "V": {
        cy = nextNum(); addPt(cx, cy);
        break;
      }
      case "v": {
        cy += nextNum(); addPt(cx, cy);
        break;
      }
      case "Q": {
        const x1 = nextNum(), y1 = nextNum();
        cx = nextNum(); cy = nextNum();
        addPt(x1, y1); addPt(cx, cy);
        break;
      }
      case "q": {
        const x1 = cx + nextNum(), y1 = cy + nextNum();
        cx += nextNum(); cy += nextNum();
        addPt(x1, y1); addPt(cx, cy);
        break;
      }
      case "C": {
        const x1 = nextNum(), y1 = nextNum(), x2 = nextNum(), y2 = nextNum();
        cx = nextNum(); cy = nextNum();
        addPt(x1, y1); addPt(x2, y2); addPt(cx, cy);
        break;
      }
      case "c": {
        const x1 = cx + nextNum(), y1 = cy + nextNum(), x2 = cx + nextNum(), y2 = cy + nextNum();
        cx += nextNum(); cy += nextNum();
        addPt(x1, y1); addPt(x2, y2); addPt(cx, cy);
        break;
      }
      default:
        throw new Error(`Unsupported SVG path command: ${cmd}`);
    }
  }
  return { minX, minY, maxX, maxY, width: maxX - minX, height: maxY - minY };
}

const manifestPath = "C:/duoling/SignQuest/assets/reference/manifest.json";
const manifest = JSON.parse(await Deno.readTextFile(manifestPath));

for (const item of row4) {
  if (!/^[0-9]$/.test(item.digit)) {
    throw new Error(`Unexpected digit label: ${item.digit}`);
  }
  const bbox = getPathBBox(item.d);
  // Target box inside 512x512 card: x=[96..416] (w=320), y=[74..366] (h=292)
  const scale = Math.min(300 / bbox.width, 280 / bbox.height, 16.0);
  const cxTarget = 256;
  const cyTarget = 220;
  const cxSrc = (bbox.minX + bbox.maxX) / 2;
  const cySrc = (bbox.minY + bbox.maxY) / 2;
  const tx = (cxTarget - cxSrc * scale).toFixed(2);
  const ty = (cyTarget - cySrc * scale).toFixed(2);

  const svgOut = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <title>ASL Digit ${item.digit} Reference</title>
  <desc>American Sign Language reference illustration for Number ${item.digit}. Source: Gallaudet Manual Alphabet (Ds13, Darren Stone, Marnanel, David Rakowski), Public Domain.</desc>
  <metadata>
    <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:cc="http://creativecommons.org/ns#">
      <cc:Work rdf:about="">
        <dc:title>ASL Number ${item.digit}</dc:title>
        <dc:creator>Ds13 / Darren Stone / Marnanel / David Rakowski</dc:creator>
        <dc:source>Wikimedia Commons (File:Asl_alphabet_gallaudet.svg)</dc:source>
        <dc:license rdf:resource="https://creativecommons.org/publicdomain/mark/1.0/"/>
        <dc:rights>Public Domain</dc:rights>
      </cc:Work>
    </rdf:RDF>
  </metadata>

  <rect width="512" height="512" fill="#FFFFFF" rx="24"/>
  <rect x="2" y="2" width="508" height="508" fill="none" stroke="#E2E8F0" stroke-width="2" rx="22"/>

  <g id="header">
    <rect x="136" y="24" width="240" height="28" rx="14" fill="#F8FAFC" stroke="#E2E8F0" stroke-width="1"/>
    <text x="256" y="43" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="700" fill="#475569" letter-spacing="1">UNIT 2 • ASL DIGITS</text>
  </g>

  <g id="hand-glyph" transform="translate(${tx}, ${ty}) scale(${scale.toFixed(4)})">
    <path d="${item.d}" fill="#0F172A" fill-opacity="1" stroke="#0F172A" stroke-width="0.3" stroke-linejoin="round"/>
  </g>

  <g id="label-badge">
    <rect x="176" y="388" width="160" height="46" rx="23" fill="#0F172A"/>
    <text x="256" y="419" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="22" font-weight="800" fill="#FFFFFF" letter-spacing="0.5">Number ${item.digit}</text>
  </g>

  <text x="256" y="460" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="600" fill="#475569">Learner View • Palm Facing Forward</text>
  <text x="256" y="486" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="10" font-weight="400" fill="#94A3B8">Wikimedia Commons • File:Asl_alphabet_gallaudet.svg • Public Domain</text>
</svg>
`;

  const outPath = `C:/duoling/SignQuest/assets/reference/num-${item.digit}.svg`;
  await Deno.writeTextFile(outPath, svgOut);
  console.log(`Wrote ${outPath} (bbox=${bbox.width.toFixed(2)}x${bbox.height.toFixed(2)}, scale=${scale.toFixed(2)})`);

  const id = `num-${item.digit}`;
  if (manifest[id]) {
    manifest[id].imagePath = `assets/reference/num-${item.digit}.svg`;
    manifest[id].source = "Ds13, Darren Stone, Marnanel, David Rakowski (Wikimedia Commons, File:Asl_alphabet_gallaudet.svg)";
    manifest[id].license = "Public Domain";
    manifest[id].status = "verified";
    manifest[id].altText = `American Sign Language Number ${item.digit} reference illustration from Gallaudet manual alphabet. Handshape: ${manifest[id].handshape}. Movement: ${manifest[id].movement}.`;
  }
}

await Deno.writeTextFile(manifestPath, JSON.stringify(manifest, null, 2));
console.log("Updated manifest.json for num-0..num-9");
