import { loadImage } from './utils/imageUtils.js';
import { setupDownloadButton } from './utils/downloadImage.js';

import { initializeControls } from './ui/controlsManager.js';

import { 
  reapplyCurrentSettings,
  setLastFilteredImageData,
  getLastFilteredImageData,
  updateControlsUI,
  removeActivePresetHighlights
} from './ui/updateUI.js';

import { setActivePreset, applyPreset } from './presets/builtInPresetsManager.js';

import { scheduleReapply } from './utils/rafScheduler.js';

import { initCustomPresets } from './presets/customPresets.js';

import { initCompareButton, resetCompareButton } from './utils/compareBtn.js';

import {updateContrastBoostState} from './utils/handleContrastBoostSlider.js';


// run once at startup - disable contrast boost slider if contrast slider at value 1 
updateContrastBoostState();



const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

const dropzone = document.getElementById('image-drop-zone');
const imageUploadInput = document.getElementById('image-upload-input'); // hidden <input type="file">
const compareBtn = document.getElementById('compareBtn');
const downloadImageBtn = document.getElementById('downloadImageBtn');

setupDownloadButton(downloadImageBtn, canvas);

let originalImageData = null;


// --------------------------
// Maximum allowed dimensions
// --------------------------
const MAX_WIDTH = 1920;
const MAX_HEIGHT = 1100;

function confirmResize(width, height) {
  const message = `The image is too large (${width}x${height}). Resize it to fit within ${MAX_WIDTH}x${MAX_HEIGHT}?`;
  return Promise.resolve(confirm(message));
}

function resizeImage(img) {
  const ratio = Math.min(MAX_WIDTH / img.width, MAX_HEIGHT / img.height, 1);
  const resizedCanvas = document.createElement("canvas");
  resizedCanvas.width = img.width * ratio;
  resizedCanvas.height = img.height * ratio;
  const rCtx = resizedCanvas.getContext("2d");
  rCtx.drawImage(img, 0, 0, resizedCanvas.width, resizedCanvas.height);
  return resizedCanvas;
}


window.addEventListener('DOMContentLoaded', async () => {
  const getOriginalImageData = () => originalImageData;

  // --------------------------
  // Load default image
  // --------------------------
  try {
    // const img = await loadImage('landscape.jpg');
    const img = await loadImage('landscape.png');
    // const img = await loadImage('portrait.jpg');
    // const img = await loadImage('portrait.png');
    canvas.width = img.width;
    canvas.height = img.height;
    ctx.drawImage(img, 0, 0);
    originalImageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  } catch (e) {
    console.error('Failed to load default image:', e);
  }

  // --------------------------
  // Initialize controls & scheduler
  // --------------------------
  const controls = initializeControls(canvas, ctx, getOriginalImageData);

  // --------------------------
  // Preset buttons
  // --------------------------
  document.querySelectorAll('[data-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      const presetName = btn.getAttribute('data-preset');

      updateControlsUI(presetName);
      removeActivePresetHighlights();
      btn.classList.add('active');

      const freshCopy = new ImageData(
        new Uint8ClampedArray(originalImageData.data),
        originalImageData.width,
        originalImageData.height
      );

      applyPreset(presetName, canvas, ctx, freshCopy, controls, originalImageData);

      resetCompareButton();

      setActivePreset(presetName);
    });
  });

  // --------------------------
  // Slider/input changes
  // --------------------------
  function onSliderChange() {
    setActivePreset(null);
    removeActivePresetHighlights();
    scheduleReapply();

    resetCompareButton();
  }

  [
    controls.brightness,
    controls.contrast,
    controls.contrastBoost,
    controls.blur,
    controls.saturation,
    controls.saturationHSL,
    controls.vibrance,
    controls.vibranceHSL,
    controls.curveRShadow, controls.curveRMid, controls.curveRHigh,
    controls.curveGShadow, controls.curveGMid, controls.curveGHigh,
    controls.curveBShadow, controls.curveBMid, controls.curveBHigh,
    controls.fade,
    controls.noise,
    controls.noiseA,
    controls.noiseB,
    controls.noiseC,
    controls.tintR,
    controls.tintG,
    controls.tintB,
    controls.lightLeakGradientOneHue,
    controls.lightLeakGradientOneSpread,
    controls.lightLeakGradientOneDensity,
    controls.lightLeakGradientOnePosition,
    controls.lightLeakGradientTwoHue,
    controls.lightLeakGradientTwoSpread,
    controls.lightLeakGradientTwoDensity,
    controls.lightLeakGradientTwoDirection,
    controls.lightLeakGradientBlendMode,
    controls.lightLeakGradientOpacity,
    controls.chromaticAberration,
    controls.chromaticAbbMode,
    controls.scanlines,
    controls.scanlineSpacing,
    controls.scanlineComplexMode,
    controls.vignette,
    controls.blendStrength,
    controls.blendMode
  ].forEach(control => {
    if (!control) return;
    const eventType = control.type === 'checkbox' ? 'change' : 'input';
    control.addEventListener(eventType, onSliderChange);
  });

  // --------------------------
  // Compare button
  // --------------------------

  initCompareButton({
  compareBtn: document.getElementById('compareBtn'),
  ctx,
  getOriginalImageData,        // function → always up to date
  getLastFilteredImageData
});


  async function handleImageFile(file) {
    if (!file) return;

    try {
      const img = await loadImage(URL.createObjectURL(file));

      let drawTarget = img;

      // resize check
      if (img.width > MAX_WIDTH || img.height > MAX_HEIGHT) {
        const shouldResize = await confirmResize(img.width, img.height);
        if (!shouldResize) return; // user cancelled
        drawTarget = resizeImage(img);
      }

      canvas.width = drawTarget.width;
      canvas.height = drawTarget.height;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(drawTarget, 0, 0);

      originalImageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

      setActivePreset(null);
      removeActivePresetHighlights();
      updateControlsUI(null);

      scheduleReapply();
      setLastFilteredImageData(ctx.getImageData(0, 0, canvas.width, canvas.height));

      resetCompareButton();

    } catch (error) {
      console.error('Error loading uploaded image:', error);
    }
  }

  // --------------------------
  // Drag & drop + input events
  // --------------------------
  dropzone.addEventListener('click', () => imageUploadInput.click());

  imageUploadInput.addEventListener('change', (event) => {
    handleImageFile(event.target.files[0]);
  });

  dropzone.addEventListener('dragover', (event) => {
    event.preventDefault();
    dropzone.classList.add('dragover');
  });

  dropzone.addEventListener('dragleave', () => {
    dropzone.classList.remove('dragover');
  });

  dropzone.addEventListener('drop', (event) => {
    event.preventDefault();
    dropzone.classList.remove('dragover');
    if (event.dataTransfer.files.length > 0) {
      handleImageFile(event.dataTransfer.files[0]);
    }
  });


  // custom presets
  initCustomPresets({
    canvas,
    ctx,
    controls,
    getOriginalImageData,
  });


  // --------------------------
  // Initial reapply
  // --------------------------
  scheduleReapply();
});
