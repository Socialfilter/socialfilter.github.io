import { applyChromaticAberrationComplex } from './chromaticAberrationComplex.js'
import { applyScanlines } from './scanlines.js'

export function applyVHS(imageData, settings = {}) {
  const {
    chromaOffset,
    scanlineThickness,
    scanlineSpacing,
    noise,
    fade,
    jitter,
    vignette
  } = settings;

  const { width, height, data } = imageData;
  const original = new Uint8ClampedArray(data);

  // 1. Chromatic aberration (horizontal)
  applyChromaticAberrationComplex(imageData, chromaOffset, 'radial');

  // 2. Horizontal scanlines
  applyScanlines(imageData, scanlineThickness, 1, 50, scanlineSpacing, [0,0,0]);

  // 3. Noise / static
  for (let i = 0; i < data.length; i += 4) {
    for (let c = 0; c < 3; c++) {
      const rand = (Math.random() - 0.5) * 255 * noise;
      data[i + c] = Math.min(255, Math.max(0, data[i + c] + rand));
    }
  }

  // 4. Fade / color wash
  for (let i = 0; i < data.length; i += 4) {
    data[i]   = data[i] + fade * (original[i] - data[i]);
    data[i+1] = data[i+1] + fade * (original[i+1] - data[i+1]);
    data[i+2] = data[i+2] + fade * (original[i+2] - data[i+2]);
  }

  // 5. Jitter (row shift)
  for (let y = 0; y < height; y++) {
    const shift = Math.floor((Math.random() - 0) * jitter);
    if (shift === 0) continue;

    for (let x = 0; x < width; x++) {
      const srcI = ((y * width + x) * 4);
      const dstY = Math.min(height-1, Math.max(0, y + shift));
      const dstI = (dstY * width + x) * 4;
      for (let c = 0; c < 3; c++) {
        data[dstI + c] = original[srcI + c];
      }
    }
  }

  // 6. Optional vignette
  // if (vignette) applyVignette({ data, width, height });
}



