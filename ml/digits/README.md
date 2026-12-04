# SignQuest ASL Digits (0–9) Training Pipeline

This directory contains the reproducible landmark extraction, feature engineering, MLP training, and evaluation pipeline for the **ASL Digits (`0–9`)** classifier.

## Directory Contents
- `download_mediapipe.ts` — Downloads `@mediapipe/hands` WASM/TFLite assets into `vendor/mediapipe_hands/` for offline extraction.
- `extract_landmarks.ts` — Runs MediaPipe Hands in headless Chrome across all 700 images in `Datasets/ASL Digits/` and writes `landmarks.json` + `extraction_report.json`.
- `features.js` — Shared 77-feature normalizer & feature extractor (wrist-centered, palm-scaled, left-hand canonicalized, thumb-to-fingertip distances, curl cosines, and finger spread).
- `train_and_eval.ts` — Runs 5-fold signer-grouped cross-validation (`hand1`–`hand5`), evaluates on the provided `test/` split vs. the existing rule baseline, fits temperature scaling, and exports `models/digits/digits_mlp_v1.json` + `manifest.json`.
- `eval_confusion_matrix.json` & `eval_metrics.csv` — Saved confusion matrices and per-class precision/recall/F1 tables.

## How to Rerun

1. **(Optional, once) Download MediaPipe Hands assets:**
   ```powershell
   deno run --allow-net --allow-write --allow-read SignQuest\ml\digits\download_mediapipe.ts
   ```

2. **Extract 21 hand landmarks from `Datasets/ASL Digits/`:**
   ```powershell
   deno run --allow-net --allow-read --allow-write --allow-run SignQuest\ml\digits\extract_landmarks.ts
   ```

3. **Train, evaluate, and export weights to `SignQuest/models/digits/`:**
   ```powershell
   deno run --allow-read --allow-write SignQuest\ml\digits\train_and_eval.ts
   ```
