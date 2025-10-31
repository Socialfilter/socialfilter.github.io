import { clamp } from '../utils/clamp.js'
import { rgbToHsl, hslToRgb } from '../utils/colorUtil.js';

export function applyLightLeakGradient(
  imageData,
  lightLeakGradientOne,
  lightLeakGradientTwo,
  globalOptions = {}
) {
  // Apply global opacity and lightLeakGradientBlendMode if not defined in individual leaks
  const globalOpacity = globalOptions.opacity ?? 0.01;
  const globalBlendMode = globalOptions.lightLeakGradientBlendMode ?? 'normal';

  if (lightLeakGradientOne?.spread > 0) {
    gradientHuePosition(
      imageData,
      lightLeakGradientOne.hue,
      lightLeakGradientOne.spread,
      lightLeakGradientOne.density,
      lightLeakGradientOne.position,
      {
        ...globalOptions,
        opacity: lightLeakGradientOne.opacity ?? globalOpacity,
        lightLeakGradientBlendMode: lightLeakGradientOne.lightLeakGradientBlendMode ?? globalBlendMode
      }
    );
  }

  if (lightLeakGradientTwo?.spread > 0) {
    gradientHueDirection(
      imageData,
      lightLeakGradientTwo.hue,
      lightLeakGradientTwo.spread,
      lightLeakGradientTwo.density,
      lightLeakGradientTwo.direction,
      {
        ...globalOptions,
        opacity: lightLeakGradientTwo.opacity ?? globalOpacity,
        lightLeakGradientBlendMode: lightLeakGradientTwo.lightLeakGradientBlendMode ?? globalBlendMode
      }
    );
  }
}

function gradientHuePosition(imageData, hue, spread, density, position, opts = {}) {
  const { width, height } = imageData;
  const sigma = 0.15 + 0.15 * (spread / 15);

  // Compute the horizontal peak position
  const horizontalPeakX = Math.min(position, 1) * width;

  return gradientHueCore(imageData, hue, spread, density, opts, (x, y) => {
    let distNorm;

    if (position <= 1) {
      // Horizontal only
      distNorm = Math.abs(x - horizontalPeakX) / width;

    } else {
      // Diagonal from last horizontal peak
      const t = position - 1; // map [1,2] → [0,1]
      const anchorX = width;          // right edge
      const anchorY = height / 2;     // vertical center (could tweak)
      
      // Relative coordinates from anchor
      const relX = x - anchorX;
      const relY = y - anchorY;

      // Diagonal direction: up-left (so peak moves left as x decreases)
      const angle = (Math.PI / 4) * t; // 0 → 45°
      const dx = Math.cos(angle);
      const dy = -Math.sin(angle);

      // Project pixel onto rotated diagonal axis
      const proj = relX * dx + relY * dy;

      distNorm = Math.abs(proj) / Math.sqrt(width ** 2 + height ** 2);
    }

    return Math.exp(-(distNorm ** 2) / (2 * sigma ** 2));
  });
}

function gradientHueDirection(
  imageData,
  hue,
  spread,
  density,
  direction,
  opts = {}
) {
  const { width, height } = imageData;

  const sigma = 0.1 + 0.1 * (spread / 10);

  return gradientHueCore(imageData, hue, spread, density, opts, (x, y) => {
    let t;
    switch (direction) {
      case "left":   t = x / width;        break;
      case "right":  t = 1 - x / width;    break;
      case "top":    t = y / height;       break;
      case "bottom": t = 1 - y / height;   break;
      default:       t = x / width;        break;
    }
    return Math.exp(-(t ** 2) / (2 * sigma ** 2)); // Gaussian falloff
  });
}

function gradientHueCore(
  imageData,
  hue,
  spread,
  density,
  {
    opacity,
    blurRadius = 1,       // horizontal blur
    verticalBlurRadius = 1, // optional vertical blur
    curveExp = 1,
    whiteToHue = true,
    lightLeakGradientBlendMode
  },
  falloffFn
) {
  const { width, height, data } = imageData;
  const streakBuffer = new Float32Array(width * height * 3);

  // Base tint color
  let br, bg, bb;
  if (hue === 180) {
    br = bg = bb = 255;
  } else {
    [br, bg, bb] = hslToRgb(hue / 360, density, 0.5);
  }

  // Ease strength for spread
  
  // const easedStrength = Math.pow(spread / 100, curveExp);
  const normSpread = Math.tanh(spread / 10); // saturates at ~1 quickly
  const easedStrength = Math.pow(normSpread, curveExp);


  // Softness factor for analog-style peak
  const sigma = 0.3 + 0.1 * (spread / 10); // tweakable softness

  // Build gradient field
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const distFactor = 1 - falloffFn(x, y); // 0=center, 1=edges
      const t = Math.exp(-(distFactor ** 2) / (2 * sigma * sigma)); // smooth Gaussian falloff

      let cr, cg, cb;
      if (whiteToHue) {
        // optional tiny hue variation for analog imperfection
        const hueVariation = (Math.random() - 0.5) * 5; // ±2.5
        cr = (1 - t) * 1 + t * clamp(br + hueVariation, 0, 255);
        cg = (1 - t) * 1 + t * clamp(bg + hueVariation, 0, 255);
        cb = (1 - t) * 1 + t * clamp(bb + hueVariation, 0, 255);
      } else {
        cr = br;
        cg = bg;
        cb = bb;
      }

      const idx = (y * width + x) * 3;
      streakBuffer[idx]     = cr * easedStrength * t;
      streakBuffer[idx + 1] = cg * easedStrength * t;
      streakBuffer[idx + 2] = cb * easedStrength * t;
    }
  }

  // Horizontal blur
  const blurredH = new Float32Array(streakBuffer.length);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let sumR = 0, sumG = 0, sumB = 0, count = 0;
      for (let t = -blurRadius; t <= blurRadius; t++) {
        const nx = x + t;
        if (nx >= 0 && nx < width) {
          const nIdx = (y * width + nx) * 3;
          sumR += streakBuffer[nIdx];
          sumG += streakBuffer[nIdx + 1];
          sumB += streakBuffer[nIdx + 2];
          count++;
        }
      }
      const outIdx = (y * width + x) * 3;
      blurredH[outIdx]     = sumR / count;
      blurredH[outIdx + 1] = sumG / count;
      blurredH[outIdx + 2] = sumB / count;
    }
  }

  // Vertical blur (optional)
  const blurred = new Float32Array(blurredH.length);
  for (let x = 0; x < width; x++) {
    for (let y = 0; y < height; y++) {
      let sumR = 0, sumG = 0, sumB = 0, count = 0;
      for (let t = -verticalBlurRadius; t <= verticalBlurRadius; t++) {
        const ny = y + t;
        if (ny >= 0 && ny < height) {
          const nIdx = (ny * width + x) * 3;
          sumR += blurredH[nIdx];
          sumG += blurredH[nIdx + 1];
          sumB += blurredH[nIdx + 2];
          count++;
        }
      }
      const outIdx = (y * width + x) * 3;
      blurred[outIdx]     = sumR / count;
      blurred[outIdx + 1] = sumG / count;
      blurred[outIdx + 2] = sumB / count;
    }
  }

  // Blend helper
  function blend(base, blend, mode) {
    switch (mode) {
      case "normal":       return blend;
      case "add":          return clamp(base + blend, 0, 255);
      case "subtract":     return clamp(base - blend, 0, 255);
      case "multiply":     return (base * blend) / 255;
      case "screen":       return 255 - ((255 - base) * (255 - blend)) / 255;
      case "overlay":      return base < 128
        ? (2 * base * blend) / 255
        : 255 - (2 * (255 - base) * (255 - blend)) / 255;
      case "soft-light":   return (blend < 128)
        ? (base - (255 - base) * (255 - (2 * blend))) / 255
        : (base + (255 - base) * ((2 * blend) - 255)) / 255;
      case "hard-light":   return blend < 128
        ? (2 * base * blend) / 255
        : 255 - (2 * (255 - base) * (255 - blend)) / 255;
      case "color-dodge":  return blend === 255 ? 255 : Math.min(255, (base * 255) / (255 - blend));
      case "color-burn":   return blend === 0 ? 0 : Math.max(0, 255 - ((255 - base) * 255) / blend);
      case "difference":   return Math.abs(base - blend);
      case "exclusion":    return base + blend - (2 * base * blend) / 255;
      default:             return blend;
    }
  }

  // Blend onto image
  for (let i = 0; i < data.length; i += 4) {
    const idx = (i / 4) * 3;

    const blendR = blurred[idx]     * 255;
    const blendG = blurred[idx + 1] * 255;
    const blendB = blurred[idx + 2] * 255;

    data[i]     = clamp((1 - opacity) * data[i]     + opacity * blend(data[i],     blendR, lightLeakGradientBlendMode), 0, 255);
    data[i + 1] = clamp((1 - opacity) * data[i + 1] + opacity * blend(data[i + 1], blendG, lightLeakGradientBlendMode), 0, 255);
    data[i + 2] = clamp((1 - opacity) * data[i + 2] + opacity * blend(data[i + 2], blendB, lightLeakGradientBlendMode), 0, 255);
  }
}

