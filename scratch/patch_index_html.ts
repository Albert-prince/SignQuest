const manifest = JSON.parse(await Deno.readTextFile('SignQuest/assets/reference/manifest.json'));
let html = await Deno.readTextFile('SignQuest/index.html');

console.log('Original index.html length:', html.length);

// 1. Replace REFERENCE_MANIFEST
const startManifest = html.indexOf('const REFERENCE_MANIFEST =');
const targetEndStr = 'status":"verified"}};';
const endManifestIdx = html.indexOf(targetEndStr, startManifest);
if (startManifest === -1 || endManifestIdx === -1) {
  console.error('Could not locate REFERENCE_MANIFEST block in index.html');
  Deno.exit(1);
}
const endManifest = endManifestIdx + targetEndStr.length;

const newManifestBlock = `const REFERENCE_MANIFEST = ${JSON.stringify(manifest)};`;
html = html.substring(0, startManifest) + newManifestBlock + html.substring(endManifest);
console.log('1. Replaced REFERENCE_MANIFEST successfully.');

// 2. Replace getSignImageSource
const oldGetSignImg = `function getSignImageSource(sign) {
      if (!sign) return '';
      // 1. User uploaded custom test image in dataset explorer
      if (LOCAL_BLOBS[sign.classKey] && LOCAL_BLOBS[sign.classKey].length > 0) {
        return LOCAL_BLOBS[sign.classKey][0];
      }
      // 2. Primary: Official High-Contrast Teaching Illustration (assets/reference/)
      if (REFERENCE_MANIFEST[sign.id] && REFERENCE_MANIFEST[sign.id].imagePath) {
        return REFERENCE_MANIFEST[sign.id].imagePath;
      }
      // 3. Direct reference asset fallback
      if (sign.id) {
        return 'assets/reference/' + sign.id + '.svg';
      }
      // 4. Original Kaggle dataset image fallback (Training data remains untouched)
      return sign.localPath;
    }`;

const newGetSignImg = `function getSignImageSource(sign) {
      if (!sign) return null;
      // 1. User uploaded custom test image in developer explorer
      if (typeof LOCAL_BLOBS !== 'undefined' && LOCAL_BLOBS[sign.classKey] && LOCAL_BLOBS[sign.classKey].length > 0) {
        return LOCAL_BLOBS[sign.classKey][0];
      }
      // 2. Verified High-Contrast Teaching Illustration (assets/reference/)
      const m = REFERENCE_MANIFEST[sign.id];
      if (m && m.status === 'verified' && m.imagePath) {
        return m.imagePath;
      }
      // Strictly null when unverified or missing - learner views display placeholder card
      return null;
    }`;

if (!html.includes(oldGetSignImg)) {
  console.error('Could not find old getSignImageSource function');
  Deno.exit(1);
}
html = html.replace(oldGetSignImg, newGetSignImg);
console.log('2. Replaced getSignImageSource successfully.');

// 3. Add #studio-reference-placeholder into studio reference box
const oldRefContainer = `<img id="studio-reference-img" src="" alt="ASL Sign Reference Illustration" class="w-full h-full object-contain" />
              <video id="studio-reference-video" class="hidden w-full h-full object-cover" autoplay loop muted playsinline aria-label="ASL Sign Video Reference"></video>
              <div id="img-loading-placeholder" class="hidden absolute inset-0 flex items-center justify-center bg-slate-100 text-xs text-slate-500 font-medium">
                Loading reference...
              </div>`;

const newRefContainer = `<img id="studio-reference-img" src="" alt="ASL Sign Reference Illustration" class="w-full h-full object-contain" />
              <video id="studio-reference-video" class="hidden w-full h-full object-cover" autoplay loop muted playsinline aria-label="ASL Sign Video Reference"></video>
              <div id="img-loading-placeholder" class="hidden absolute inset-0 flex items-center justify-center bg-slate-100 text-xs text-slate-500 font-medium">
                Loading reference...
              </div>
              <!-- Clean Placeholder Card for In-Production / Unverified Signs -->
              <div id="studio-reference-placeholder" class="hidden absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-gradient-to-b from-slate-50 to-slate-100">
                <div class="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mb-3 shadow-xs">
                  <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
                </div>
                <span class="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200 mb-2">
                  Picture coming soon
                </span>
                <h4 id="studio-placeholder-sign-name" class="font-bold text-slate-900 text-base mb-1">Sign Name</h4>
                <p id="studio-placeholder-desc" class="text-xs text-slate-600 line-clamp-3 leading-relaxed mb-3">Written handshape description goes here.</p>
                <p class="text-[11px] text-slate-500 leading-tight">
                  Authentic video still currently in production by our ASL team.
                </p>
              </div>`;

if (!html.includes(oldRefContainer)) {
  console.error('Could not find oldRefContainer');
  Deno.exit(1);
}
html = html.replace(oldRefContainer, newRefContainer);
console.log('3. Added studio-reference-placeholder successfully.');

// 4. Update renderStudioSign logic
const oldRenderImgLogic = `if (hasVideo && isVideoReferenceActive) {
        if (imgEl) imgEl.classList.add('hidden');
        if (videoEl) {
          videoEl.classList.remove('hidden');
          const videoSrc = 'https://raw.githubusercontent.com/mhdadk/WLASL/master/data/videos/' + sign.datasetFile.replace('wlasl/', '');
          if (videoEl.src !== videoSrc) {
            videoEl.src = videoSrc;
          }
          videoEl.play().catch(function() {});
        }
      } else {
        if (videoEl) {
          videoEl.classList.add('hidden');
          try { videoEl.pause(); } catch(e) {}
        }
        if (imgEl) {
          imgEl.classList.remove('hidden');
          imgEl.src = getSignImageSource(sign);
          imgEl.alt = getSignAltText(sign);

          // Graceful Multi-Tier Fallback Cascade:
          // 1. New High-contrast reference SVG
          // 2. Local Kaggle dataset image
          // 3. Online Kaggle Github mirror
          // 4. Wikimedia SVG fallback
          imgEl.onerror = function() {
            if (!this.src.includes(sign.localPath)) {
              this.src = sign.localPath;
            } else if (this.src !== sign.mirrorUrl) {
              this.src = sign.mirrorUrl;
            } else if (this.src !== sign.fallbackSvg) {
              this.src = sign.fallbackSvg;
            }
          };
        }
      }`;

const newRenderImgLogic = `const placeholderEl = document.getElementById('studio-reference-placeholder');
      const placeholderName = document.getElementById('studio-placeholder-sign-name');
      const placeholderDesc = document.getElementById('studio-placeholder-desc');
      const imgSrc = getSignImageSource(sign);

      if (hasVideo && isVideoReferenceActive) {
        if (imgEl) imgEl.classList.add('hidden');
        if (placeholderEl) placeholderEl.classList.add('hidden');
        if (videoEl) {
          videoEl.classList.remove('hidden');
          const videoSrc = 'https://raw.githubusercontent.com/mhdadk/WLASL/master/data/videos/' + sign.datasetFile.replace('wlasl/', '');
          if (videoEl.src !== videoSrc) {
            videoEl.src = videoSrc;
          }
          videoEl.play().catch(function() {});
        }
      } else {
        if (videoEl) {
          videoEl.classList.add('hidden');
          try { videoEl.pause(); } catch(e) {}
        }
        if (imgSrc) {
          if (placeholderEl) placeholderEl.classList.add('hidden');
          if (imgEl) {
            imgEl.classList.remove('hidden');
            imgEl.src = imgSrc;
            imgEl.alt = getSignAltText(sign);
            imgEl.onerror = function() {
              this.classList.add('hidden');
              if (placeholderEl) {
                placeholderEl.classList.remove('hidden');
                if (placeholderName) placeholderName.textContent = sign.word;
                if (placeholderDesc) placeholderDesc.textContent = sign.handshape || sign.note || '';
              }
            };
          }
        } else {
          // No verified image exists yet - show clean placeholder card
          if (imgEl) imgEl.classList.add('hidden');
          if (placeholderEl) {
            placeholderEl.classList.remove('hidden');
            if (placeholderName) placeholderName.textContent = sign.word;
            if (placeholderDesc) placeholderDesc.textContent = sign.handshape || sign.note || '';
          }
        }
      }`;

if (!html.includes(oldRenderImgLogic)) {
  console.error('Could not find oldRenderImgLogic');
  Deno.exit(1);
}
html = html.replace(oldRenderImgLogic, newRenderImgLogic);
console.log('4. Updated renderStudioSign logic successfully.');

// 5. Update Credits modal with Gallaudet American Manual Alphabet
const oldCreditsCredit = `<div class="flex items-center justify-between">
            <h3 class="font-bold text-slate-900">SignQuest Teaching Illustrations &amp; Fonts</h3>
            <span class="font-mono text-[10px] px-2 py-0.5 rounded bg-slate-200 text-slate-800 font-bold">CC0 / SIL OFL</span>
          </div>
          <p class="text-slate-600 text-[11px] leading-relaxed">
            Vector reference poses produced by the SignQuest Vector Hand Engine (<code class="font-mono text-slate-800">assets/reference/</code>, CC0 1.0 Universal). Dyslexia-friendly reading powered by OpenDyslexic (Abelardo Gonzalez, SIL Open Font License).
          </p>`;

const newCreditsCredit = `<div class="flex items-center justify-between">
            <h3 class="font-bold text-slate-900">Gallaudet American Manual Alphabet</h3>
            <span class="font-mono text-[10px] px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">Public Domain (CC0)</span>
          </div>
          <p class="text-slate-600 text-[11px] leading-relaxed">
            Original manual alphabet font designed by David Rakowski (1991), vectorized and formatted by Darren Stone and Marnanel on Wikimedia Commons (<code class="font-mono text-slate-800">File:Asl alphabet gallaudet.svg</code>). Powers the verified high-contrast teaching illustrations for ASL Letters A through Z (<code class="font-mono text-slate-800">assets/reference/alpha-[A-Z].svg</code>). Non-letter signs display clean "Picture coming soon" cards while authentic video stills are produced. Dyslexia-friendly reading powered by OpenDyslexic (Abelardo Gonzalez, SIL Open Font License).
          </p>`;

if (!html.includes(oldCreditsCredit)) {
  console.error('Could not find oldCreditsCredit');
  Deno.exit(1);
}
html = html.replace(oldCreditsCredit, newCreditsCredit);
console.log('5. Updated About & Credits modal successfully.');

// 6. Update thumbnail fallbacks to clean placeholders
html = html.replaceAll(
  '<img src="${getSignImageSource(s)}" onerror="this.src=\'${s.mirrorUrl}\';" alt="${s.word}" class="w-full h-full object-cover" />',
  '${getSignImageSource(s) ? `<img src="${getSignImageSource(s)}" alt="${s.word}" class="w-full h-full object-contain" />` : `<div class="w-full h-full flex items-center justify-center text-[10px] font-bold text-slate-400 bg-slate-100">${s.shortLabel || s.word.substring(0,3)}</div>`}'
);

html = html.replaceAll(
  '<img src="${getSignImageSource(letterSign)}" onerror="this.src=\'${letterSign.mirrorUrl}\';" alt="Letter ${char}" class="w-full h-full object-cover" />',
  '${getSignImageSource(letterSign) ? `<img src="${getSignImageSource(letterSign)}" alt="Letter ${char}" class="w-full h-full object-contain" />` : `<div class="w-full h-full flex items-center justify-center text-xs font-bold text-slate-400 bg-slate-100">${char}</div>`}'
);

html = html.replaceAll(
  '<img src="${getSignImageSource(target)}" onerror="this.src=\'${target.mirrorUrl}\';" alt="${target.word}" class="w-full h-full object-cover" />',
  '${getSignImageSource(target) ? `<img src="${getSignImageSource(target)}" alt="${target.word}" class="w-full h-full object-contain" />` : `<div class="w-full h-full flex items-center justify-center text-xs font-bold text-slate-400 bg-slate-100">${target.shortLabel || target.word}</div>`}'
);

console.log('6. Replaced fallback thumbnail images with clean placeholder badges.');

await Deno.writeTextFile('SignQuest/index.html', html);
console.log('All index.html patches applied successfully! New length:', html.length);
