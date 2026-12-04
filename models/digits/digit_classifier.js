// SignQuestDigitClassifier — Lazy-loaded plain-JS MLP inference for ASL digits 0-9.
(function (global) {
  'use strict';

  let model = null;
  let manifest = null;
  let loadPromise = null;
  let loadError = null;

  const DIGIT_HINTS = {
    '0': 'Curl all fingers together to touch your thumb in an O-shape for 0.',
    '1': 'Point your index finger straight up and curl the other fingers for 1.',
    '2': 'Hold up your index and middle fingers in a V for 2.',
    '3': 'Extend your thumb, index, and middle fingers up for 3.',
    '4': 'Hold 4 fingers straight up and tuck your thumb across your palm for 4.',
    '5': 'Spread all 5 fingers wide open for 5.',
    '6': 'Touch your pinky to your thumb and keep your other 3 fingers up for 6.',
    '7': 'Touch your ring finger to your thumb and keep your other 3 fingers up for 7.',
    '8': 'Touch your middle finger to your thumb and keep your other 3 fingers up for 8.',
    '9': 'Touch your index finger to your thumb and keep your other 3 fingers up for 9.'
  };

  async function load(basePath = 'models/digits/') {
    if (model) return model;
    if (loadPromise) return loadPromise;

    loadPromise = (async () => {
      try {
        const manRes = await fetch(basePath + 'manifest.json');
        if (!manRes.ok) throw new Error('Manifest HTTP ' + manRes.status);
        manifest = await manRes.json();

        const modRes = await fetch(basePath + (manifest.modelFile || 'digits_mlp_v1.json'));
        if (!modRes.ok) throw new Error('Weights HTTP ' + modRes.status);
        model = await modRes.json();
        loadError = null;
        return model;
      } catch (err) {
        loadError = err;
        loadPromise = null;
        console.warn('SignQuestDigitClassifier load failed:', err);
        return null;
      }
    })();

    return loadPromise;
  }

  function isReady() {
    return !!model && !!global.SignQuestDigitFeatures;
  }

  function softmax(logits, temp) {
    const t = temp || 1.0;
    const scaled = logits.map((v) => v / t);
    const maxL = Math.max(...scaled);
    const exps = scaled.map((v) => Math.exp(v - maxL));
    const sum = exps.reduce((a, b) => a + b, 0);
    return exps.map((e) => e / sum);
  }

  function predict(landmarks, handedness) {
    if (!model || !global.SignQuestDigitFeatures) {
      return { ready: false, error: loadError };
    }
    const rawFeats = global.SignQuestDigitFeatures.extractDigitFeatures(landmarks, handedness);
    if (!rawFeats) return { ready: true, rejected: true, topDigit: null, topProb: 0, probs: [] };

    const { mean, std } = model.scaler;
    const x = new Array(model.inputDim);
    let sqSum = 0;
    for (let i = 0; i < model.inputDim; i++) {
      const z = (rawFeats[i] - mean[i]) / (std[i] || 1.0);
      x[i] = z;
      sqSum += z * z;
    }
    const featureRms = Math.sqrt(sqSum / model.inputDim);

    const h1 = model.hiddenDims[0];
    const h2 = model.hiddenDims[1];
    const a1 = new Array(h1);
    for (let j = 0; j < h1; j++) {
      let s = model.b1[j];
      for (let i = 0; i < model.inputDim; i++) s += x[i] * model.W1[i][j];
      a1[j] = s > 0 ? s : 0;
    }

    const a2 = new Array(h2);
    for (let j = 0; j < h2; j++) {
      let s = model.b2[j];
      for (let i = 0; i < h1; i++) s += a1[i] * model.W2[i][j];
      a2[j] = s > 0 ? s : 0;
    }

    const logits = new Array(model.classes.length);
    for (let j = 0; j < model.classes.length; j++) {
      let s = model.b3[j];
      for (let i = 0; i < h2; i++) s += a2[i] * model.W3[i][j];
      logits[j] = s;
    }

    const probs = softmax(logits, model.temperature);
    const ranked = model.classes
      .map((digit, idx) => ({ digit, prob: probs[idx] }))
      .sort((a, b) => b.prob - a.prob);

    const top1 = ranked[0];
    const top2 = ranked[1];
    const margin = top1.prob - top2.prob;
    const minConf = (model.rejection && model.rejection.minConfidence) || 0.75;
    const minMargin = (model.rejection && model.rejection.minMargin) || 0.15;
    const isOod = !Number.isFinite(featureRms) || featureRms > 3.5;
    const rejected = isOod || top1.prob < minConf || margin < minMargin;

    return {
      ready: true,
      topDigit: top1.digit,
      topProb: top1.prob,
      secondDigit: top2.digit,
      margin,
      rejected,
      probs,
      ranked
    };
  }

  function getDigitHint(digit) {
    return DIGIT_HINTS[String(digit)] || 'Adjust your hand to match the digit shown.';
  }

  function getManifest() {
    return manifest;
  }

  global.SignQuestDigitClassifier = {
    load,
    isReady,
    predict,
    getDigitHint,
    getManifest,
    DIGIT_HINTS
  };
})(window);
