// compareBtn.js
let isComparing = false;
let compareBtn = null;
let ctx = null;
let getOriginalImageData = null;
let getLastFilteredImageData = null;

/**
 * Initializes the compare button logic.
 * Must be called once after DOM is ready.
 */
export function initCompareButton(options) {
  compareBtn = options.compareBtn;
  ctx = options.ctx;
  getOriginalImageData = options.getOriginalImageData;
  getLastFilteredImageData = options.getLastFilteredImageData;

  if (!compareBtn) return;

  compareBtn.addEventListener('click', () => {
    toggleCompare();
  });
}

/**
 * Toggles between original and filtered image.
 */
export function toggleCompare() {
  if (!ctx || !compareBtn) return;

  const originalImageData = getOriginalImageData?.();
  const lastFiltered = getLastFilteredImageData?.();

  if (!originalImageData || !lastFiltered) return;

  if (isComparing) {
    ctx.putImageData(lastFiltered, 0, 0);
    compareBtn.classList.remove('rotate-180');
    isComparing = false;
  } else {
    ctx.putImageData(originalImageData, 0, 0);
    compareBtn.classList.add('rotate-180');
    isComparing = true;
  }
}

/**
 * Resets the compare button to default state.
 * Optionally redraws the current original image if needed.
 */
export function resetCompareButton() {
  if (!compareBtn) return;

  compareBtn.classList.remove('rotate-180');

  if (isComparing && ctx && getOriginalImageData) {
    // redraw current original image
    const originalImageData = getOriginalImageData();
    if (originalImageData) {
      ctx.putImageData(originalImageData, 0, 0);
    }
  }

  isComparing = false;
}
