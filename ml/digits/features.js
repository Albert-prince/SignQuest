// Shared 21-landmark feature extractor for ASL Digits (0-9)
// Used by both offline training (ml/digits) and browser inference (models/digits).
(function (global) {
  'use strict';

  function dist3(a, b) {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    const dz = (a.z || 0) - (b.z || 0);
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  }

  function angleCos(a, b, c) {
    // Cosine of angle at joint b between vectors (b->a) and (b->c)
    const v1x = a.x - b.x, v1y = a.y - b.y, v1z = (a.z || 0) - (b.z || 0);
    const v2x = c.x - b.x, v2y = c.y - b.y, v2z = (c.z || 0) - (b.z || 0);
    const m1 = Math.sqrt(v1x * v1x + v1y * v1y + v1z * v1z) || 1e-6;
    const m2 = Math.sqrt(v2x * v2x + v2y * v2y + v2z * v2z) || 1e-6;
    return (v1x * v2x + v1y * v2y + v1z * v2z) / (m1 * m2);
  }

  function extractDigitFeatures(landmarks, handedness) {
    if (!landmarks || landmarks.length < 21) return null;

    const wrist = landmarks[0];
    const middleMcp = landmarks[9];
    const scale = dist3(wrist, middleMcp) || 1e-5;

    // Canonicalize left hands to right-hand coordinate space
    const mirrorX = (handedness === 'Left') ? -1 : 1;

    const norm = new Array(21);
    for (let i = 0; i < 21; i++) {
      const p = landmarks[i];
      norm[i] = {
        x: ((p.x - wrist.x) / scale) * mirrorX,
        y: (p.y - wrist.y) / scale,
        z: ((p.z || 0) - (wrist.z || 0)) / scale
      };
    }

    const feats = [];

    // 1. Normalized coordinates of landmarks 1..20 (60 features)
    for (let i = 1; i < 21; i++) {
      feats.push(norm[i].x, norm[i].y, norm[i].z);
    }

    // 2. Fingertip-to-thumb distances: essential for 6, 7, 8, 9, 0 (4 features)
    feats.push(
      dist3(norm[4], norm[8]),
      dist3(norm[4], norm[12]),
      dist3(norm[4], norm[16]),
      dist3(norm[4], norm[20])
    );

    // 3. Fingertip-to-wrist distances: finger extension (5 features)
    feats.push(
      dist3(norm[0], norm[4]),
      dist3(norm[0], norm[8]),
      dist3(norm[0], norm[12]),
      dist3(norm[0], norm[16]),
      dist3(norm[0], norm[20])
    );

    // 4. Finger curl angles (5 features)
    feats.push(
      angleCos(norm[2], norm[3], norm[4]),
      angleCos(norm[5], norm[6], norm[8]),
      angleCos(norm[9], norm[10], norm[12]),
      angleCos(norm[13], norm[14], norm[16]),
      angleCos(norm[17], norm[18], norm[20])
    );

    // 5. Finger spread: adjacent fingertip distances (3 features)
    feats.push(
      dist3(norm[8], norm[12]),
      dist3(norm[12], norm[16]),
      dist3(norm[16], norm[20])
    );

    return feats; // 77 features
  }

  global.SignQuestDigitFeatures = {
    FEATURE_COUNT: 77,
    extractDigitFeatures
  };
})(typeof window !== 'undefined' ? window : globalThis);
