# SignQuest ML Pro — ASL Video Recording & Production Guide

This guide establishes the technical, pedagogical, and ethical standards for filming, compressing, and integrating authentic American Sign Language (ASL) demonstration clips for SignQuest ML Pro.

---

## 1. Ethical & Pedagogical Standards

1. **Fluent ASL Signers & Deaf Community Involvement**:
   - Demonstration videos must feature fluent ASL signers or Deaf educators. ASL is a complete visual-spatial language with distinct grammar, spatial relationships, and non-manual markers (facial expressions and head positions).
2. **Talent Permissions & Model Release**:
   - Obtain signed, explicit written consent and model releases from every filmed contributor before publishing. The release must specify non-commercial educational distribution in the SignQuest web application.
3. **Appropriate Non-Manual Markers (NMM)**:
   - Facial expressions, head nods, and brow movements are grammatical in ASL (e.g., questions, negation, affirmative cues). Ensure talent signs with natural grammatical expression.
4. **Apparel & Visual Contrast**:
   - Talent should wear a solid, non-patterned shirt contrasting with their skin tone (e.g., dark navy/black for lighter skin tones; soft grey/muted blue for darker skin tones).
   - Avoid jewelry, shiny rings, watches, or busy patterns that distract from handshapes or interfere with computer vision tracking.

---

## 2. Camera, Lighting & Studio Setup

| Element | Requirement | Practical Guidance |
|---|---|---|
| **Resolution & Framerate** | **1080p (1920×1080) @ 30 or 60 FPS** | Higher framerates (60 FPS) capture rapid finger flicking and twists smoothly without motion blur. |
| **Framing** | **Waist to Above Head (Medium Shot)** | Both hands, elbows, shoulders, neck, and full facial expressions must remain inside the frame throughout all movements. |
| **Orientation** | **Front-Facing (Learner POV)** | Talent faces the camera directly at chest/eye level. Avoid high or low angles. |
| **Lighting** | **Soft 3-Point Lighting** | Key light and fill light in front; background light to eliminate harsh cast shadows. Ambient lux should exceed 150 lux. |
| **Background** | **Solid, Neutral, Matte Backdrop** | Plain neutral grey, soft slate, or navy seamless paper. Zero clutter, wall art, or door frames in view. |
| **Pacing & Duration** | **2 to 4 Seconds per Sign** | 1. Neutral rest position (0.5s) → 2. Clear deliberate sign stroke (1–2s) → 3. Hold final position (0.5s) → 4. Return to rest. |

---

## 3. Clip Compression & Encoding Specifications

All raw footage dropped into `assets/video_incoming/` will be processed into two formats via our automated FFmpeg pipeline:

1. **MP4 Container (Universal Compatibility)**:
   - Video Codec: **H.264 (AVC)**, Profile: High, Level: 4.0
   - Pixel Format: `yuv420p` (standard 8-bit color supported by all mobile GPUs)
   - Bitrate: Capped with CRF 24 (~800–1200 kbps)
   - Max file size: **Target under 1.5 MB per clip**
   - Flags: `+faststart` (moov atom at start of file for instantaneous web streaming)
2. **WebM Container (Modern Open Web Standard)**:
   - Video Codec: **VP9**
   - Bitrate: Capped with CRF 32 (~600–900 kbps)
   - Target size: **Under 1.0 MB per clip**
3. **Poster Image & Still Extraction**:
   - High-contrast JPEG or SVG poster extracted at the key peak-stroke timestamp (typically $t = 1.0\text{s}$).

---

## 4. File Naming Convention

Name raw video clips **strictly by official Sign ID** before placing them in `assets/video_incoming/`:

- **Alphabet**: `alpha-A.mp4` through `alpha-Z.mp4`
- **Digits**: `num-0.mp4` through `num-20.mp4`
- **Controls**: `ctrl-space.mp4`, `ctrl-del.mp4`, `ctrl-nothing.mp4`
- **Vocabulary**: `wlasl-4-0.mp4` through `wlasl-6-38.mp4`

*(Alternative friendly naming such as `hello.mp4`, `water.mp4`, `digit_11.mp4` is also automatically matched by the ingestion script).*

---

## 5. Master Recording Checklist (89 Signs)

### Priority Phase 1: High-Priority Motion Signs (30 Signs)

These signs cannot be fully understood from static photos alone and require motion demonstration:

#### Unit 1: Alphabet Dynamic Traces (2 signs)
- [ ] `alpha-J` (Letter J — pinky traces a J-hook curve in the air)
- [ ] `alpha-Z` (Letter Z — index finger traces a zig-zag Z in the air)

#### Unit 2: Digits with Twists & Flicks (8 signs)
- [ ] `num-11` (Number 11 — index finger flicks upward twice off thumb)
- [ ] `num-12` (Number 12 — index and middle fingers flick upward twice)
- [ ] `num-15` (Number 15 — four extended fingers flutter downward twice)
- [ ] `num-16` (Number 16 — 10-hand/fist twists outward into 6-hand)
- [ ] `num-17` (Number 17 — 10-hand twists outward into 7-hand)
- [ ] `num-18` (Number 18 — 10-hand twists outward into 8-hand)
- [ ] `num-19` (Number 19 — 10-hand twists outward into 9-hand)
- [ ] `num-20` (Number 20 — index finger and thumb pinch together twice)

#### Unit 4: Greetings & Polite Phrases (6 signs)
- [ ] `wlasl-4-0` (HELLO — salute outward from temple with open B-hand)
- [ ] `wlasl-4-2` (PLEASE — circular rub on chest with flat open hand)
- [ ] `wlasl-4-3` (SORRY — circular rub on chest with A-fist)
- [ ] `wlasl-4-4` (YES — S-fist nods up and down like a head nodding)
- [ ] `wlasl-4-7` (NAME — H-fingers tap across each other twice)
- [ ] `wlasl-4-11` (UNDERSTAND — index finger flicks upward near temple)

#### Unit 5: Family & Identity (6 signs)
- [ ] `wlasl-5-12` (MOTHER — 5-hand thumb taps chin twice)
- [ ] `wlasl-5-13` (FATHER — 5-hand thumb taps forehead twice)
- [ ] `wlasl-5-14` (SISTER — L-hands move downward together to index touch)
- [ ] `wlasl-5-15` (BROTHER — L-hands move downward together from forehead)
- [ ] `wlasl-5-16` (FAMILY — F-hands circle outward and touch pinkies)
- [ ] `wlasl-5-20` (GIRL — A-thumb strokes down along jawline)

#### Unit 6: Daily Actions & Objects (7 signs)
- [ ] `wlasl-6-26` (EAT — squished O-hand taps lips repeatedly)
- [ ] `wlasl-6-27` (WATER — W-index finger taps chin twice)
- [ ] `wlasl-6-31` (CHAIR — curved U-fingers tap down onto base fingers twice)
- [ ] `wlasl-6-32` (HAPPY — flat open hands brush upward on chest repeatedly)
- [ ] `wlasl-6-34` (PLAY — Y-hands twist/shake side-to-side)
- [ ] `wlasl-6-35` (WORK — S-fist base taps top of other S-fist wrist twice)
- [ ] `wlasl-6-37` (TIME — index finger taps wrist watch location twice)

---

### Phase 2: Static Alphabet Signs (24 Signs)
- [ ] `alpha-A`
- [ ] `alpha-B`
- [ ] `alpha-C`
- [ ] `alpha-D`
- [ ] `alpha-E`
- [ ] `alpha-F`
- [ ] `alpha-G`
- [ ] `alpha-H`
- [ ] `alpha-I`
- [ ] `alpha-K`
- [ ] `alpha-L`
- [ ] `alpha-M`
- [ ] `alpha-N`
- [ ] `alpha-O`
- [ ] `alpha-P`
- [ ] `alpha-Q`
- [ ] `alpha-R`
- [ ] `alpha-S`
- [ ] `alpha-T`
- [ ] `alpha-U`
- [ ] `alpha-V`
- [ ] `alpha-W`
- [ ] `alpha-X`
- [ ] `alpha-Y`

### Phase 3: Static Digits & Controllers (16 Signs)
- [ ] `num-0` through `num-10` (11 signs)
- [ ] `num-13` & `num-14` (2 signs)
- [ ] `ctrl-space`, `ctrl-del`, `ctrl-nothing` (3 signs)

### Phase 4: Remaining Vocabulary Signs (19 Signs)
- [ ] Unit 4 Remaining: `wlasl-4-1` (GOODBYE), `wlasl-4-5` (NO), `wlasl-4-6` (THANK YOU), `wlasl-4-8` (NICE), `wlasl-4-9` (MEET), `wlasl-4-10` (DEAF)
- [ ] Unit 5 Remaining: `wlasl-5-17` (FRIEND), `wlasl-5-18` (BABY), `wlasl-5-19` (BOY), `wlasl-5-21` (MAN), `wlasl-5-22` (WOMAN), `wlasl-5-23` (NAME SIGN)
- [ ] Unit 6 Remaining: `wlasl-6-24` (BOOK), `wlasl-6-25` (DRINK), `wlasl-6-28` (HELP), `wlasl-6-29` (STOP), `wlasl-6-30` (SCHOOL), `wlasl-6-33` (LOVE), `wlasl-6-36` (LEARN), `wlasl-6-38` (AGAIN)
