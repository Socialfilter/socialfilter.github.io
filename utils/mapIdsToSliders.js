// mapIdsToSliders.js

// Central place for all slider, checkbox, and dropdown DOM lookups

export const controls = {
  brightness: document.getElementById('brightness-slider'),
  contrast: document.getElementById('contrast-slider'),
  contrastBoost: document.getElementById('contrastBoost-slider'),
  blur: document.getElementById('blur-slider'),
  saturation: document.getElementById('saturation-slider'),
  saturationHSL: document.getElementById('saturationHSL-checkbox'),
  vibrance: document.getElementById('vibrance-slider'),
  vibranceHSL: document.getElementById('vibranceHSL-checkbox'),

  // Curves (R channel)
  curveRShadow: document.getElementById('curveR-shadow-slider'),
  curveRMid:    document.getElementById('curveR-mid-slider'),
  curveRHigh:   document.getElementById('curveR-high-slider'),

  // Curves (G channel)
  curveGShadow: document.getElementById('curveG-shadow-slider'),
  curveGMid:    document.getElementById('curveG-mid-slider'),
  curveGHigh:   document.getElementById('curveG-high-slider'),

  // Curves (B channel)
  curveBShadow: document.getElementById('curveB-shadow-slider'),
  curveBMid:    document.getElementById('curveB-mid-slider'),
  curveBHigh:   document.getElementById('curveB-high-slider'),

  fade: document.getElementById('fade-slider'),
  
  noise: document.getElementById('noise-slider'),
  noiseA: document.getElementById('noiseA-checkbox'),
  noiseB: document.getElementById('noiseB-checkbox'),
  noiseC: document.getElementById('noiseC-checkbox'),

  tintR: document.getElementById('tintR-slider'),
  tintG: document.getElementById('tintG-slider'),
  tintB: document.getElementById('tintB-slider'),

  lightLeakGradientOneHue: document.getElementById('lightLeakGradientOneHue-slider'),
  lightLeakGradientOneSpread: document.getElementById('lightLeakGradientOneSpread-slider'),
  lightLeakGradientOneDensity: document.getElementById("lightLeakGradientOneDensity-slider"),
  lightLeakGradientOnePosition: document.getElementById("lightLeakGradientOnePosition-slider"),
  
  lightLeakGradientTwoHue: document.getElementById('lightLeakGradientTwoHue-slider'),
  lightLeakGradientTwoSpread: document.getElementById('lightLeakGradientTwoSpread-slider'),
  lightLeakGradientTwoDensity: document.getElementById("lightLeakGradientTwoDensity-slider"),
  lightLeakGradientTwoDirection: document.getElementById("lightLeakGradientTwoDirection-dropdown"),
  
  lightLeakGradientBlendMode: document.getElementById("lightLeakGradientBlendMode-dropdown"),
  lightLeakGradientOpacity: document.getElementById("lightLeakGradientOpacity-slider"),


  chromaticAberration: document.getElementById('chromaticAberration-slider'),
  chromaticAbbMode: document.getElementById('chromaticAbbMode-dropdown'),

  scanlines: document.getElementById('scanlines-slider'),
  scanlineSpacing: document.getElementById('scanlineSpacing-slider'),
  scanlineComplexMode: document.getElementById('scanlineComplexMode-dropdown'),

  blendAmount: document.getElementById('blendAmount-slider'),
  blendMode: document.getElementById('blendMode'),

  vignette: document.getElementById('vignette-checkbox'),
};
