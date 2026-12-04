# SignQuest ASL Digits Classifier — Model Card

**Status:** v1.0.0 Integrated (Lazy-loaded for `num-0..num-9`; Dev Live Test enabled)  
**Model Path:** `/models/digits/digits_mlp_v1.json` (43.1 KB JSON weights, plain JavaScript inference)  
**Intended Use:** Educational ASL digit practice (`0–9`) inside SignQuest ML Pro via browser webcam landmarks. Not for medical, legal, or automated grading use.

---

## 1. Training Data Source & License

| Field | Details |
|---|---|
| **Local Dataset Path** | `Datasets/ASL Digits/` (`asl_dataset_digits/` and `test/`) |
| **Dataset Format** | 700 color JPEG images (`400x400`, RGB/YCbCr) |
| **Classes Present** | 10 static digits: `0`, `1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9` |
| **Images per Class** | 70 total per class (57 in `asl_dataset_digits/`, 13 in `test/`) |
| **Signers Detected** | 5 signers identified by filename prefix (`hand1`–`hand5`, plus 5 files without `hand*` prefix) |
| **Missing Digits** | `10` (not in dataset) and `11–20` (motion signs requiring flicks/twists; cannot be recognized from a single static frame) |
| **Origin / Attribution** | Filename pattern (`hand1_0_bot_seg_1_cropped.jpeg`) matches the Massey University ASL Fingerspelling / Digits subset (Barczak et al., *A New 2D Static Hand Gesture Colour Image Dataset for ASL Gestures*, 2011; commonly mirrored on Kaggle as `ayuraj/asl-dataset`). |
| **License File in Folder** | **NONE FOUND.** No `LICENSE`, `README`, or attribution file is present inside `Datasets/ASL Digits/`. |

> [!WARNING]
> **License Verification Required Before Public Release:**  
> Because no license file was included in `Datasets/ASL Digits/`, the redistribution and model-weights licensing terms (for example CC BY-NC-SA vs. research-only terms from the Massey University dataset) have not been verified locally. **Do not ship this model publicly without confirming the dataset's license terms.** No dataset images are copied into `/assets/` or any public web folder.

---

## 2. Architecture & Features

- **Input:** 77 engineered features from 21 MediaPipe 3D hand landmarks:
  - 60 wrist-centered, palm-scaled `(x, y, z)` coordinates (left hands mirrored to canonical right hand)
  - 4 thumb-to-fingertip distances (critical for distinguishing `6`, `7`, `8`, `9`, and `0`)
  - 5 fingertip-to-wrist distances (finger extension)
  - 5 finger curl angles (joint cosines)
  - 3 adjacent fingertip spread distances
- **Classifier:** Lightweight plain-JavaScript MLP (`77 -> 48 (ReLU) -> 24 (ReLU) -> 10 (Softmax)`), **43.1 KB** JSON weights (`digits_mlp_v1.json`), zero heavy runtime libraries.
- **Augmentation (training folds only):** `±15°` in-plane rotation, `0.9x–1.1x` scaling, coordinate jitter, and horizontal mirroring.
- **Rejection Path:** Temperature-calibrated softmax (`T = 1.1`) rejecting predictions below `0.75` confidence or `< 0.15` top-2 margin.

---

## 3. Evaluation Metrics

### Landmark Detection Rate (`Datasets/ASL Digits`, 700 images)
- **Overall:** **97.3% (681/700)**
- **Digits `1–9`:** **100.0% (70/70 each)**
- **Digit `0`:** **72.9% (51/70)** — 19 misses occurred in `asl_dataset_digits/0/` where tightly cropped side-on O-shapes touched the frame edges on a black background.

### Classification Accuracy
| Evaluation | Accuracy | Notes |
|---|---:|---|
| **Signer-Grouped 5-Fold CV (`hand1`–`hand5`)** | **99.9% (675/676)** | Holds out 1 complete signer per fold (excluding 5 unprefixed files). 1 error: `0 -> 5`. |
| **Provided `test/` Split (MLP)** | **97.7% (127/130)** | Shares signers `hand1`–`hand5` with `train/`. 3 errors: `0 -> 1` (Digit `0` recall `76.9%`, Digit `1` precision `81.3%`). |
| **Existing Hand-Coded Rules (`test/` split)** | **3.8% (5/130)** | Existing `SIGN_RULES` has no digit entries and falls back to letter `A`. |

### Expected Real-World Webcam Accuracy
- Dataset accuracy (`97.7%–99.9%`) **overstates** real-world webcam accuracy because all dataset images are tightly cropped, well-lit hands on solid black backgrounds from only 5 signers. Under varied webcam lighting, motion blur, and cluttered backgrounds, expect lower raw accuracy (typically ~85%–93% before dwell-hold stabilization), especially for side-on `0` poses and `6/7/8/9` thumb-touch transitions.

---

## 4. Known Weaknesses, Confusable Pairs & Pedagogical Review

- **Confusable Pairs:**
  - **`0` vs. Letter `O`:** Identical/near-identical static handshapes; separated in SignQuest by routing `num-0..num-9` to the digits model while keeping `alpha-O` on the alphabet pipeline. Inside digits, side-on `0` had 3 misses predicted as `1` on `test/`.
  - **`2` vs. `V`, `6` vs. `W`, `9` vs. `F`, `1` vs. `D`:** Share finger extension counts with alphabet letters; thumb-to-fingertip distances and routing by target sign ID prevent cross-unit confusion, while digits `6/7/8/9` require clear thumb-tip contact in front of the camera.
- **Missing Digits:** `10` (`num-10`, excluded per user instruction) and `11–20` (motion signs with flicks/twists; marked in the app as motion signs not auto-recognized yet).
- **Human Review Required:** A fluent ASL signer or Deaf educator should verify the model's live webcam behavior and digit hints before public launch.
