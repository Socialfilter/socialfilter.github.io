// controlsManager.js

import {
  reapplyCurrentSettings,
  resetControlsToDefault,
  removeActivePresetHighlights,
  clearLastFilteredImageData
} from './updateUI.js';
import { setActivePreset } from '../presets/builtInPresetsManager.js';
import { updateSliderFill } from './updateSliderFill.js';
import { controls } from '../utils/mapIdsToSliders.js';
import { initScheduler, scheduleReapply, cancelScheduledReapply } from '../utils/rafScheduler.js';

import { resetCompareButton } from '../utils/compareBtn.js';

import {updateContrastBoostState} from '../utils/handleContrastBoostSlider.js';
// runs once at startup - disable contrast boost slider if contrast slider at value 1 




export function initializeControls(canvas, ctx, getOriginalImageData) {
  // Initialize scheduler with correct callback
  initScheduler(canvas, ctx, getOriginalImageData, controls, reapplyCurrentSettings);

  // Warn if any element not found
  for (const [key, el] of Object.entries(controls)) {
    if (!el) console.warn(`Control element not found: ${key}`);
  }

  function updateDisplay(control, key) {
    const valueSpan = document.getElementById(`${key}-value`);
    if (!valueSpan) return;
    
    valueSpan.textContent = control.value ?? '';
  }

  // Hook up events for each control
  Object.entries(controls).forEach(([key, control]) => {
    if (!control) return;

    // Input -> schedule reapply
    const eventType = control.type === 'checkbox' ? 'change' : 'input';
    control.addEventListener(eventType, () => {
      updateDisplay(control, key);
      setActivePreset(null);
      removeActivePresetHighlights();
      scheduleReapply();
    });

   // Label click to reset that control (only for sliders, not checkboxes)
if (control.type !== 'checkbox') {
  const label = document.querySelector(`label[for="${control.id}"]`);
  if (label) {
    label.classList.add('cursor-pointer');
    label.addEventListener('click', () => {
      resetControlsToDefault(key, control, controls);
      updateDisplay(control, key);
      if (control.classList.contains('slider-fill')) updateSliderFill(control);
      setActivePreset(null);
      removeActivePresetHighlights();
      scheduleReapply();

      // re-check boost state
      if (control.id === 'contrast-slider') {
        updateContrastBoostState();
      }
    });
  }
}


    // Initialize numeric display
    updateDisplay(control, key);
    if (control.classList.contains('slider-fill')) updateSliderFill(control);
  });

  // Reset all button
  const resetBtn = document.getElementById('resetBtn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (!confirm('Remove all edits? This cannot be undone.')) return;
      const originalImageData = getOriginalImageData();
      resetAllFilters(canvas, ctx, controls, originalImageData);

      // re-check boost state
      updateContrastBoostState();
    });
  }

  return controls;
}

export function resetAllFilters(canvas, ctx, controls, originalImageData) {
  if (!originalImageData) return;

  cancelScheduledReapply();
  setActivePreset(null);
  removeActivePresetHighlights();

  // Reset all controls
  Object.keys(controls).forEach(key => {
    const control = controls[key];
    if (!control) return;
    resetControlsToDefault(key, control, controls);
  });

  // Update displays
  updateAllDisplays(controls);
  Object.values(controls).forEach(ctrl => {
    if (ctrl && ctrl.classList && ctrl.classList.contains('slider-fill')) {
      updateSliderFill(ctrl);
    }
  });

  // Draw original image
  const cleanCopy = new ImageData(
    new Uint8ClampedArray(originalImageData.data),
    originalImageData.width,
    originalImageData.height
  );
  ctx.putImageData(cleanCopy, 0, 0);

  resetCompareButton();

  clearLastFilteredImageData();

}

export function updateAllDisplays(controls) {
  Object.entries(controls).forEach(([key, control]) => {
    if (!control) return;
    
    const valueSpan = document.getElementById(`${key}-value`);
    if (!valueSpan) return;
    
    valueSpan.textContent = control.value ?? '';
  });
}
