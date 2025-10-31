function clampa(val, min = 0, max = 255) {
  return Math.max(min, Math.min(max, val));
}

// Blend two values by a blend mode
function blendPixel(base, blend, mode = "normal") {
  switch (mode) {
    case "multiply":
      return (base * blend) / 255;
    case "screen":
      return 255 - ((255 - base) * (255 - blend)) / 255;
    case "overlay":
      return base < 128
        ? (2 * base * blend) / 255
        : 255 - (2 * (255 - base) * (255 - blend)) / 255;
    case "normal":
    default:
      return blend;
  }
}

export function applyBetaMax(imageData, settings = {}) {
  const {
    chromaOffset = 0,
    scanlineThickness = 1,
    scanlineSpacing = 2,
    noise = 0,
    fade = 0,
    jitter = 0,
    vignette = false,
    blendMode = "normal",
    opacity = 1 // 0 = no effect, 1 = full effect
  } = settings;

  const { width, height, data } = imageData;
  const original = new Uint8ClampedArray(data);

  // 1. Chroma shift
  if (chromaOffset > 0) {
    const temp = new Uint8ClampedArray(data);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4;
        const shiftX = Math.min(width - 1, x + chromaOffset);
        const redI = (y * width + shiftX) * 4;
        data[i] = temp[redI];
        data[i + 1] = temp[i + 1];
        data[i + 2] = temp[i + 2];
      }
    }
  }

  // 2. Noise
  for (let i = 0; i < data.length; i += 4) {
    for (let c = 0; c < 3; c++) {
      const rand = (Math.random() - 0.5) * 255 * noise;
      data[i + c] = clampa(data[i + c] + rand);
    }
  }

  // 3. Fade / color wash with blend mode
  for (let i = 0; i < data.length; i += 4) {
    for (let c = 0; c < 3; c++) {
      const blended = data[i + c] + fade * (original[i + c] - data[i + c]);
      data[i + c] = clampa(blendPixel(data[i + c], blended, blendMode));
    }
  }

  // 4. Horizontal scanlines
  for (let y = 0; y < height; y += scanlineThickness + scanlineSpacing) {
    for (let t = 0; t < scanlineThickness; t++) {
      const rowY = y + t;
      if (rowY >= height) continue;
      for (let x = 0; x < width; x++) {
        const i = (rowY * width + x) * 4;
        for (let c = 0; c < 3; c++) {
          data[i + c] = clampa(data[i + c] * 0.7 + 50);
        }
      }
    }
  }

  // 5. Row jitter
  if (jitter > 0) {
    const temp = new Uint8ClampedArray(data);
    for (let y = 0; y < height; y++) {
      const shift = Math.floor((Math.random() - 0.5) * jitter);
      if (shift === 0) continue;
      for (let x = 0; x < width; x++) {
        const srcI = (y * width + x) * 4;
        const dstY = Math.min(height - 1, Math.max(0, y + shift));
        const dstI = (dstY * width + x) * 4;
        for (let c = 0; c < 3; c++) {
          data[dstI + c] = temp[srcI + c];
        }
      }
    }
  }

  // 6. Vignette
  if (vignette) {
    const cx = width / 2;
    const cy = height / 2;
    const maxDist = Math.sqrt(cx * cx + cy * cy);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4;
        const dx = x - cx;
        const dy = y - cy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const factor = 1 - (dist / maxDist) * 0.1;
        for (let c = 0; c < 3; c++) {
          data[i + c] = clampa(data[i + c] * factor);
        }
      }
    }
  }

  // 7. Apply opacity blend with original
  if (opacity < 1) {
    for (let i = 0; i < data.length; i += 4) {
      for (let c = 0; c < 3; c++) {
        data[i + c] = clampa(original[i + c] * (1 - opacity) + data[i + c] * opacity);
      }
    }
  }
}
