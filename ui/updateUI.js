// updateUI.js


import { defaultSliderValues } from '../ui/defaultSliderValues.js';
import { resetCompareButton } from '../utils/compareBtn.js';

  let lastFilteredImageData = null;

  export function setLastFilteredImageData(imageData) {
    lastFilteredImageData = imageData;
  }

  export function getLastFilteredImageData() {
    return lastFilteredImageData;
  }

  export function clearLastFilteredImageData() {
    lastFilteredImageData = null;
  }

// goto 166
  export function getCurrentSettings(controls) {
    return {
      brightness: parseFloat(controls.brightness.value),
      contrast: parseFloat(controls.contrast.value),
      contrastBoost: parseFloat(controls.contrastBoost.value),
      blur: parseFloat(controls.blur.value),
      saturation: parseFloat(controls.saturation.value),
      saturationHSL: controls.saturationHSL.checked,
      vibrance: parseFloat(controls.vibrance.value),
      vibranceHSL: controls.vibranceHSL.checked,
      fade: parseFloat(controls.fade.value),
      noise: parseFloat(controls.noise.value),
      noiseA: controls.noiseA.checked,
      noiseB: controls.noiseB.checked,
      noiseC: controls.noiseC.checked,
      tint: {
        r: parseInt(controls.tintR.value),
        g: parseInt(controls.tintG.value),
        b: parseInt(controls.tintB.value),
      },
      lightLeakGradientOne: {
        hue: parseFloat(controls.lightLeakGradientOneHue.value),
        spread: parseFloat(controls.lightLeakGradientOneSpread.value),
        density: parseFloat(controls.lightLeakGradientOneDensity.value),
        position: parseFloat(controls.lightLeakGradientOnePosition.value),
        opacity: parseFloat(controls.lightLeakGradientOpacity.value),
        lightLeakGradientBlendMode: controls.lightLeakGradientBlendMode.value,
      },
      lightLeakGradientTwo: {
        hue: parseFloat(controls.lightLeakGradientTwoHue.value),
        spread: parseFloat(controls.lightLeakGradientTwoSpread.value),
        density: parseFloat(controls.lightLeakGradientTwoDensity.value),
        direction: controls.lightLeakGradientTwoDirection.value,
        opacity: parseFloat(controls.lightLeakGradientOpacity.value),
        lightLeakGradientBlendMode: controls.lightLeakGradientBlendMode.value,
      },
      chromaticAberration: parseFloat(controls.chromaticAberration.value),
      chromaticAbbMode: controls.chromaticAbbMode.value,
      scanlines: parseFloat(controls.scanlines.value),
      scanlineSpacing: parseFloat(controls.scanlineSpacing.value),
      scanlineComplexMode: controls.scanlineComplexMode.value,
      vignette: controls.vignette.checked,
      blendAmount: parseFloat(controls.blendAmount.value),
      blendMode: controls.blendMode.value,

      // --- Ready-to-use curves object ---
      curves: {
        R: {
          shadow: parseInt(controls.curveRShadow.value),
          mid: parseInt(controls.curveRMid.value),
          high: parseInt(controls.curveRHigh.value),
        },
        G: {
          shadow: parseInt(controls.curveGShadow.value),
          mid: parseInt(controls.curveGMid.value),
          high: parseInt(controls.curveGHigh.value),
        },
        B: {
          shadow: parseInt(controls.curveBShadow.value),
          mid: parseInt(controls.curveBMid.value),
          high: parseInt(controls.curveBHigh.value),
        },
      },
    };
  }




  export function reapplyCurrentSettings(canvas, ctx, getOriginalImageData, controls) {
    if (!getOriginalImageData || !controls) return;

    const settings = getCurrentSettings(controls);
    applyFiltersManually(settings, canvas, ctx, getOriginalImageData);
  }



  export async function applyFiltersManually(settings, canvas, ctx, getOriginalImageData) {
  const originalImageData = getOriginalImageData();

  const imageData = new ImageData(
    new Uint8ClampedArray(originalImageData.data),
    originalImageData.width,
    originalImageData.height
  );

  const { applyFilters } = await import('../core/applyFilters.js');
  applyFilters(imageData, settings, canvas, ctx, originalImageData);

  // Always snapshot canvas for Compare
  setLastFilteredImageData(ctx.getImageData(0, 0, canvas.width, canvas.height));
}





  // Helper: set control value and update its numeric display if present
  function setControlValue(controlId, value, isCheckbox = false, numericDisplayId = null) {
    const control = document.getElementById(controlId);
    if (!control) return;

    if (isCheckbox) {
      control.checked = !!value;
    } else {
      control.value = value;
    }

    if (numericDisplayId) {
      const display = document.getElementById(numericDisplayId);
      if (display) {
        display.textContent = isCheckbox ? (value ? 'On' : 'Off') : value;
      }
    }
  }




export function updateControlsUI(presetOrName) {
  if (!presetOrName) return;

  let preset = null;
  if (typeof presetOrName === 'object') {
    preset = presetOrName;
  } else {
    preset = null;
  }

  if (!preset) return;

  // --- First, handle the HSL checkbox explicitly ---
  const saturationHslCheckbox = document.getElementById('saturationHSL-checkbox');
  if (saturationHslCheckbox) {
    saturationHslCheckbox.checked = preset.saturationHSL ?? false;
  }
  const vibranceHslCheckbox = document.getElementById('vibranceHSL-checkbox');
  if (vibranceHslCheckbox) {
    vibranceHslCheckbox.checked = preset.vibranceHSL ?? false;
  }

  resetCompareButton();

  // --- Then handle all other controls ---
  Object.entries(preset).forEach(([key, value]) => {
    switch (key) {
      case 'tint':
        ['r','g','b'].forEach(ch => {
          setControlValue(`tint${ch.toUpperCase()}-slider`, value[ch] ?? 0, false, `tint${ch.toUpperCase()}-value`);
        });
        break;

      case 'curves':
        ['R','G','B'].forEach(channel => {
          const curve = value[channel];
          if (curve && typeof curve === 'object') {
            setControlValue(`curve${channel}-shadow-slider`, curve.shadow ?? 0, false, `curve${channel}-shadow-value`);
            setControlValue(`curve${channel}-mid-slider`, curve.mid ?? 128, false, `curve${channel}-mid-value`);
            setControlValue(`curve${channel}-high-slider`, curve.high ?? 255, false, `curve${channel}-high-value`);
          }
        });
        break;

      case 'lightLeakGradientOne':
      case 'lightLeakGradientTwo': {
        const baseKey = key;
        const gradient = value || {};

        // Sliders
        setControlValue(`${baseKey}Hue-slider`, gradient.hue ?? 0, false, `${baseKey}Hue-value`);
        setControlValue(`${baseKey}Spread-slider`, gradient.spread ?? 0, false, `${baseKey}Spread-value`);
        setControlValue(`${baseKey}Density-slider`, gradient.density ?? 0, false, `${baseKey}Density-value`);

        if (baseKey === "lightLeakGradientOne") {
          setControlValue(`${baseKey}Position-slider`, gradient.position ?? 0, false, `${baseKey}Position-value`);
        }

        // Shared controls (Opacity + Blend Mode)
        if (gradient.opacity !== undefined) {
          setControlValue("lightLeakGradientOpacity-slider", gradient.opacity, false, "lightLeakGradientOpacity-value");
        }
        if (gradient.lightLeakGradientBlendMode !== undefined) {
          setControlValue("lightLeakGradientBlendMode-dropdown", gradient.lightLeakGradientBlendMode);
        }

        if (baseKey === "lightLeakGradientTwo" && gradient.direction !== undefined) {
          setControlValue("lightLeakGradientTwoDirection-dropdown", gradient.direction);
        }

        break;
      }

      case 'chromaticAbbMode':
        setControlValue('chromaticAbbMode-dropdown', value);
        break;
      
      case 'scanlineComplexMode':
        setControlValue('scanlineComplexMode-dropdown', value);
        break;

      case 'blendAmount':
        setControlValue('blendAmount-slider', value, false, 'blendAmount-value');
        break;

      case 'blendMode':
        setControlValue('blendMode', value);
        break;

      default:
        if (typeof value === 'boolean') {
          setControlValue(`${key}-checkbox`, value, true, `${key}-value`);
        } else {
          setControlValue(`${key}-slider`, value, false, `${key}-value`);
        }
        break;
    }
// 
  });
}





  export function removeActivePresetHighlights() {
    document.querySelectorAll('[data-preset]').forEach(btn => btn.classList.remove('active'));
  }






// Reset all controls
export function resetControlsToDefault(keyOrControls, control) {
  
  const key = keyOrControls;
    if (!control) return;

    if (!(key in defaultSliderValues)) return;

    const val = defaultSliderValues[key];

    if (control.type === "checkbox") {
      control.checked = val;
    } else {
      control.value = val;
    } 
}
