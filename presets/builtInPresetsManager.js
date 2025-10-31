// presetsManager.js

import { presets } from './builtInSettings.js';
import { applyFilters } from '../core/applyFilters.js';
import { updateControlsUI, getCurrentSettings, setLastFilteredImageData } from '../ui/updateUI.js';
import { updateSliderFill } from '../ui/updateSliderFill.js';
import {updateContrastBoostState} from '../utils/handleContrastBoostSlider.js';

let activePreset = null;


function getAllPresets() {
  return { ...presets};
}

/**
 * Get preset by name from combined presets
 */
function getPresetByName(name) {
  const allPresets = getAllPresets();
  return allPresets[name];
}

export function getActivePreset() {
  return activePreset;
}

export function setActivePreset(name) {
  if (name !== null && !getPresetByName(name)) {
    console.warn(`Preset ${name} not found`);
    return;
  }
  activePreset = name;
}


export function applyPreset(name, canvas, ctx, imageData, controls, originalImageData) {
  if (!imageData) return;

  const preset = getPresetByName(name);
  if (!preset) return;

  activePreset = name;

  // --- Sync preset values to controls (sliders, checkboxes, etc.) ---
  updateControlsUI(preset);

  // --- Refresh gradient fills for all sliders ---
  Object.values(controls).forEach(control => {
    if (control && control.classList.contains('slider-fill')) {
      updateSliderFill(control);
    }
      // re-check boost state
      if (control.id === 'contrast-slider') {
        updateContrastBoostState();
      }
  });


  // --- Build the fully synced settings object from controls ---
  const syncedPreset = getCurrentSettings(controls);

  // --- Apply filters ---
  applyFilters(imageData, syncedPreset, canvas, ctx, originalImageData);

  // Always snapshot canvas for Compare
  setLastFilteredImageData(ctx.getImageData(0, 0, canvas.width, canvas.height));
}


