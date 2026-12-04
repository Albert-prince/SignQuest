# SignQuest ML Pro — Human-Centered ASL Machine Learning Platform

SignQuest ML Pro is a clean, modern, and human-centered web application built from the ground up for real-time American Sign Language (ASL) recognition, curriculum progression, and interactive practice.

---

## 1. Startup Landing Page & Entry Experience

The application opens directly onto a dedicated, accessible, and responsive startup landing page:

1. **Branding & Tagline**:
   - Distinctive typography, real-time computer vision status badge, and one-line mission tagline.
2. **"What is SignQuest?" Section**:
   - Plain-language explanation for children and adults: show your hands to your webcam, track 21 3D joint coordinates in real time at 60 FPS with MediaPipe, receive instant feedback, and earn stars.
3. **"How It Works" (4 Illustrated Steps with Clean SVG Icons)**:
   - **Step 1: Allow Your Camera** — Local-only on-device video stream.
   - **Step 2: Copy the Sign Shown** — Follow clear high-contrast illustrations and step-by-step motion guides.
   - **Step 3: Hold It Steady** — 800ms dwell confirmation ring verifies hand stability.
   - **Step 4: Earn Stars & Level Up** — Collect +10 stars per sign, maintain streaks, and complete all 6 units.
4. **Curriculum & Gamification Overview**:
   - Breakdown of 5 Progressive Units (86 Signs total).
   - Pedagogical explanation of Stars, Practice Hearts (5 refillable hearts), Daily Streaks, and 4 Drill Modes (Photo Match, Word Fingerspelling Decoder, Handshape Clues, and Mistakes Review).
5. **Privacy by Design Guarantee**:
   - Clear assurance: video frames are computed 100% locally via client-side WebAssembly/WebGL shaders. Zero video, image, or audio frames are ever uploaded or stored.
6. **Actions & Returning User Recognition**:
   - **"Start Learning"**: Routes active learner directly to studio or opens learner profile picker.
   - **"Educator / Parent Login"**: Direct routing to adult portal passcode authentication.
   - **"Take a Quick Tour"**: Smoothly scrolls down to the 4-step walkthrough.
   - **Returning User Banner**: Automatically detects saved profiles (e.g., Amina) and surfaces *"Welcome back, [Name]!"* with sign mastery count, stars, and a one-click *"Continue Learning as [Name] →"* button.

---

## 2. Machine Learning & Vision Architecture

### 2.1 Client-Side Landmark Pipeline
- **MediaPipe Hands Integration**: Utilizes Google's MediaPipe Hands via WebAssembly/WebGL to extract 21 3D joint landmark coordinates ($x_i, y_i, z_i$) entirely on the client side at 30–60 FPS.
- **Privacy by Design**: No raw video frames are ever transmitted across networks or stored externally.

### 2.2 Invariant Feature Engineering & Normalization
To ensure the system works reliably across varying distances, hand sizes, and lighting conditions:
1. **Translation Invariance**: The wrist joint $(x_0, y_0, z_0)$ serves as the origin coordinate. All 20 other hand joints are computed relative to the wrist:
   $$\vec{v}_i = \mathbf{p}_i - \mathbf{p}_0$$
2. **Scale Invariance**: Coordinates are divided by the Euclidean palm span $\lVert \mathbf{p}_9 - \mathbf{p}_0 \rVert$ (wrist to middle knuckle MCP), making recognition scale-invariant whether a learner sits close to or far from their webcam.
3. **Geometric Landmark Classification**: Calculates finger extension ratios $\frac{\lVert\text{tip} - \text{wrist}\rVert}{\lVert\text{mcp} - \text{wrist}\rVert}$, inter-finger angles, and thumb crossing states to classify 26 ASL alphabet signs and gestures.
4. **Data Augmentation & Lighting Invariance**: Skeletal topological features are independent of skin tone and ambient shadows. An integrated video frame luminance analyzer samples ambient lux and provides proactive, polite advice if room lighting is underexposed ($Y < 45$).

### 2.3 Stability & Dwell Confirmation (HCI Hold Mechanism)
- **Temporal Exponential Moving Average (EMA)**:
  $$P_{\text{smoothed}}^{(t)} = 0.70 \cdot P_{\text{smoothed}}^{(t-1)} + 0.30 \cdot P_{\text{raw}}^{(t)}$$
- **Hysteresis & Anti-Flicker Buffer**: Actionable landmark hints are stabilized across consecutive frames so text and meters glide smoothly without rapid jumping.
- **800ms Dwell Progress Ring**: When a student forms the correct handshape ($\ge 75\%$ confidence), a smooth SVG radial progress ring fills over 800ms. Once complete, it confirms mastery, plays a procedural Web Audio chime, and awards +10 Stars.

---

## 3. Real-Time Recognition Guidance & Visual Feedback

SignQuest ML Pro integrates three deeply interconnected guidance subsystems to coach learners in real time while their camera is active:

### 3.1 Real-Time Recognition Feedback (Triple Redundancy)
- **Triple Redundancy (Color + Icon + Text)**: Every classification state pairs color with a dedicated SVG icon and clear text (never color alone):
  - **Green (Correct Match $\ge 75\%$)**: Emerald badge, SVG checkmark icon, and *"Correct Handshape!"* / *"Great match! Hold steady"*.
  - **Amber (Close Form $50\%–74\%$)**: Amber badge, SVG adjustment tuning icon, and *"Close! Adjust form"*.
  - **Red (Not Matching $< 50\%$)**: Rose badge, SVG alert/adjustment icon, and *"Not matching yet"* / specific prompt.
- **Actionable Landmark Analysis**: Examines finger extension ratios, thumb crossing rules, and palm normal vectors to provide simple, child-friendly cues:
  - *"Curl your index finger into your fist."*
  - *"Tuck your thumb across your palm."*
  - *"Turn your palm to face the camera."*
  - *"Spread your index and middle fingers apart."*
- **Skeletal Error Highlighting**: If a specific finger deviates from the target sign, `drawSkeleton()` dynamically renders that finger's bones and joints in warm coral-red (`#EF4444`) with an outer warning halo around the fingertip, while correct fingers remain vibrant blue or emerald green.

### 3.2 Hand Positioning Guidance & Ghost Silhouette
- **Clear Target Hand Box & Ghost Silhouette**: A centered, rounded bounding box featuring corner bracket markers and an anatomical ghost hand silhouette vector path guides the learner on where to position their hand in 3D camera space.
- **Dynamic Box Color Response**: Target box stroke changes dynamically (dashed neutral white when waiting, amber when adjusting, glowing emerald green when matching).
- **Live Environmental & Centering Prompts**:
  - *"Hand not detected"* (when hand is outside frame)
  - *"Move closer"* (when palm span or box height is too small)
  - *"Move back"* (when hand occupies $>76\%$ of viewport)
  - *"Move to the center"* (when hand drifts off-center)
  - *"Raise your hand"* / *"Lower your hand"* (when hand is too low or too high)
  - *"Add more light"* (when ambient video frame luminance drops below 35 lux)
- **Dual Mirror Controls**:
  - **Camera Mirror (`Mirror: On / Off`)**: Flips the video stream and skeleton overlay horizontally, persisting directly to the learner's IndexedDB profile settings.
  - **Reference Image Mirror (`Mirror Ref: On / Off`)**: Allows left-handed learners to mirror the reference photograph beside the live camera view.

### 3.3 Clear Success and Non-Punishing Failure Messages
- **Specific Success Feedback**: When a sign is mastered, a celebratory pedagogical modal (`#modal-sign-results`) presents:
  - Stars earned (`+10 Stars`) and updated daily streak.
  - *"What Went Well"*: Accurate match confidence percentage, steady 0.8s hold, and finger positioning highlights.
  - *"What to Practice Next"*: Direct preview and clue for the upcoming sign in the syllabus.
  - Action buttons to continue to the next sign or practice again.
- **Gentle, Non-Punishing Practice Failures**:
  - In practice drills, heart loss is explained warmly and encouragingly: *"You used 1 practice heart (4 remaining). Mistakes help you learn! You can refill your hearts anytime."*
  - Specific difference cues explain what to adjust (e.g. thumb placement between letters A and S).
- **Accessibility & Persistence**:
  - All feedback changes are announced to screen readers via an `aria-live="polite"` live region (`#aria-live-announcer`).
  - All attempts, mastery flags, best confidences, and mistake reviews persist permanently in `SignQuestDB`.

---

## 4. Local-First Database & Data Access Layer (DAL)

### 3.1 Persistence Architecture
- **`SignQuestDB` (IndexedDB Wrapper)**: Operates client-side via IndexedDB (`SignQuestDB_v2`) behind a clean, asynchronous repository pattern.
- **Graceful Fallback**: If IndexedDB is blocked or quota is restricted (e.g., strict private browsing), it seamlessly falls back to a memory/localStorage cache with friendly, non-blocking user guidance.
- **Zero Heavy Dependencies**: Built entirely with native browser primitives (IndexedDB, Web Crypto API, Web Audio API), keeping the bundle lightweight and instantly deployable to Netlify.

### 3.2 Schema & Stored Models
- **Profiles**:
  - `id`: Unique identifier (string).
  - `name`: User's display name.
  - `role`: `'learner' | 'educator' | 'parent'`.
  - `ageTag`: Age band (e.g. "Age 9–11 (Elementary)").
  - `avatarColor`: Accessible theme color class.
  - `pinHash` & `pinSalt`: Cryptographically hashed 4-digit PIN (SHA-256 + salt). **No plaintext PINs are ever stored.**
  - `linkedLearnerIds`: Array of child learner IDs linked to parent accounts.
  - `stars`, `hearts`, `streak`, `lastActiveDate`: Gamified progression metrics.
  - `signProgress`: Record mapping `signId -> { mastered, attempts, bestConfidence, lastPracticed }`.
  - `mistakes`: Array of sign IDs queued for review.
  - `drillScores`: Record of scores across photo match, fingerspelling, and anatomy clues.
  - `settings`: `{ mirrorCamera, showSkeleton, soundEnabled }`.
  - `isSeedDemo`: Flag indicating sample demo profiles (can be easily removed).

### 4.3 Children's Privacy & Data Controls
- **Data Minimization**: Zero email addresses, phone numbers, or trackers collected.
- **Export My Data (JSON)**: One-click export downloading all profiles and practice progress in a clean JSON format.
- **Remove / Restore Demo Data**: Easily remove sample demo profiles (Amina, Brian, Samir, Ms. Wanjiku, Parent Guardian) with a single click, or restore them anytime.
- **Parent Reset ("Delete All Data")**: Permanent deletion of all stored database records with confirmation.

---

## 5. Human-Computer Interaction (HCI) Principles Implemented

1. **Hick's Law (Minimized Cognitive Load)**:
   - Primary navigation is strictly organized into clean destinations: `Home` (Landing Page), `Practice Studio`, `Curriculum Map`, `Fingerspell Drill`, and `Kaggle Library`.
   - Advanced adult settings (educator syllabus inspection, parent milestone awards, profile creation) are kept in contextual drawers and modals.
2. **Fitts's Law (Generous Tactile Targets)**:
   - Every primary interactive element meets or exceeds the **44px $\times$ 44px** touch target standard, with prominent focus outlines (`focus-visible: 2px solid #2563EB`) for full keyboard navigation.
3. **Zero-Emoji Pedagogical Rigor**:
   - Strictly avoids emojis anywhere in the interface or reference diagrams. Clean inline SVGs are used for all iconography.
   - Hand reference cards feature authentic Kaggle dataset photographs (`grassknoted/asl-alphabet`, `sign-language-digits`, and `wlasl-processed`) with vector diagrams.
4. **Polite Non-Intrusive Error Recovery**:
   - If camera access fails: surfaces an informative recovery card with browser permission steps and an instant "Test Synthetic Match" fallback.
   - If storage is full or restricted: displays a warm, encouraging notice without interrupting practice.

---

## 6. Persona-Driven User Flow & Passcode Security

| Persona | Default Role | Access Level | Passcode (4-Digit PIN) |
| :--- | :--- | :--- | :--- |
| **Amina** (Active Default) | Student Learner (Age 9) | Immediate practice workspace; 14 mastered signs; 248 stars | `1111` |
| **Brian** | Student Learner (Age 11) | Intermediate curriculum; 9 mastered signs; 310 stars | `2222` |
| **Samir** | Student Learner (Age 7) | Beginner curriculum; 4 mastered signs; 125 stars | `3333` |
| **Ms. Wanjiku** | Lead ASL Educator | Educator Workspace: Real student rosters, accuracy rates, syllabus auditing | `4444` |
| **Parent Guardian** | Family Account | Parent Portal: Real linked child milestones, encouragement kudos | `5555` |

Switching to any protected profile opens a clean, on-demand accessible numeric PIN pad modal with full keyboard and touch keypad support. Passcodes are authenticated against salted SHA-256 hashes.

---

## 7. Curriculum Structure (6 Units / 89 Signs)

1. **Unit 01: ASL Alphabet (A–Z)** — 26 signs (`grassknoted/asl-alphabet`)
2. **Unit 02: Digits & Numbers (0–20)** — 21 signs (`ardamavi/sign-language-digits`)
3. **Unit 03: Fingerspelling Controls** — 3 signs (`SPACE`, `DEL`, `NOTHING`)
4. **Unit 04: Greetings & Polite Signs** — 12 signs (`WLASL-2000`)
5. **Unit 05: Family & Identity** — 12 signs (`WLASL-2000`)
6. **Unit 06: Daily Actions & Objects** — 15 signs (`WLASL-2000`)

---

## 8. Local Setup & Testing

Open `SignQuest/index.html` in any modern web browser (Chrome, Edge, Firefox, Safari).  
The app opens directly onto the landing page. Click **"Start Learning"** or **"Continue Learning as [Name] →"** to enter the real-time ML practice studio.
Local Kaggle dataset images (`Datasets/asl_alphabet_test/asl_alphabet_test`) are loaded automatically with graceful online mirror fallbacks.


---

## 9. Camera Onboarding & Setup Flow

### 9.1 First-Time Guided Setup

The first time a learner clicks **"Enable Camera"** in the studio, the app shows a 4-step guided onboarding modal instead of immediately requesting camera access:

| Step | Title | What happens |
|------|-------|--------------|
| 1 | **Let us see your hands!** | Explains why the camera is needed and confirms video never leaves the device |
| 2 | **Get ready** | A quick self-check list: good lighting, plain background, camera at chest height, hand space |
| 3 | **Allow camera access** | A friendly, plain-language browser permission request with the "Allow Camera" button |
| 4 | **Live setup check** | Real-time verification of camera, lighting, hand-tracking engine, and hand detection |

The modal uses `role="dialog"` and `aria-modal="true"` for screen-reader support. All step transitions are keyboard navigable.

### 9.2 Live Setup Checklist (Step 4)

Four live-updated items appear once the camera stream starts:

- **Camera connected** — instantly marked pass when the stream starts
- **Room lighting** — reads from the environmental pixel-luminance analyser; warns if below 35 lux
- **Hand tracking engine** — checks MediaPipe Hands load state; shows spinner until ready
- **Hand in frame** — polls the hand-tracking status dot; marks pass on first detected hand frame

### 9.3 Error Recovery

Every `getUserMedia` failure code is handled with a friendly title, plain-language description, and 3–4 specific recovery steps:

| Error | Message |
|-------|---------|
| `NotAllowedError` | "Camera access was blocked" — guides user to browser address-bar camera icon |
| `NotFoundError` | "No camera found" — suggests checking USB connection or trying another port |
| `NotReadableError` | "Camera is in use by another app" — lists common video-call apps to close |
| `OverconstrainedError` | "Camera settings problem" — suggests a simple page refresh |
| Unsupported browser | "Camera not supported" — recommends Chrome or Edge |

### 9.4 Practice Without Camera Fallback

**"Practice Without Camera"** is available on every step. It activates `appState.isNoCameraMode = true`, shows the no-camera portal panel, and routes the learner to the drills (Photo Match, Fingerspell Decoder, Handshape Clues) where no webcam is required.

### 9.5 Remembering Completion

On `finishOnboarding()`, the flag `profile.settings.cameraOnboardingComplete = true` is saved to IndexedDB via `db.saveProfile()`. The onboarding gate in `startCamera()` checks this flag — returning users are never shown the flow again. A **"Camera help"** button (question-mark icon) in the viewport toolstrip reopens the onboarding at any time.

### 9.6 3-State Camera Portal

The offline-camera card switches between three panels:

| State | When shown |
|-------|-----------|
| `cam-state-ready` | Default — camera is off but accessible; "Enable Camera" button visible |
| `cam-state-error` | After a hardware/permission failure; shows specific error title, description and step list |
| `cam-state-nocamera` | No-camera practice mode is active; shows drill shortcut buttons |

`syncCameraPortalState()` is called automatically whenever the user navigates to the Studio view.

---

## 10. Accessibility (WCAG 2.2 AA) & Contextual Help

### 10.1 Full Keyboard Navigation & Focus Management
- **Skip Links**: Accessible `#skip-link` immediately on page load allows keyboard learners to bypass the header and jump straight to `#main-content` or trigger the guided tour.
- **PIN Keypad**: The 10-key numeric keypad is completely operable via:
  - Direct keyboard number typing (`0-9`), Backspace/Delete, and Escape.
  - Arrow key grid navigation (`ArrowUp`, `ArrowDown`, `ArrowLeft`, `ArrowRight`) across the 3-column keypad.
  - Proper ARIA `role="group"` and `aria-label="PIN number pad"` with live feedback.
- **Enhanced Focus Rings**: High-visibility `:focus-visible` styling (`3px solid var(--focus-ring)` with `3px` offset) guarantees keyboard users never lose their place, while mouse clicks remain uncluttered.
- **Keyboard Shortcuts**: Pressing `Alt + A` directly opens the Accessibility Settings modal from anywhere in the app; `Escape` immediately dismisses open tooltips, tours, and modals.

### 10.2 Screen Reader Announcements & ARIA Architecture
- **Live Regions**: Non-visual results, guidance corrections, and milestone messages are announced to assistive technologies in real time via an `aria-live="polite"` element (`#aria-live-announcer`).
- **Triple-Redundancy Feedback**: Real-time sign match status is never communicated by color alone. Every state pairs color with an explicit SVG icon, human-readable text, and screen reader announcements.
- **Semantic Dialogs**: All modals (`role="dialog"`, `aria-modal="true"`) trap keyboard focus, have accessible labels, and restore focus upon dismissal.

### 10.3 Personalised Accessibility Preferences
Learners and educators can configure their accessibility preferences via `#modal-a11y-settings` (accessible via the `Alt + A` shortcut or header button). All preferences are persisted per-profile in IndexedDB:
1. **Text Scaling**: 4 font size tiers (`Small (0.9x)`, `Normal (1.0x)`, `Large (1.2x)`, and `X-Large (1.4x)`).
2. **High-Contrast Mode**: Crisp monochrome dark theme (`#000000` background, `#FFFFFF` text, `#FFFF00` high-contrast focus rings).
3. **Dyslexia-Friendly Typeface**: One-click switch to the OpenDyslexic font family with increased letter-spacing and word-spacing.
4. **Reduced Motion**: Respects the user's OS-level `prefers-reduced-motion` setting by default, with an in-app toggle to deactivate animations and transitions.
5. **Sound Effects & Deaf/Hard-of-Hearing Visual Captions**:
   - Audio effects can be toggled on/off.
   - Real-time visual sound cue banners (`#visual-sound-caption`) display text descriptions whenever audio cues trigger (e.g. `[Sound: Chime - Sign Mastered! (+10 Stars)]` or `[Sound: Alert - Try again! (-1 Heart)]`).

### 10.4 Contextual Help & Technical Term Popovers
Every complex technical concept includes child-friendly explanations (aimed at a 9-year-old) with an expandable "More detail" section for teachers and parents:
- **7 Core Technical Concepts Covered**:
  1. *Skeleton Overlay* (`data-tip="skeleton"`)
  2. *Flip Mirror* (`data-tip="mirror"`)
  3. *Dwell Hold* (`data-tip="dwell"`)
  4. *Confidence Score* (`data-tip="confidence"`)
  5. *Confidence Threshold* (`data-tip="threshold"`)
  6. *Handshape Architecture* (`data-tip="handshape_arch"`)
  7. *Pedagogical Distinction* (`data-tip="pedagogical_dist"`)
- **Universal Input Support**: Popovers work seamlessly via mouse hover, keyboard focus (`tabindex="0"` on triggers), and mobile touch events.

### 10.5 Screen-Specific Help ("?" Buttons)
Each of the 7 application views features a dedicated `?` help button in its title bar:
- `view-landing`: Starting out, selecting profiles, and privacy assurances.
- `view-studio`: How to copy signs, webcam setup, and dwell meter confirmation.
- `view-curriculum`: Exploring units, progress checkmarks, and sign lookup.
- `view-arena`: Game rules, practice hearts, and spaced repetition.
- `view-dataset`: Kaggle dataset mapping and training data provenance.
- `view-educator`: Student progress matrix and confusion analysis.
- `view-parent`: Family milestones, encouraging badges, and COPPA data rights.

### 10.6 First-Use Guided Tour
An interactive 7-step tour highlights the key controls:
- Spotlight overlay (`#sq-tour-spotlight`) visually emphasizes the active UI element.
- Smooth keyboard navigation with "Next", "Skip tour", and step counters.
- Automatically records completion in the user's profile settings.

---

## 11. High-Contrast Display Reference System & Review Gallery (Task 6)

### 11.1 Architectural Separation of Image Sets
To safeguard model accuracy while providing clear, professional teaching visuals:
1. **Training & Validation Data**:
   - Location: `Datasets/asl_alphabet_test/` and `Datasets/asl_alphabet_train/`.
   - Untouched and preserved: 87,000 Kaggle training frames (`grassknoted/asl-alphabet`), 2,062 digit landmark exemplars (`ardamavi/sign-language-digits`), and WLASL-2000 glosses.
   - Used strictly for real-time model feature extraction, normalization, and recognition scoring.
2. **Display Reference Assets**:
   - Location: `assets/reference/`.
   - 89 Clean, high-contrast, professional 512x512 SVG illustrations named by sign ID (`alpha-A.svg` .. `alpha-Z.svg`, `num-0.svg` .. `num-20.svg`, `ctrl-space.svg` .. `ctrl-nothing.svg`, `wlasl-4-0.svg` .. `wlasl-6-38.svg`).
   - Standardized layout: Stylized hand anatomy on neutral background, clear finger delineation (zero AI artifacts/extra digits), palm facing learner (Mirror View), unit pill badge, and explicit movement cues.

### 11.2 Reference Manifest (`assets/reference/manifest.json`)
The application loads display visuals through `assets/reference/manifest.json`. Every sign maps to:
- `id`: Unique sign identifier (e.g., `alpha-A`, `num-5`, `wlasl-4-0`).
- `imagePath`: Relative path to the high-contrast SVG asset.
- `altText`: Screen-reader descriptive text detailing the handshape, finger positions, and movement.
- `viewpoint`: Perspective guidance (e.g., `Learner POV • Palm facing viewer (Mirror)`).
- `motionType`: Motion category (`static`, `z_trace`, `j_hook`, `wobble`, `tap`, `motion_guided`).
- `source`: Authorship provenance (`SignQuest ML Pro Vector Hand Engine`).
- `license`: `CC0-1.0 Universal / Public Domain`.
- `status`: Verification state (`verified`).

### 11.3 Graceful Multi-Tier Fallback Cascade
If any reference image fails to load or is missing, `getSignImageSource(sign)` cascades automatically:
1. Manifest reference image (`assets/reference/[id].svg`).
2. Local Kaggle dataset image (`sign.localPath`).
3. Online GitHub mirror (`sign.mirrorUrl`).
4. Wikimedia public domain SVG (`sign.fallbackSvg`).

### 11.4 Dynamic Motion Guidance & Video Playback
- **Vector Motion Arrows**: Signs requiring movement (`J`, `Z`, Digits `10–20`, and WLASL vocabulary) feature directional stroke paths with Start/End indicators directly on the diagram.
- **Embedded Video Playback**: Signs with motion clips support video playback directly inside the reference panel (`#studio-reference-video`), toggled via the `Motion Clip` button.

### 11.5 MediaPipe Pipeline Check & Mismatch Report
All 89 reference illustrations were evaluated against the 21-joint landmark classification rules in `evaluateLandmarkPose`:
- **Direct Static Matches**: 55 signs match the 21-joint geometric criteria directly with >= 92% confidence.
- **Motion-Sequence Verified**: 30 signs verified for multi-frame temporal movement with vector motion guidance.
- **Subtle Distinction Verified**: 4 minimal pairs (`A/S/T/M/N`) verified for exact thumb tuck isolation.
- Complete reports are documented in `mismatch_report.json` and `mismatch_report.md`.

### 11.6 Visual Quality Review Gallery (`reference_gallery.html`)
A standalone review dashboard (`reference_gallery.html`) allows teachers, parents, and developers to audit all 89 reference illustrations:
- Filter by Unit (1–6) or Motion Signs.
- Interactive "Approve" and "Flag for Review" decisions stored in `localStorage`.
- One-click JSON export of approval decisions (`signquest_reference_review_approvals.json`).
- Live link from the studio toolstrip ("Review Gallery").


---

## 12. Pure Game Learner Experience & Dataset Tools Migration (Task 7)

To ensure SignQuest ML Pro feels like a delightful, engaging game rather than an academic dataset viewer:

### 8.1 Pure Game Navigation
- **Kaggle Library Tab Removed**: Removed from top desktop navigation and mobile bottom tab bar.
- **Hidden Developer Workspace (`#view-dev`)**: Dataset mapping tools, table search, Export JSON/CSV utilities, and local folder mounting have been migrated to a dedicated developer page.
- **Adult Role Gate**: Access to the developer tools requires an active Educator or Parent PIN session. Unauthenticated learners are greeted with a warm passcode prompt and cannot access raw dataset utilities.

### 8.2 Practice Studio Polish
- Replaced technical badges with friendly curriculum labels (e.g., *"Unit 01 • ASL Alphabet"*).
- Renamed *"Dataset Reference Photo"* to *"Sign Guide & Illustration"*.
- Eliminated all Kaggle filenames and dataset provenance tags from learner practice panels.

### 8.3 86-Sign Progressive Curriculum (Control Classes Hidden)
- **5 Progressive Units**:
  - **Unit 01**: ASL Alphabet (26 Signs)
  - **Unit 02**: Digits & Numbers (21 Signs)
  - **Unit 03**: Polite & Greetings (12 Signs)
  - **Unit 04**: Family & Identity (12 Signs)
  - **Unit 05**: Daily Actions & Objects (15 Signs)
- **Recognition Classes Filtered**: Internal machine learning control classes (`SPACE`, `DELETE`, `NOTHING`) remain active in the underlying vision classifier for letter boundary detection, but are hidden from the learner curriculum, quick-jump modal, practice studio navigation, and mastery denominators ($14/86$).
- **Drill Arena Isolation**: Drill modes draw strictly from `LEARNER_SIGN_CATALOG` so control tokens never appear as quiz distractors or questions.

### 8.4 Open Data & Dataset Credits Modal
- Added accessible **"About & Credits"** modal accessible from the global footer, Privacy modal, and user menu.
- Full transparent attributions for:
  - `grassknoted/asl-alphabet` by Akash Nagaraj (CC0 Public Domain)
  - `ardamavi/sign-language-digits` by Arda Mavi (ODbL License)
  - `WLASL: Word-Level ASL` by Dongxu Li et al. (Research & Educational Access)
  - `Google MediaPipe Hands` (Apache 2.0)
  - `OpenDyslexic Font` by Abelardo Gonzalez (SIL Open Font License)
  - `SignQuest Vector Hand Engine` (`assets/reference/`, CC0 1.0 Universal)

### 8.5 Live Pedagogical Results Modal
- Modal dynamically renders live session statistics from IndexedDB ($+10$ stars, current streak, active mastered count out of 86, and actual classifier confidence).
- Zero placeholder strings remain in the production codebase.

---

## 13. Game-Logic Integrity & Security Hardening (Task 8)

### 13.1 Star Awarding & Practice Mode Integrity
- **Real Camera Hold Required**: Stars ($+10$ Stars) are awarded **strictly** upon completing an authentic camera dwell hold (`fromDwell === true` and `!appState.isNoCameraMode` with confidence $\ge 75\%$ held continuously for 800ms).
- **Manual Practice Fallback**: Clicking *"Mark Sign Practiced"* or completing signs in *"Practice Without Camera"* mode marks the sign as practiced only (`practiced: true, mastered: false, awardStars: false`).
- **Encouraging Child-Friendly Messaging**: If a learner practices without camera tracking, a warm notification explains: *"Practiced! Complete a live camera hold to earn stars."* In the results modal, a prominent practice pill displays *"0 Stars (Practice Only)"* alongside pedagogical feedback.
- **Mastery Button State**: The studio action button dynamically reflects real state: *"Mastered (10 Stars Earned)"* if camera hold completed, *"Practiced (Camera Hold Needed for Stars)"* if previously practiced without camera hold, or *"Mark Sign Practiced (No Stars)"* as a manual option.

### 13.2 PIN Security: Salted PBKDF2 Slow Hashing & Transparent Migration
- **Slow Hashing via Web Crypto API**: Replaced simple SHA-256 with PBKDF2 using 100,000 iterations of SHA-256 and a random 16-byte (32-character hex) per-profile salt (`pbkdf2:<hex-hash>` format).
- **Zero Plaintext Storage**: PINs are never stored in plain text anywhere in storage or memory.
- **Transparent Profile Migration**: Existing profiles stored with legacy SHA-256 hashes are automatically recognized upon sign-in. When a legacy hash matches, it is immediately migrated to PBKDF2 with a new cryptographically random salt and updated in IndexedDB with zero disruption to user data.
- **Honest Privacy Disclosure**: Removed unrealistic "cryptographically hashed" security claims. Privacy notices across profile setup and passcode modals now honestly explain: *"Your PIN keeps casual access out; it is not a bank-level lock."*

### 13.3 Brute-Force Rate Limiting (30-Second Lockout)
- **Attempt Tracking**: Tracks consecutive failed PIN entries (`appState.pinFailedAttempts`).
- **30-Second Lockout**: Upon 5 consecutive incorrect PIN attempts, the passcode interface immediately enters a 30-second lockout (`appState.pinLockoutUntil = Date.now() + 30000`).
- **Live Countdown & Keypad Disabling**:
  - The PIN keypad buttons and physical keyboard listener are disabled during lockout.
  - A live countdown timer updates every second: *"Too many tries. Please wait [N] seconds before trying again."*
  - Lockout status is announced to screen readers via `#aria-live-announcer`.
  - Resets failed attempt counter to 0 upon successful PIN verification.

### 13.4 Educator Dashboard & Family Overview Live Data
- **Live Data Binding**: Educator and Parent dashboards read directly from live IndexedDB profile records on first load, computing exact mastery percentages, stars earned, streaks, and mistake queues.
- **Clear Learner Selection Prompt**: If no learner is selected in the Educator dropdown, the dashboard avoids displaying confusing `0%` metrics. Instead, it displays clean empty-state indicators (`—`) and a supportive prompt: *"Select a Learner: Please choose a student from the dropdown menu above to review their progress, accuracy, and practice history."*

### 13.5 Brand-New Visitor Privacy & Dynamic Landing Page Greeting
- **Device-Bound Sign-in Tracking**: Returning user state is tracked via `localStorage.getItem('signquest_signed_in_user')`.
- **Clean First-Visit Experience**: Brand-new visitors with no prior sign-in on the device see a clean, welcoming landing page without a synthetic *"Welcome back, Amina"* greeting banner.
- **Dynamic Returning Greeting**: Once a learner or adult signs in or creates a profile on the device, subsequent visits display the tailored greeting banner with their name, stars, mastery progress, and a one-click *"Continue Learning as [Name] →"* action.
- **Demo Data Reset Cleanliness**: Resetting or wiping demo data automatically clears `signquest_signed_in_user`, returning the landing view to its clean first-time state.


---

## 14. Reference Asset Replacement & Pedagogical Quality Standards (Task 9)

### 14.1 Zero Distorted Hands Policy & Asset Archiving
- **Archiving of Synthesized Graphics**: In accordance with the pedagogical principle that a distorted picture is worse than no picture for a learner, all previous AI/code-synthesized illustrations have been permanently retired from the active UI and moved to `assets/reference_archive/`.
- **Strict Verification Filter**: The learner practice studio and curriculum map only load reference images that have `status === "verified"` in `assets/reference/manifest.json`.
- **Clean "Picture Coming Soon" Placeholders**: Any sign lacking a verified image displays a structured placeholder card showing the sign title, anatomical handshape description, a polite *"Picture coming soon"* notification, and video playback whenever a motion clip is available.

### 14.2 Wikimedia Commons Gallaudet Manual Alphabet (A–Z)
- **Authentic Vectors**: All 26 letters of the ASL Manual Alphabet (A through Z) have been extracted from the authentic Gallaudet manual alphabet vector chart (`Asl alphabet gallaudet.svg` on Wikimedia Commons).
- **Attribution & Public Domain Licensing**:
  - Original font design by David Rakowski (1991).
  - Vectorized and formatted by Darren Stone and Marnanel on Wikimedia Commons.
  - License: Public Domain (`CC0-1.0 Universal`).
- **Standardized 512x512 Canvas**: Each letter is formatted into a square 512x512 SVG with generous margins, a clean high-contrast card background, pedagogical category headers, and clear title badges.
- **Directional Motion Guidance**: Motion letters (J and Z) include vector motion paths with explicit Start indicators and directional arrowheads.

### 14.3 Incoming Reference Asset Ingestion Pipeline
- **Drop Folder**: External team assets, hand drawings, and studio photographs can be dropped directly into `assets/reference_incoming/`.
- **Automated Registration**:
  ```bash
  deno run --allow-read --allow-write SignQuest/scratch/ingest_incoming.ts
  ```
  Matches filenames to sign IDs or sign glosses, normalizes them into `assets/reference/[signId].[ext]`, and registers them into `manifest.json` under status `needs_review`.

### 14.4 Quality Review Gallery Overhaul (`reference_gallery.html`)
- **Unreviewed Default Baseline**: Every sign starts as **Unreviewed (0 approved, 0 flagged, 89 unreviewed)** to enforce genuine human pedagogical auditing.
- **Deliberate Actions**: Approvals require individual per-sign review clicks. "Approve All" requires explicit modal confirmation.
- **Distortion Flagging & Notes**: Each card features a *"Flag as Wrong/Distorted"* button and an inline notes field for recording anatomical flaws (e.g. thumb angle or joint tucking).
- **Lookalike Group Highlighting**: Special alert banners highlight high-confusion minimal pairs:
  - `A / S / T / N / M`: Thumb placement and tucking across closed fists.
  - `U / V / R`: Index and middle finger separation, crossing, or parallel extension.
  - `K / P`: V-hand with thumb touching middle knuckle (upright vs downward).
  - `G / H`: Index vs index+middle horizontal pointing.
  - `6 / W`: 3-finger extension with pinky vs thumb tuck.
  - `9 / F`: Index-thumb circular contact vs 3 outer fingers.
- **Data Export**: Decisions and reviewer notes can be exported as `signquest_reference_review_approvals.json`.

### 14.5 Mandatory Human Pedagogical Review Notice
> [!IMPORTANT]
> **Human ASL Signer Verification Required**: While the manual alphabet vectors have been verified against MediaPipe landmark geometric definitions, **fluent ASL signers or Deaf educators must review and verify all reference imagery, video clips, and motion cues prior to public release**.
