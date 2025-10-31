// applyFilters.js
import {clampTint} from '../utils/clampTint.js'

import {
  applyCurves,
  applyTint,
  applyVignette,
  blendChannel,
} from './pixelFilters.js';


import { applyBlur } from '../filters/blur.js';

import { applyNoise, applyNoiseA, applyNoiseB, applyNoiseC } from '../filters/noise.js';

import { applySaturation } from '../filters/saturation.js'
import { applySaturationHSL } from '../filters/saturationHSL.js';

import {applyVibrance} from '../filters/vibrance.js';
import {applyVibranceHSL} from '../filters/vibranceHSL.js';

import { applyScanlines} from '../filters/scanlines.js';
import { applyScanlinesComplex} from '../filters/scanlinesComplex.js';


import { applyChromaticAberration} from '../filters/chromaticAberration.js';
import { applyChromaticAberrationComplex} from '../filters/chromaticAberrationComplex.js';

import {applyLightLeakGradient} from '../filters/lightLeakGradient.js'

// no sliders yet
import { applyVHS } from '../filters/vhs.js';
import { applyBetaMax } from '../filters/betamax.js';



// 330
export function applyFilters(imageData, preset, canvas, ctx, originalImageData) {
  if (!imageData || !preset) return;

  const {
    brightness = 1,
    contrast = 1,
    contrastBoost = 0,
    fade = 0, // exposure = -0.8, -2 - 1
    saturation = 1,
    saturationHSL = false,
    vibrance = 0,
    vibranceHSL = false,
    curves = {
      R: { shadow: 0, mid: 128, high: 255 },
      G: { shadow: 0, mid: 128, high: 255 },
      B: { shadow: 0, mid: 128, high: 255 },
    },
    noise = 0,
    blur = 0,
    tint = { r: 0, g: 0, b: 0 },

    lightLeakGradientOne = { hue: 0, spread: 0, density: 1, position: 0, opacity: 0.01, blendMode: "normal" },
    lightLeakGradientTwo = { hue: 0, spread: 0, density: 1, direction: "left", opacity: 0.01, blendMode: "normal" },

    vignette = false,

    scanlines = 0,
    scanlineSpacing = 1,
    scanlineComplexMode = "vertical",

    chromaticAberration = 0,
    chromaticAbbMode = "vertical",

    blendAmount = 1,
    blendMode = 'normal'
  } = preset;

  // --- Sync numeric controls ---
  syncNumericControls(preset);

  // --- Build preset LUTs ---
  const lutR = buildToneLUT(curves.R, brightness, contrast, contrastBoost, fade);
  const lutG = buildToneLUT(curves.G, brightness, contrast, contrastBoost, fade);
  const lutB = buildToneLUT(curves.B, brightness, contrast, contrastBoost, fade);

  const data = imageData.data;
  for (let i = 0; i < data.length; i += 4) {
    data[i]   = lutR[data[i]];
    data[i+1] = lutG[data[i+1]];
    data[i+2] = lutB[data[i+2]];
  }

  // --- Apply other effects --- //40
  if (saturationHSL) {
    applySaturationHSL(imageData, saturation);
  } else {
    applySaturation(imageData, saturation);
  }

  if (vibranceHSL) {
    applyVibranceHSL(imageData, vibrance);
  } else {
    applyVibrance(imageData, vibrance);
  }

  applyTint(imageData, clampTint(tint));
  applyBlur(imageData, blur);





const noiseAEnabled = document.getElementById("noiseA-checkbox").checked;
const noiseBEnabled = document.getElementById("noiseB-checkbox").checked;
const noiseCEnabled = document.getElementById("noiseC-checkbox").checked;

if (noiseAEnabled) {
  applyNoiseA(imageData, noise);
}
if (noiseBEnabled) {
  applyNoiseB(imageData, noise);
}
if (noiseCEnabled) {
  applyNoiseC(imageData, noise, 0.1); // 0.1 = colorVariation
}

// Only apply fallback noise if *none* are checked
if (!noiseAEnabled && !noiseBEnabled && !noiseCEnabled) {
  applyNoise(imageData, noise);
}






  
  if (lightLeakGradientOne || lightLeakGradientTwo) {
  applyLightLeakGradient(
    imageData,
    {
      ...lightLeakGradientOne,
    },
    {
      ...lightLeakGradientTwo,
    }
  );
}


if (chromaticAberration > 0) {
  if (chromaticAbbMode === "horizontal") {
    // use the simple function
    applyChromaticAberration(imageData, chromaticAberration);
  } else {
    // use the complex one
    applyChromaticAberrationComplex(
      imageData,
      chromaticAberration,
      chromaticAbbMode
    );
  }
}
// 'horizontal', 'vertical', 'diagonal', 'radial', 'random', 'grid'

 
  
if (scanlines !== 0) {
  if (scanlineComplexMode === "horizontal") {
    // simple horizontal scanlines
    applyScanlines(imageData, scanlines, 0, 6, scanlineSpacing);
  } else {
    // all other modes handled by complex
    applyScanlinesComplex(
      imageData,
      scanlines,
      0.1,
      50,
      scanlineSpacing,
      [0, 0, 0],
      scanlineComplexMode,
      1.1
    );
  }
}
// 'horizontal', 'vertical', 'grid', 'gridCrossBright'

  


//  applyVHS(imageData, {
//     chromaOffset: 1,
//     scanlineThickness: 2,
//     scanlineSpacing: 3,
//     noise: 0.1,
//     fade: 10.05,
//     jitter: 5,
//     vignette: true
//   });

  // applyBetaMax(imageData, {
  //   vignette: false,
  //   scanlineThickness: 2,
  //   scanlineSpacing: 3,
  //   noise: 0.1,
  //   fade: 10.05,
    
  //   jitter: 50,
  //   blendMode: "normal", // "normal", "multiply", "screen", "overlay"
  //   opacity: 1
  // });


// 
// 
// 
// 
// 

  // --- Apply **user curve sliders** on top of LUT ---
  const { curvePointsR, curvePointsG, curvePointsB } = updateCurvesAndApply();
  applyCurves(imageData, curvePointsR, curvePointsG, curvePointsB);

  // --- Blend with original if needed ---
  applyBlendMode(imageData, originalImageData, blendMode, blendAmount);

  // --- Render to canvas ---
  ctx.putImageData(imageData, 0, 0);

  // --- Vignette ---
  if (vignette) applyVignette(canvas, ctx);
}






/**
 * Build a tone LUT (look-up table) for per-channel adjustments.
// including an option for exposure as well as brightness <--------
// result: lifted shadows + whites pushed up smoothly, then a bit more punch across the whole range.
// stacked as :
        Exposure first (logarithmic scaling of tonal curve).
        Brightness second (linear gain).
/**
// exposure (crush) on same slider as fade (negative values)
/**
 * @param {object} channelCurve - Curve points (shadow, mid, high)
 * @param {number} brightness   - Linear gain multiplier (1 = neutral)
 * @param {number} contrast     - Contrast factor
 * @param {number} contrastBoost - Extra shaping for soft/hard contrast
 * @param {number} fade         - Fade toward white (0–1)
 * @param {number} exposure     - Exposure in stops (can be fractional, e.g. -0.75, +1.3)
 * @returns {Uint8ClampedArray} - LUT mapping 0–255 input to adjusted values
 */
function buildToneLUT(
  channelCurve,
  brightness,
  contrast,
  contrastBoost,
  fade // now doubles as fade (0–1) or exposure when negative (0 … -2)
) {
  const lut = new Uint8ClampedArray(256);
  const shadow = channelCurve.shadow ?? 0;
  const mid    = channelCurve.mid ?? 128;
  const high   = channelCurve.high ?? 255;

  for (let i = 0; i < 256; i++) {
    // Step 1: Interpolate between shadow/mid/high
    let val = i < 128
      ? shadow + ((mid - shadow) / 128) * i
      : mid + ((high - mid) / 127) * (i - 128);

    // Step 2: Contrast around midpoint 128
    let contrastVal = (val - 128) * contrast + 128;

    // Step 3: Optional contrastBoost shaping
    if (contrastBoost > 0) {
      val = contrastVal + ((val * contrast - contrastVal) * Math.pow(contrastBoost, 1.5));
    } else if (contrastBoost < 0) {
      val = contrastVal + (((val - 128) * (contrast * 0.5) + 128 - contrastVal) * Math.pow(Math.abs(contrastBoost), 1.5));
    } else {
      val = contrastVal;
    }

    // Step 4a: If fade is negative → treat as exposure
    if (fade < 0) {
      // Map fade (-2 → 0) to exposure stops (-2 → 0)
      const exposure = Math.max(-2, Math.min(0, fade));
      const scale = Math.pow(2, exposure);
      const norm = val / 255;

      // Safe exposure: linear in shadows, exponential otherwise
      if (norm < 0.05) {
        val = 255 * (norm * scale); // safe linear scale in deep blacks
      } else {
        val = 255 * Math.pow(norm, 1 / scale);
      }
    }

    // Step 4b: Apply brightness (linear gain)
    val *= brightness;

    // Step 5: If fade is positive → apply fade to white
    if (fade > 0) {
      val = val + fade * (255 - val);
    }

    // Clamp to 0–255
    lut[i] = Math.min(255, Math.max(0, Math.round(val)));
  }

  return lut;
}














// --- Sync numeric slider values (including curves) ---
// Called when applying a preset or saving current slider state
export function syncNumericControls(preset) {
  const controlsMap = {
    brightness: 'brightness-slider',
    contrast: 'contrast-slider',
    contrastBoost: 'contrastBoost-slider',
    fade: 'fade-slider',
    saturation: 'saturation-slider',
    vibrance: 'vibrance-slider',
    blur: 'blur-slider',
    noise: 'noise-slider',
    blendAmount: 'blendAmount-slider',
    'tint-r': 'tintR-slider',
    'tint-g': 'tintG-slider',
    'tint-b': 'tintB-slider',
  };

  // --- Non-curve sliders ---
  Object.entries(controlsMap).forEach(([key, id]) => {
    const el = document.getElementById(id);
    if (!el) return;

    if (key.startsWith('tint-')) {
      const channel = key.split('-')[1];
      el.value = preset.tint?.[channel] ?? 0;
    } else {
      el.value = preset[key] ?? el.value;
    }

    // Update display if exists
    const display = document.getElementById(`${id.replace('-slider','')}-value`);
    if (display) display.textContent = el.value;
  });

  // --- Curve sliders (R, G, B) ---
  ['R','G','B'].forEach(channel => {
    const shadowSlider = document.getElementById(`curve${channel}-shadow-slider`);
    const midSlider    = document.getElementById(`curve${channel}-mid-slider`);
    const highSlider   = document.getElementById(`curve${channel}-high-slider`);

    if (!shadowSlider || !midSlider || !highSlider) return;

    const shadowVal = preset.curves?.[channel]?.shadow ?? 0;
    const midVal    = preset.curves?.[channel]?.mid ?? 128;
    const highVal   = preset.curves?.[channel]?.high ?? 255;

    shadowSlider.value = shadowVal;
    midSlider.value    = midVal;
    highSlider.value   = highVal;

    const shadowDisplay = document.getElementById(`curve${channel}Shadow-value`);
    const midDisplay    = document.getElementById(`curve${channel}Mid-value`);
    const highDisplay   = document.getElementById(`curve${channel}High-value`);

    if (shadowDisplay) shadowDisplay.textContent = shadowVal;
    if (midDisplay)    midDisplay.textContent = midVal;
    if (highDisplay)   highDisplay.textContent = highVal;
  });

  // --- Build updated curves object back into preset ---
  preset.curves = ['R','G','B'].reduce((acc, channel) => {
    acc[channel] = {
      shadow: parseInt(document.getElementById(`curve${channel}-shadow-slider`).value, 10),
      mid: parseInt(document.getElementById(`curve${channel}-mid-slider`).value, 10),
      high: parseInt(document.getElementById(`curve${channel}-high-slider`).value, 10),
    };
    return acc;
  }, {});
}





// --- Helper to capitalize type for matching span ID ---
function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

// --- Attach curve slider listeners once, independent of presets ---
export function attachCurveSliderListeners() {
  ['R','G','B'].forEach(channel => {
    ['shadow','mid','high'].forEach(type => {
      const slider = document.getElementById(`curve${channel}-${type}-slider`);
      const display = document.getElementById(`curve${channel}${capitalize(type)}-value`);
      if (!slider || !display) return;

      slider.addEventListener('input', () => {
        display.textContent = slider.value;
        // No preset overwrite — just update curves in the current image
        updateCurvesAndApply();
      });
    });
  });
}

// --- Update curves based on slider positions ---
export function updateCurvesAndApply() {
  const curvePointsR = getCurvePoints('R');
  const curvePointsG = getCurvePoints('G');
  const curvePointsB = getCurvePoints('B');
  return { curvePointsR, curvePointsG, curvePointsB };
}

// --- Get curve points from sliders ---
function getCurvePoints(channel) {
  return [
    [0, parseInt(document.getElementById(`curve${channel}-shadow-slider`).value, 10)],
    [128, parseInt(document.getElementById(`curve${channel}-mid-slider`).value, 10)],
    [255, parseInt(document.getElementById(`curve${channel}-high-slider`).value, 10)]
  ];
}

// --- Blend mode function ---
export function applyBlendMode(imageData, originalImageData, mode, strength) {
  if (!originalImageData || !originalImageData.data || !mode || strength <= 0 || mode === 'normal') return;
  strength = Math.min(1, Math.max(0, strength));

  const data = imageData.data;
  const base = originalImageData.data;

  for (let i = 0; i < data.length; i += 4) {
    for (let c = 0; c < 3; c++) {
      const blended = blendChannel(base[i+c], data[i+c], mode);
      data[i+c] = Math.round(base[i+c]*(1-strength) + blended*strength);
    }
    data[i+3] = data[i+3];
  }
}
