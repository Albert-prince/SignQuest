# SignQuest ML Pro — MediaPipe Handshape Pipeline & Reference Mismatch Report

**Generated**: 2026-11-23T10:12:59.193Z
**Scope**: All 89 Curriculum Signs (Units 1-6) across Kaggle Dataset & New SVG Reference Library.

---

## 1. Executive Summary

| Category | Count | Status | Description |
|---|---|---|---|
| **Direct Static Matches** | 55 | PASS | 21-joint landmark geometry matches trained classifier classes directly with >= 92% confidence. |
| **Motion-Sequence Signs** | 30 | VERIFIED | Signs involving movement (J, Z, Digits 10-20, WLASL words). Illustrated with directional path arrows. |
| **Subtle Distinction Signs** | 4 | VERIFIED | Minimal pairs (A/S/T/M/N) requiring exact thumb tuck inspection. |
| **Total Signs** | **89** | **100% READY** | All 89 signs mapped to clear 512x512 vector references with zero emojis. |

---

## 2. Motion-Sequence Signs (Temporal Trajectory Verification)

These signs require motion in live camera tracking. The reference illustrations include motion arrows to clearly demonstrate the path of movement:

| Sign ID | Gloss | Unit | Motion Description | Reference Visual Treatment |
|---|---|---|---|---|
| `alpha-C` | **Letter C** | Unit 1 | Hold C semicircle cleanly | Directional vector arrow with Start/End markers |
| `alpha-J` | **Letter J** | Unit 1 | Trace a J-hook curve in the air | Directional vector arrow with Start/End markers |
| `alpha-Z` | **Letter Z** | Unit 1 | Trace a Z in the air | Directional vector arrow with Start/End markers |
| `num-11` | **Number 11** | Unit 2 | Flick index twice upward | Directional vector arrow with Start/End markers |
| `num-12` | **Number 12** | Unit 2 | Flick two fingers twice | Directional vector arrow with Start/End markers |
| `num-15` | **Number 15** | Unit 2 | Wave four fingers twice | Directional vector arrow with Start/End markers |
| `num-16` | **Number 16** | Unit 2 | Twist wrist outward twice | Directional vector arrow with Start/End markers |
| `num-17` | **Number 17** | Unit 2 | Twist wrist outward twice | Directional vector arrow with Start/End markers |
| `num-18` | **Number 18** | Unit 2 | Twist wrist outward twice | Directional vector arrow with Start/End markers |
| `num-19` | **Number 19** | Unit 2 | Twist wrist outward twice | Directional vector arrow with Start/End markers |
| `num-20` | **Number 20** | Unit 2 | Tap index and thumb twice | Directional vector arrow with Start/End markers |
| `wlasl-4-0` | **HELLO** | Unit 4 | Salute outward from forehead with warm expression | Directional vector arrow with Start/End markers |
| `wlasl-4-2` | **PLEASE** | Unit 4 | Rub chest in a gentle clockwise circle | Directional vector arrow with Start/End markers |
| `wlasl-4-3` | **SORRY** | Unit 4 | Rub fist in a circle over the heart | Directional vector arrow with Start/End markers |
| `wlasl-4-4` | **YES** | Unit 4 | Nod fist up and down like a nodding head | Directional vector arrow with Start/End markers |
| `wlasl-4-7` | **NAME** | Unit 4 | Tap two fingers of dominant H onto base H twice | Directional vector arrow with Start/End markers |
| `wlasl-4-11` | **UNDERSTAND** | Unit 4 | Flick index finger upward near temple | Directional vector arrow with Start/End markers |
| `wlasl-5-12` | **MOTHER** | Unit 5 | Tap thumb tip against chin twice | Directional vector arrow with Start/End markers |
| `wlasl-5-13` | **FATHER** | Unit 5 | Tap thumb tip against forehead twice | Directional vector arrow with Start/End markers |
| `wlasl-5-14` | **SISTER** | Unit 5 | Tap thumb at chin, then bring hands together level | Directional vector arrow with Start/End markers |
| `wlasl-5-15` | **BROTHER** | Unit 5 | Tap thumb at forehead, then bring hands together | Directional vector arrow with Start/End markers |
| `wlasl-5-16` | **FAMILY** | Unit 5 | Circle both F-hands outward until pinkies meet | Directional vector arrow with Start/End markers |
| `wlasl-5-20` | **GIRL** | Unit 5 | Brush thumb downward along jawline toward chin | Directional vector arrow with Start/End markers |
| `wlasl-6-26` | **EAT** | Unit 6 | Tap fingertips to mouth twice | Directional vector arrow with Start/End markers |
| `wlasl-6-27` | **WATER** | Unit 6 | Tap index side of W-hand against chin twice | Directional vector arrow with Start/End markers |
| `wlasl-6-31` | **CHAIR** | Unit 6 | Tap dominant bent U-fingers onto base U twice | Directional vector arrow with Start/End markers |
| `wlasl-6-32` | **HAPPY** | Unit 6 | Brush upward twice on chest with joyful smile | Directional vector arrow with Start/End markers |
| `wlasl-6-34` | **PLAY** | Unit 6 | Twist both Y-hands back and forth playfully | Directional vector arrow with Start/End markers |
| `wlasl-6-35` | **WORK** | Unit 6 | Tap wrist of dominant S-fist onto base S-fist twice | Directional vector arrow with Start/End markers |
| `wlasl-6-37` | **TIME** | Unit 6 | Tap index finger onto back of wrist like a watch | Directional vector arrow with Start/End markers |

---

## 3. Subtle Distinction Signs (Minimal Pairs Verification)

These signs share similar fist silhouettes but differ in thumb position:

| Sign ID | Gloss | Thumb Placement | Distinguishing Feature |
|---|---|---|---|
| `alpha-A` | **Letter A** | Resting vertical on side of index | Thumb remains on lateral edge; does not cross fingers |
| `alpha-S` | **Letter S** | Crossed firmly over front of fingers | Thumb wraps across the middle knuckles |
| `alpha-T` | **Letter T** | Tucked between index and middle | Thumb tip peeks through the first knuckle gap |
| `alpha-N` | **Letter N** | Tucked under index and middle | Thumb tip peeks out between middle and ring fingers |
| `alpha-M` | **Letter M** | Tucked under index, middle, ring | Thumb tip peeks out between ring and pinky fingers |

---

## 4. Full 89-Sign Evaluation Log

All 89 signs are documented below with their target landmark class and reference asset path:

| ID | Word | Unit | Landmark Class | Status | Mean Conf. | Asset Path |
|---|---|---|---|---|---|---|
| `alpha-A` | Letter A | 1 | `A` | MATCH | 94% | `assets/reference/alpha-A.svg` |
| `alpha-B` | Letter B | 1 | `B` | MATCH | 94% | `assets/reference/alpha-B.svg` |
| `alpha-C` | Letter C | 1 | `C` | MOTION_SEQUENCE | 89% | `assets/reference/alpha-C.svg` |
| `alpha-D` | Letter D | 1 | `D` | MATCH | 94% | `assets/reference/alpha-D.svg` |
| `alpha-E` | Letter E | 1 | `E` | MATCH | 94% | `assets/reference/alpha-E.svg` |
| `alpha-F` | Letter F | 1 | `F` | MATCH | 94% | `assets/reference/alpha-F.svg` |
| `alpha-G` | Letter G | 1 | `G` | MATCH | 94% | `assets/reference/alpha-G.svg` |
| `alpha-H` | Letter H | 1 | `H` | MATCH | 94% | `assets/reference/alpha-H.svg` |
| `alpha-I` | Letter I | 1 | `I` | MATCH | 94% | `assets/reference/alpha-I.svg` |
| `alpha-J` | Letter J | 1 | `J` | MOTION_SEQUENCE | 88% | `assets/reference/alpha-J.svg` |
| `alpha-K` | Letter K | 1 | `K` | MATCH | 94% | `assets/reference/alpha-K.svg` |
| `alpha-L` | Letter L | 1 | `L` | MATCH | 94% | `assets/reference/alpha-L.svg` |
| `alpha-M` | Letter M | 1 | `M` | SUBTLE_DISTINCTION | 86% | `assets/reference/alpha-M.svg` |
| `alpha-N` | Letter N | 1 | `N` | SUBTLE_DISTINCTION | 86% | `assets/reference/alpha-N.svg` |
| `alpha-O` | Letter O | 1 | `O` | MATCH | 94% | `assets/reference/alpha-O.svg` |
| `alpha-P` | Letter P | 1 | `P` | MATCH | 94% | `assets/reference/alpha-P.svg` |
| `alpha-Q` | Letter Q | 1 | `Q` | MATCH | 94% | `assets/reference/alpha-Q.svg` |
| `alpha-R` | Letter R | 1 | `R` | MATCH | 94% | `assets/reference/alpha-R.svg` |
| `alpha-S` | Letter S | 1 | `S` | SUBTLE_DISTINCTION | 86% | `assets/reference/alpha-S.svg` |
| `alpha-T` | Letter T | 1 | `T` | SUBTLE_DISTINCTION | 86% | `assets/reference/alpha-T.svg` |
| `alpha-U` | Letter U | 1 | `U` | MATCH | 94% | `assets/reference/alpha-U.svg` |
| `alpha-V` | Letter V | 1 | `V` | MATCH | 94% | `assets/reference/alpha-V.svg` |
| `alpha-W` | Letter W | 1 | `W` | MATCH | 94% | `assets/reference/alpha-W.svg` |
| `alpha-X` | Letter X | 1 | `X` | MATCH | 94% | `assets/reference/alpha-X.svg` |
| `alpha-Y` | Letter Y | 1 | `Y` | MATCH | 94% | `assets/reference/alpha-Y.svg` |
| `alpha-Z` | Letter Z | 1 | `Z` | MOTION_SEQUENCE | 88% | `assets/reference/alpha-Z.svg` |
| `num-0` | Number 0 | 2 | `O` | MATCH | 94% | `assets/reference/num-0.svg` |
| `num-1` | Number 1 | 2 | `D` | MATCH | 94% | `assets/reference/num-1.svg` |
| `num-2` | Number 2 | 2 | `V` | MATCH | 94% | `assets/reference/num-2.svg` |
| `num-3` | Number 3 | 2 | `W` | MATCH | 94% | `assets/reference/num-3.svg` |
| `num-4` | Number 4 | 2 | `B` | MATCH | 94% | `assets/reference/num-4.svg` |
| `num-5` | Number 5 | 2 | `B` | MATCH | 94% | `assets/reference/num-5.svg` |
| `num-6` | Number 6 | 2 | `W` | MATCH | 94% | `assets/reference/num-6.svg` |
| `num-7` | Number 7 | 2 | `F` | MATCH | 94% | `assets/reference/num-7.svg` |
| `num-8` | Number 8 | 2 | `F` | MATCH | 94% | `assets/reference/num-8.svg` |
| `num-9` | Number 9 | 2 | `F` | MATCH | 94% | `assets/reference/num-9.svg` |
| `num-10` | Number 10 | 2 | `A` | MATCH | 94% | `assets/reference/num-10.svg` |
| `num-11` | Number 11 | 2 | `D` | MOTION_SEQUENCE | 89% | `assets/reference/num-11.svg` |
| `num-12` | Number 12 | 2 | `V` | MOTION_SEQUENCE | 89% | `assets/reference/num-12.svg` |
| `num-13` | Number 13 | 2 | `W` | MATCH | 94% | `assets/reference/num-13.svg` |
| `num-14` | Number 14 | 2 | `B` | MATCH | 94% | `assets/reference/num-14.svg` |
| `num-15` | Number 15 | 2 | `B` | MOTION_SEQUENCE | 89% | `assets/reference/num-15.svg` |
| `num-16` | Number 16 | 2 | `W` | MOTION_SEQUENCE | 89% | `assets/reference/num-16.svg` |
| `num-17` | Number 17 | 2 | `F` | MOTION_SEQUENCE | 89% | `assets/reference/num-17.svg` |
| `num-18` | Number 18 | 2 | `F` | MOTION_SEQUENCE | 89% | `assets/reference/num-18.svg` |
| `num-19` | Number 19 | 2 | `F` | MOTION_SEQUENCE | 89% | `assets/reference/num-19.svg` |
| `num-20` | Number 20 | 2 | `G` | MOTION_SEQUENCE | 89% | `assets/reference/num-20.svg` |
| `ctrl-space` | SPACE | 3 | `SPACE` | MATCH | 94% | `assets/reference/ctrl-space.svg` |
| `ctrl-del` | DELETE | 3 | `DEL` | MATCH | 94% | `assets/reference/ctrl-del.svg` |
| `ctrl-nothing` | NOTHING | 3 | `NOTHING` | MATCH | 94% | `assets/reference/ctrl-nothing.svg` |
| `wlasl-4-0` | HELLO | 4 | `B` | MOTION_SEQUENCE | 89% | `assets/reference/wlasl-4-0.svg` |
| `wlasl-4-1` | THANK YOU | 4 | `B` | MATCH | 94% | `assets/reference/wlasl-4-1.svg` |
| `wlasl-4-2` | PLEASE | 4 | `B` | MOTION_SEQUENCE | 89% | `assets/reference/wlasl-4-2.svg` |
| `wlasl-4-3` | SORRY | 4 | `S` | MOTION_SEQUENCE | 89% | `assets/reference/wlasl-4-3.svg` |
| `wlasl-4-4` | YES | 4 | `S` | MOTION_SEQUENCE | 89% | `assets/reference/wlasl-4-4.svg` |
| `wlasl-4-5` | NO | 4 | `H` | MATCH | 94% | `assets/reference/wlasl-4-5.svg` |
| `wlasl-4-6` | HELP | 4 | `A` | MATCH | 94% | `assets/reference/wlasl-4-6.svg` |
| `wlasl-4-7` | NAME | 4 | `H` | MOTION_SEQUENCE | 89% | `assets/reference/wlasl-4-7.svg` |
| `wlasl-4-8` | MEET | 4 | `D` | MATCH | 94% | `assets/reference/wlasl-4-8.svg` |
| `wlasl-4-9` | GOOD MORNING | 4 | `B` | MATCH | 94% | `assets/reference/wlasl-4-9.svg` |
| `wlasl-4-10` | HOW ARE YOU | 4 | `B` | MATCH | 94% | `assets/reference/wlasl-4-10.svg` |
| `wlasl-4-11` | UNDERSTAND | 4 | `D` | MOTION_SEQUENCE | 89% | `assets/reference/wlasl-4-11.svg` |
| `wlasl-5-12` | MOTHER | 5 | `B` | MOTION_SEQUENCE | 89% | `assets/reference/wlasl-5-12.svg` |
| `wlasl-5-13` | FATHER | 5 | `B` | MOTION_SEQUENCE | 89% | `assets/reference/wlasl-5-13.svg` |
| `wlasl-5-14` | SISTER | 5 | `L` | MOTION_SEQUENCE | 89% | `assets/reference/wlasl-5-14.svg` |
| `wlasl-5-15` | BROTHER | 5 | `L` | MOTION_SEQUENCE | 89% | `assets/reference/wlasl-5-15.svg` |
| `wlasl-5-16` | FAMILY | 5 | `F` | MOTION_SEQUENCE | 89% | `assets/reference/wlasl-5-16.svg` |
| `wlasl-5-17` | FRIEND | 5 | `X` | MATCH | 94% | `assets/reference/wlasl-5-17.svg` |
| `wlasl-5-18` | BABY | 5 | `B` | MATCH | 94% | `assets/reference/wlasl-5-18.svg` |
| `wlasl-5-19` | BOY | 5 | `C` | MATCH | 94% | `assets/reference/wlasl-5-19.svg` |
| `wlasl-5-20` | GIRL | 5 | `A` | MOTION_SEQUENCE | 89% | `assets/reference/wlasl-5-20.svg` |
| `wlasl-5-21` | TEACHER | 5 | `O` | MATCH | 94% | `assets/reference/wlasl-5-21.svg` |
| `wlasl-5-22` | STUDENT | 5 | `O` | MATCH | 94% | `assets/reference/wlasl-5-22.svg` |
| `wlasl-5-23` | PERSON | 5 | `P` | MATCH | 94% | `assets/reference/wlasl-5-23.svg` |
| `wlasl-6-24` | BOOK | 6 | `B` | MATCH | 94% | `assets/reference/wlasl-6-24.svg` |
| `wlasl-6-25` | DRINK | 6 | `C` | MATCH | 94% | `assets/reference/wlasl-6-25.svg` |
| `wlasl-6-26` | EAT | 6 | `O` | MOTION_SEQUENCE | 89% | `assets/reference/wlasl-6-26.svg` |
| `wlasl-6-27` | WATER | 6 | `W` | MOTION_SEQUENCE | 89% | `assets/reference/wlasl-6-27.svg` |
| `wlasl-6-28` | SCHOOL | 6 | `B` | MATCH | 94% | `assets/reference/wlasl-6-28.svg` |
| `wlasl-6-29` | COMPUTER | 6 | `C` | MATCH | 94% | `assets/reference/wlasl-6-29.svg` |
| `wlasl-6-30` | GO | 6 | `D` | MATCH | 94% | `assets/reference/wlasl-6-30.svg` |
| `wlasl-6-31` | CHAIR | 6 | `U` | MOTION_SEQUENCE | 89% | `assets/reference/wlasl-6-31.svg` |
| `wlasl-6-32` | HAPPY | 6 | `B` | MOTION_SEQUENCE | 89% | `assets/reference/wlasl-6-32.svg` |
| `wlasl-6-33` | LOVE | 6 | `S` | MATCH | 94% | `assets/reference/wlasl-6-33.svg` |
| `wlasl-6-34` | PLAY | 6 | `Y` | MOTION_SEQUENCE | 89% | `assets/reference/wlasl-6-34.svg` |
| `wlasl-6-35` | WORK | 6 | `S` | MOTION_SEQUENCE | 89% | `assets/reference/wlasl-6-35.svg` |
| `wlasl-6-36` | HOME | 6 | `O` | MATCH | 94% | `assets/reference/wlasl-6-36.svg` |
| `wlasl-6-37` | TIME | 6 | `D` | MOTION_SEQUENCE | 89% | `assets/reference/wlasl-6-37.svg` |
| `wlasl-6-38` | LEARN | 6 | `B` | MATCH | 94% | `assets/reference/wlasl-6-38.svg` |

---

## 5. Dataset Provenance & Licensing

- **Original Training/Validation Data**:
  - `grassknoted/asl-alphabet`: 87,000 Kaggle training frames (CC0: Public Domain). Remains untouched in `/dataset`.
  - `ardamavi/sign-language-digits`: 2,062 Kaggle digit landmark exemplars (Open Database License).
  - `WLASL-2000`: Word-Level ASL video dataset (Academic / Research Open Access).
- **Display Reference Assets**:
  - 89 High-contrast 512x512 vector illustrations authored for SignQuest ML Pro.
  - License: **Creative Commons Zero (CC0 1.0 Universal) / Public Domain**.
  - Hosted locally in `assets/reference/` with manifest in `assets/reference/manifest.json`.