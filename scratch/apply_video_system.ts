const videoManifest = JSON.parse(await Deno.readTextFile('SignQuest/assets/video/manifest.json'));
let html = await Deno.readTextFile('SignQuest/index.html');

console.log('Original index.html length:', html.length);

// 1. Embed VIDEO_MANIFEST right after REFERENCE_MANIFEST
const refManifestIdx = html.indexOf('const REFERENCE_MANIFEST =');
if (refManifestIdx === -1) {
  console.error('REFERENCE_MANIFEST not found in index.html');
  Deno.exit(1);
}
const afterRefSemi = html.indexOf(';\n', refManifestIdx);
const newVideoManifestBlock = `;\n    const VIDEO_MANIFEST = ${JSON.stringify(videoManifest)}`;
html = html.substring(0, afterRefSemi) + newVideoManifestBlock + html.substring(afterRefSemi);
console.log('1. Embedded VIDEO_MANIFEST into index.html successfully.');

// 2. Add Reusable Video Component and Stepped Motion Fallback into studio media box
const targetContainerOld = `<div class="relative w-full aspect-square bg-slate-50 rounded-2xl overflow-hidden border border-slate-200 flex items-center justify-center">
              <img id="studio-reference-img" src="" alt="ASL Sign Reference Illustration" class="w-full h-full object-contain" />
              <video id="studio-reference-video" class="hidden w-full h-full object-cover" autoplay loop muted playsinline aria-label="ASL Sign Video Reference"></video>
              <div id="img-loading-placeholder" class="hidden absolute inset-0 flex items-center justify-center bg-slate-100 text-xs text-slate-500 font-medium">
                Loading reference...
              </div>`;

const targetContainerNew = `<div id="studio-media-frame" class="relative w-full aspect-square bg-slate-50 rounded-2xl overflow-hidden border border-slate-200 flex items-center justify-center">
              <img id="studio-reference-img" src="" alt="ASL Sign Reference Illustration" class="w-full h-full object-contain" />
              
              <!-- Reusable Accessible Video Player Component -->
              <div id="studio-video-container" class="hidden absolute inset-0 bg-slate-950 flex flex-col justify-between overflow-hidden text-white select-none">
                <!-- Video Element Area -->
                <div class="relative flex-1 w-full h-full flex items-center justify-center overflow-hidden">
                  <video id="studio-video-player"
                         class="w-full h-full object-contain"
                         playsinline
                         muted
                         loop
                         preload="metadata"
                         aria-label="ASL Sign Demonstration Video">
                    <source id="studio-video-src-mp4" src="" type="video/mp4" />
                    <source id="studio-video-src-webm" src="" type="video/webm" />
                  </video>

                  <!-- Center Play/Pause Overlay Button -->
                  <button id="btn-video-center-play" onclick="toggleVideoPlay()" 
                          class="focus-ring absolute w-14 h-14 rounded-full bg-slate-900/80 hover:bg-slate-900 text-white flex items-center justify-center shadow-lg transition backdrop-blur-xs transform hover:scale-105"
                          aria-label="Play or pause video">
                    <svg id="icon-center-play" class="w-6 h-6 ml-0.5 fill-current" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                    <svg id="icon-center-pause" class="hidden w-6 h-6 fill-current" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
                  </button>

                  <!-- Video Failed State Message -->
                  <div id="video-error-state" class="hidden absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-slate-900/95 space-y-2">
                    <div class="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                      <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
                    </div>
                    <p class="text-xs font-bold text-slate-200">Video Demonstration in Production</p>
                    <p class="text-[11px] text-slate-400 leading-tight">Authentic footage being recorded by Deaf educators. See the motion breakdown above.</p>
                    <button onclick="toggleReferenceMedia()" class="focus-ring mt-2 text-[10px] font-bold px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 hover:text-white">Back to Diagram</button>
                  </div>

                  <!-- Stepped Motion Graphic Fallback (When no video file exists) -->
                  <div id="video-stepped-fallback" class="hidden absolute inset-0 flex flex-col items-center justify-between p-5 bg-gradient-to-b from-slate-900 to-slate-950 text-center">
                    <div class="flex items-center justify-between w-full">
                      <span class="text-[10px] font-mono uppercase tracking-wider text-amber-400 font-bold">Stepped Motion Breakdown</span>
                      <span class="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">Video In Production</span>
                    </div>

                    <!-- 3 Stepped Stages (Start -> Stroke -> End) -->
                    <div class="grid grid-cols-3 gap-2 w-full my-auto">
                      <div class="p-2.5 rounded-xl bg-slate-800/90 border border-slate-700/80 flex flex-col items-center">
                        <span class="text-[9px] font-bold text-blue-400 uppercase tracking-wider">1. Start</span>
                        <div id="step-pos-start" class="text-xs font-extrabold text-white mt-1">Ready</div>
                        <div class="text-[9px] text-slate-400 mt-0.5 line-clamp-2">Initial handshape</div>
                      </div>
                      <div class="p-2.5 rounded-xl bg-blue-950/60 border border-blue-500/40 flex flex-col items-center relative">
                        <div class="absolute -top-2 px-1.5 py-0.2 rounded-full bg-blue-600 text-[8px] font-bold text-white uppercase tracking-wider">Motion</div>
                        <span class="text-[9px] font-bold text-blue-300 uppercase tracking-wider mt-0.5">2. Stroke</span>
                        <div id="step-pos-stroke" class="text-xs font-extrabold text-blue-200 mt-1">Move</div>
                        <div class="text-[9px] text-blue-300/80 mt-0.5 line-clamp-2">Directional path</div>
                      </div>
                      <div class="p-2.5 rounded-xl bg-slate-800/90 border border-slate-700/80 flex flex-col items-center">
                        <span class="text-[9px] font-bold text-emerald-400 uppercase tracking-wider">3. End</span>
                        <div id="step-pos-end" class="text-xs font-extrabold text-white mt-1">Hold</div>
                        <div class="text-[9px] text-slate-400 mt-0.5 line-clamp-2">Final position</div>
                      </div>
                    </div>

                    <!-- Written Movement Guide -->
                    <div class="p-2.5 rounded-xl bg-slate-800/60 border border-slate-700 w-full text-left">
                      <div class="text-[10px] font-bold text-slate-300 flex items-center gap-1">
                        <svg class="w-3 h-3 text-blue-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                        <span id="stepped-motion-title">Motion Cue</span>
                      </div>
                      <p id="stepped-motion-desc" class="text-[11px] text-slate-300 mt-0.5 leading-snug">Motion description</p>
                    </div>
                  </div>
                </div>

                <!-- Video Accessible Controls Bar -->
                <div class="p-2.5 bg-slate-900/95 border-t border-slate-800 flex items-center justify-between gap-2 text-xs">
                  <div class="flex items-center gap-1.5">
                    <!-- Play/Pause -->
                    <button id="btn-video-play-pause" onclick="toggleVideoPlay()" 
                            class="focus-ring p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white transition flex items-center justify-center"
                            aria-label="Play or pause demonstration">
                      <svg id="icon-bar-play" class="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                      <svg id="icon-bar-pause" class="hidden w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
                    </button>

                    <!-- Slow Motion 0.5x Toggle -->
                    <button id="btn-video-speed" onclick="toggleVideoSpeed()"
                            class="focus-ring px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[10px] font-mono font-bold text-slate-300 hover:text-white transition"
                            title="Toggle slow motion playback (0.5x speed)">
                      <span id="label-video-speed">1.0x</span>
                    </button>

                    <!-- Loop Toggle -->
                    <button id="btn-video-loop" onclick="toggleVideoLoop()"
                            class="focus-ring p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-blue-400 hover:text-blue-300 transition"
                            title="Toggle continuous looping">
                      <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
                    </button>

                    <!-- Mute Toggle -->
                    <button id="btn-video-mute" onclick="toggleVideoMute()"
                            class="focus-ring p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
                            title="Toggle audio mute">
                      <svg id="icon-video-unmuted" class="hidden w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>
                      <svg id="icon-video-muted" class="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/></svg>
                    </button>
                  </div>

                  <!-- Return to Diagram -->
                  <button onclick="toggleReferenceMedia()" 
                          class="focus-ring text-[10px] font-bold px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition">
                    Show Diagram
                  </button>
                </div>

                <!-- Text Captions -->
                <div id="sq-video-captions" class="p-2 bg-slate-900 border-t border-slate-800/80 text-[11px] text-slate-300 font-medium leading-relaxed">
                  <span class="text-blue-400 font-bold uppercase text-[9px] tracking-wider mr-1">Captions:</span>
                  <span id="sq-video-captions-text">ASL demonstration</span>
                </div>
              </div>

              <div id="img-loading-placeholder" class="hidden absolute inset-0 flex items-center justify-center bg-slate-100 text-xs text-slate-500 font-medium">
                Loading reference...
              </div>`;

if (!html.includes(targetContainerOld)) {
  console.error('Could not find targetContainerOld in index.html');
  Deno.exit(1);
}
html = html.replace(targetContainerOld, targetContainerNew);
console.log('2. Injected Reusable Video Player Component into index.html successfully.');

// 3. Update Video Player Controller functions and renderStudioSign
const oldVideoController = `let isVideoReferenceActive = false;
    function toggleReferenceMedia() {
      isVideoReferenceActive = !isVideoReferenceActive;
      const sign = SIGN_CATALOG[appState.currentSignIndex];
      renderStudioSign(appState.currentSignIndex);
    }`;

const newVideoController = `let isVideoReferenceActive = false;
    let currentVideoSpeed = 1.0;
    let isVideoLooping = true;

    function toggleReferenceMedia() {
      isVideoReferenceActive = !isVideoReferenceActive;
      const sign = SIGN_CATALOG[appState.currentSignIndex];
      renderStudioSign(appState.currentSignIndex);
      if (isVideoReferenceActive) {
        announceLive('Viewing motion guide demonstration.');
      } else {
        announceLive('Viewing reference diagram.');
      }
    }

    function toggleVideoPlay() {
      const videoEl = document.getElementById('studio-video-player');
      if (!videoEl || videoEl.classList.contains('hidden')) return;
      if (videoEl.paused) {
        videoEl.play().then(() => updateVideoPlayIcons(true)).catch(() => updateVideoPlayIcons(false));
      } else {
        videoEl.pause();
        updateVideoPlayIcons(false);
      }
    }

    function updateVideoPlayIcons(isPlaying) {
      const cPlay = document.getElementById('icon-center-play');
      const cPause = document.getElementById('icon-center-pause');
      const bPlay = document.getElementById('icon-bar-play');
      const bPause = document.getElementById('icon-bar-pause');
      const btnCenter = document.getElementById('btn-video-center-play');

      if (cPlay) cPlay.classList.toggle('hidden', isPlaying);
      if (cPause) cPause.classList.toggle('hidden', !isPlaying);
      if (bPlay) bPlay.classList.toggle('hidden', isPlaying);
      if (bPause) bPause.classList.toggle('hidden', !isPlaying);
      if (btnCenter) btnCenter.classList.toggle('opacity-0', isPlaying);
    }

    function toggleVideoSpeed() {
      const videoEl = document.getElementById('studio-video-player');
      currentVideoSpeed = (currentVideoSpeed === 1.0) ? 0.5 : 1.0;
      if (videoEl) videoEl.playbackRate = currentVideoSpeed;
      const speedLabel = document.getElementById('label-video-speed');
      if (speedLabel) speedLabel.textContent = \`\${currentVideoSpeed.toFixed(1)}x\`;
      announceLive(\`Video playback speed set to \${currentVideoSpeed}x\`);
    }

    function toggleVideoLoop() {
      const videoEl = document.getElementById('studio-video-player');
      isVideoLooping = !isVideoLooping;
      if (videoEl) videoEl.loop = isVideoLooping;
      const btn = document.getElementById('btn-video-loop');
      if (btn) {
        btn.classList.toggle('text-blue-400', isVideoLooping);
        btn.classList.toggle('text-slate-500', !isVideoLooping);
      }
      announceLive(\`Video looping \${isVideoLooping ? 'enabled' : 'disabled'}\`);
    }

    function toggleVideoMute() {
      const videoEl = document.getElementById('studio-video-player');
      if (!videoEl) return;
      videoEl.muted = !videoEl.muted;
      const mIcon = document.getElementById('icon-video-muted');
      const uIcon = document.getElementById('icon-video-unmuted');
      if (mIcon) mIcon.classList.toggle('hidden', !videoEl.muted);
      if (uIcon) uIcon.classList.toggle('hidden', videoEl.muted);
    }

    function renderSteppedFallback(sign, vMeta) {
      const startEl = document.getElementById('step-pos-start');
      const strokeEl = document.getElementById('step-pos-stroke');
      const endEl = document.getElementById('step-pos-end');
      const titleEl = document.getElementById('stepped-motion-title');
      const descEl = document.getElementById('stepped-motion-desc');

      if (titleEl) titleEl.textContent = \`\${sign.word} • Motion Guide\`;
      if (descEl) descEl.textContent = sign.movement || vMeta.movementDescription || 'Follow the direction indicator';

      if (sign.id === 'alpha-J') {
        if (startEl) startEl.textContent = 'I-Fist';
        if (strokeEl) strokeEl.textContent = 'J-Hook Curve';
        if (endEl) endEl.textContent = 'Curved Pinky';
      } else if (sign.id === 'alpha-Z') {
        if (startEl) startEl.textContent = '1-Finger';
        if (strokeEl) strokeEl.textContent = 'Z-Trace';
        if (endEl) endEl.textContent = 'Slash Out';
      } else if (sign.unit === 2) {
        if (startEl) startEl.textContent = 'Base 10 Hand';
        if (strokeEl) strokeEl.textContent = 'Flick/Twist';
        if (endEl) endEl.textContent = 'Target Digit';
      } else {
        if (startEl) startEl.textContent = 'Initial Pose';
        if (strokeEl) strokeEl.textContent = 'Trajectory';
        if (endEl) endEl.textContent = 'Final Pose';
      }
    }`;

if (!html.includes(oldVideoController)) {
  console.error('Could not find oldVideoController in index.html');
  Deno.exit(1);
}
html = html.replace(oldVideoController, newVideoController);
console.log('3. Injected full video playback controller methods successfully.');

// 4. Update renderStudioSign to handle motion signs and video container
const oldRenderSignCode = `const mediaBtn = document.getElementById('btn-toggle-ref-media');

      // Video playback support for WLASL items
      const hasVideo = sign.datasetFile && sign.datasetFile.endsWith('.mp4');
      if (mediaBtn) {
        mediaBtn.classList.toggle('hidden', !hasVideo);
        mediaBtn.textContent = isVideoReferenceActive ? 'Show Diagram' : 'Motion Clip';
      }

      const placeholderEl = document.getElementById('studio-reference-placeholder');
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

const newRenderSignCode = `const mediaBtn = document.getElementById('btn-toggle-ref-media');
      const vidContainer = document.getElementById('studio-video-container');
      const videoEl = document.getElementById('studio-video-player');
      const fallbackEl = document.getElementById('video-stepped-fallback');
      const errorEl = document.getElementById('video-error-state');
      const placeholderEl = document.getElementById('studio-reference-placeholder');
      const placeholderName = document.getElementById('studio-placeholder-sign-name');
      const placeholderDesc = document.getElementById('studio-placeholder-desc');
      const captionsText = document.getElementById('sq-video-captions-text');

      const vMeta = (typeof VIDEO_MANIFEST !== 'undefined' && VIDEO_MANIFEST[sign.id]) || {};
      const isMotionSign = vMeta.isMotion || vMeta.hasVideo || 
                           sign.id === 'alpha-J' || sign.id === 'alpha-Z' ||
                           (sign.unit === 2 && ['num-10', 'num-11', 'num-12', 'num-13', 'num-14', 'num-15', 'num-16', 'num-17', 'num-18', 'num-19', 'num-20'].includes(sign.id)) ||
                           sign.unit >= 4;

      if (mediaBtn) {
        mediaBtn.classList.toggle('hidden', !isMotionSign);
        mediaBtn.textContent = isVideoReferenceActive ? 'Show Diagram' : 'Motion Guide';
        mediaBtn.title = isMotionSign ? 'View animated step-by-step motion demonstration' : 'Motion demonstration';
      }

      const imgSrc = getSignImageSource(sign);

      if (isMotionSign && isVideoReferenceActive) {
        // Show Reusable Video Container
        if (imgEl) imgEl.classList.add('hidden');
        if (placeholderEl) placeholderEl.classList.add('hidden');
        if (vidContainer) vidContainer.classList.remove('hidden');

        if (captionsText) {
          captionsText.textContent = vMeta.captions || \`\${sign.word}: \${sign.handshape}. Movement: \${sign.movement}.\`;
        }

        const speedLabel = document.getElementById('label-video-speed');
        if (speedLabel) speedLabel.textContent = \`\${currentVideoSpeed.toFixed(1)}x\`;

        // Check if genuine local video clip exists
        if (vMeta.hasVideo && vMeta.mp4) {
          if (fallbackEl) fallbackEl.classList.add('hidden');
          if (errorEl) errorEl.classList.add('hidden');
          if (videoEl) {
            videoEl.classList.remove('hidden');
            const srcMp4 = document.getElementById('studio-video-src-mp4');
            const srcWebm = document.getElementById('studio-video-src-webm');
            if (srcMp4) srcMp4.src = vMeta.mp4;
            if (srcWebm) srcWebm.src = vMeta.webm || '';
            videoEl.poster = vMeta.poster || '';
            videoEl.playbackRate = currentVideoSpeed;
            videoEl.loop = isVideoLooping;
            videoEl.load();

            const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches || 
                                         (typeof a11yState !== 'undefined' && a11yState.reducedMotion);

            if (!prefersReducedMotion) {
              videoEl.play().then(() => updateVideoPlayIcons(true)).catch(() => updateVideoPlayIcons(false));
            } else {
              updateVideoPlayIcons(false);
            }

            videoEl.onerror = function() {
              videoEl.classList.add('hidden');
              if (fallbackEl) fallbackEl.classList.remove('hidden');
              renderSteppedFallback(sign, vMeta);
            };
          }
        } else {
          // No video file exists yet — show clean animated stepped motion fallback
          if (videoEl) {
            videoEl.pause();
            videoEl.classList.add('hidden');
          }
          if (errorEl) errorEl.classList.add('hidden');
          if (fallbackEl) fallbackEl.classList.remove('hidden');
          renderSteppedFallback(sign, vMeta);
        }
      } else {
        // Show Diagram or Placeholder Image
        if (vidContainer) {
          vidContainer.classList.add('hidden');
          if (videoEl) {
            videoEl.pause();
            updateVideoPlayIcons(false);
          }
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
          if (imgEl) imgEl.classList.add('hidden');
          if (placeholderEl) {
            placeholderEl.classList.remove('hidden');
            if (placeholderName) placeholderName.textContent = sign.word;
            if (placeholderDesc) placeholderDesc.textContent = sign.handshape || sign.note || '';
          }
        }
      }`;

if (!html.includes(oldRenderSignCode)) {
  console.error('Could not find oldRenderSignCode in index.html');
  Deno.exit(1);
}
html = html.replace(oldRenderSignCode, newRenderSignCode);
console.log('4. Updated renderStudioSign motion clip handler successfully.');

// 5. Add Video & Asset Production Audit Dashboard to #view-dev
const oldDevSectionEnd = `</div>
    </section>`;

const newDevAuditDashboard = `</div>

      <!-- Video & Reference Asset Production Audit Dashboard -->
      <div class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <span class="text-xs font-bold uppercase tracking-wider text-blue-700 font-mono">Curriculum Production Audit</span>
            <h3 class="text-xl font-extrabold text-slate-900 mt-0.5">Video &amp; Reference Assets Inventory</h3>
            <p class="text-xs text-slate-600 mt-1">Audit status across all 89 curriculum signs: verified stills, recorded video clips, and missing media.</p>
          </div>
          <div class="flex items-center gap-2">
            <a href="missing_assets_report.md" target="_blank" class="focus-ring px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition">
              Audit Report (MD)
            </a>
            <a href="docs/video-recording-guide.md" target="_blank" class="focus-ring px-3 py-1.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white transition">
              Recording Guide →
            </a>
          </div>
        </div>

        <!-- Metric Badges -->
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-center">
            <div class="text-2xl font-extrabold text-slate-900 font-mono">89</div>
            <div class="text-[11px] font-semibold text-slate-500 mt-0.5">Total Signs</div>
          </div>
          <div class="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-center">
            <div class="text-2xl font-extrabold text-emerald-700 font-mono">26</div>
            <div class="text-[11px] font-semibold text-emerald-600 mt-0.5">Verified Stills (A–Z)</div>
          </div>
          <div class="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-center">
            <div id="dev-stat-missing-videos" class="text-2xl font-extrabold text-amber-700 font-mono">89</div>
            <div class="text-[11px] font-semibold text-amber-600 mt-0.5">Missing Video Clips</div>
          </div>
          <div class="p-3.5 rounded-2xl bg-blue-50 border border-blue-200 text-center">
            <div class="text-2xl font-extrabold text-blue-700 font-mono">30</div>
            <div class="text-[11px] font-semibold text-blue-600 mt-0.5">Priority Motion Signs</div>
          </div>
        </div>

        <!-- Filter Buttons -->
        <div class="flex flex-wrap items-center gap-2">
          <button onclick="filterDevAssetTable('all')" id="btn-dev-filter-all" class="focus-ring px-3 py-1 rounded-xl text-xs font-bold bg-slate-900 text-white transition">All Signs (89)</button>
          <button onclick="filterDevAssetTable('motion')" id="btn-dev-filter-motion" class="focus-ring px-3 py-1 rounded-xl text-xs font-bold bg-blue-100 hover:bg-blue-200 text-blue-900 transition">Priority Motion (30)</button>
          <button onclick="filterDevAssetTable('missing-video')" id="btn-dev-filter-missing-video" class="focus-ring px-3 py-1 rounded-xl text-xs font-bold bg-amber-100 hover:bg-amber-200 text-amber-900 transition">Missing Videos</button>
          <button onclick="filterDevAssetTable('has-still')" id="btn-dev-filter-has-still" class="focus-ring px-3 py-1 rounded-xl text-xs font-bold bg-emerald-100 hover:bg-emerald-200 text-emerald-900 transition">Verified Stills (26)</button>
          <button onclick="filterDevAssetTable('missing-still')" id="btn-dev-filter-missing-still" class="focus-ring px-3 py-1 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition">Missing Stills (63)</button>
        </div>

        <!-- Responsive Table -->
        <div class="border border-slate-200 rounded-xl overflow-hidden overflow-x-auto">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="bg-slate-50 border-b border-slate-200 text-slate-600 font-mono text-[11px]">
                <th class="py-2.5 px-3">Sign ID</th>
                <th class="py-2.5 px-3">Gloss / Word</th>
                <th class="py-2.5 px-3">Unit</th>
                <th class="py-2.5 px-3">Motion Type</th>
                <th class="py-2.5 px-3">Video Status</th>
                <th class="py-2.5 px-3">Still Status</th>
                <th class="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody id="dev-asset-table-body" class="divide-y divide-slate-100">
              <!-- Rendered by JavaScript -->
            </tbody>
          </table>
        </div>
      </div>
    </section>`;

const devPos = html.indexOf('id="view-dev"');
const devClosePos = html.indexOf('</section>', devPos);
if (devPos === -1 || devClosePos === -1) {
  console.error('Could not find #view-dev end in index.html');
  Deno.exit(1);
}
html = html.substring(0, devClosePos) + newDevAuditDashboard + html.substring(devClosePos + '</section>'.length);
console.log('5. Added Video & Asset Production Audit Dashboard to #view-dev.');

// 6. Add renderDevAssetAuditTable JavaScript function
const scriptEndIdx = html.lastIndexOf('</script>');
const devTableJs = `
    let devAssetFilter = 'all';

    function filterDevAssetTable(filter) {
      devAssetFilter = filter;
      ['all', 'motion', 'missing-video', 'has-still', 'missing-still'].forEach(f => {
        const btn = document.getElementById('btn-dev-filter-' + f);
        if (btn) {
          const isActive = f === filter;
          btn.className = isActive
            ? 'focus-ring px-3 py-1 rounded-xl text-xs font-bold bg-slate-900 text-white transition'
            : 'focus-ring px-3 py-1 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition';
        }
      });
      renderDevAssetAuditTable();
    }

    function renderDevAssetAuditTable() {
      const tbody = document.getElementById('dev-asset-table-body');
      if (!tbody) return;

      const items = SIGN_CATALOG || [];
      const vMap = (typeof VIDEO_MANIFEST !== 'undefined') ? VIDEO_MANIFEST : {};
      const rMap = (typeof REFERENCE_MANIFEST !== 'undefined') ? REFERENCE_MANIFEST : {};

      let filtered = items;
      if (devAssetFilter === 'motion') {
        filtered = items.filter(s => {
          const vm = vMap[s.id] || {};
          return vm.isMotion || s.id === 'alpha-J' || s.id === 'alpha-Z' || (s.unit === 2 && parseInt(s.id.replace('num-', '')) >= 10) || s.unit >= 4;
        });
      } else if (devAssetFilter === 'missing-video') {
        filtered = items.filter(s => !(vMap[s.id] && vMap[s.id].hasVideo));
      } else if (devAssetFilter === 'has-still') {
        filtered = items.filter(s => rMap[s.id] && rMap[s.id].status === 'verified');
      } else if (devAssetFilter === 'missing-still') {
        filtered = items.filter(s => !(rMap[s.id] && rMap[s.id].status === 'verified'));
      }

      let missingVideosCount = 0;
      items.forEach(s => {
        if (!(vMap[s.id] && vMap[s.id].hasVideo)) missingVideosCount++;
      });
      const missingCountEl = document.getElementById('dev-stat-missing-videos');
      if (missingCountEl) missingCountEl.textContent = missingVideosCount;

      tbody.innerHTML = filtered.map(sign => {
        const vm = vMap[sign.id] || {};
        const rm = rMap[sign.id] || {};
        const hasVideo = !!vm.hasVideo;
        const hasStill = rm.status === 'verified';
        const isMotion = !!vm.isMotion || sign.id === 'alpha-J' || sign.id === 'alpha-Z' || (sign.unit === 2 && parseInt(sign.id.replace('num-', '')) >= 10) || sign.unit >= 4;

        const videoBadge = hasVideo 
          ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">Has Video</span>'
          : '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">Missing Video</span>';

        const stillBadge = hasStill
          ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">Verified SVG</span>'
          : '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">Placeholder</span>';

        const motionBadge = isMotion
          ? '<span class="font-mono text-blue-600 font-bold">' + (vm.motionType || 'Dynamic') + '</span>'
          : '<span class="font-mono text-slate-400">Static</span>';

        return \`
          <tr class="hover:bg-slate-50/80 transition">
            <td class="py-2 px-3 font-mono text-[11px] font-bold text-slate-700">\${sign.id}</td>
            <td class="py-2 px-3 font-extrabold text-slate-900">\${sign.word}</td>
            <td class="py-2 px-3 text-slate-500">Unit \${sign.unit}</td>
            <td class="py-2 px-3">\${motionBadge}</td>
            <td class="py-2 px-3">\${videoBadge}</td>
            <td class="py-2 px-3">\${stillBadge}</td>
            <td class="py-2 px-3 text-right">
              <button onclick="navigateTo('studio'); selectSignById('\${sign.id}');" class="text-blue-600 hover:text-blue-800 font-bold hover:underline">
                Practice →
              </button>
            </td>
          </tr>
        \`;
      }).join('');
    }

    // Call renderDevAssetAuditTable on dev view render
    const origRenderDevView = typeof renderDevView === 'function' ? renderDevView : null;
    function renderDevViewPatched() {
      if (origRenderDevView) origRenderDevView();
      renderDevAssetAuditTable();
    }
    renderDevView = renderDevViewPatched;
`;

html = html.substring(0, scriptEndIdx) + devTableJs + html.substring(scriptEndIdx);
console.log('6. Injected renderDevAssetAuditTable JavaScript logic.');

await Deno.writeTextFile('SignQuest/index.html', html);
console.log('Successfully written updated SignQuest/index.html! New length:', html.length);
