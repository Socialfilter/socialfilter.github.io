import {clamp} from '../utils/clamp.js'

// random pixel noise (default no checkboxes)

export function applyNoise(imageData, noiseAmount = 0) {
  const data = imageData.data;
  for (let i = 0; i < data.length; i += 4) {
    const noise = (Math.random() - 0.5) * noiseAmount * 255;
    data[i] = clamp(data[i] + noise, 0, 255);
    data[i + 1] = clamp(data[i + 1] + noise, 0, 255);
    data[i + 2] = clamp(data[i + 2] + noise, 0, 255);
  }
}




// smooth kernel noise (checkbox a)

export function applyNoiseA(imageData, noiseAmount) {
  const { width, height, data } = imageData;
  const noiseScale = noiseAmount * 255;

  // Temporary line buffer to correlate noise across horizontal pixels
  const rowNoise = new Float32Array(width);

  for (let y = 0; y < height; y++) {
    // Fill rowNoise with correlated random values
    let last = 0;
    for (let x = 0; x < width; x++) {
      const rand = (Math.random() - 0.5) * noiseScale * 0.6; // base randomness
      // Slight correlation with previous pixel
      rowNoise[x] = last * 0.6 + rand;
      last = rowNoise[x];
    }

    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;

      // brightness-dependent noise scaling (darker = stronger)
      const brightness = (data[idx] + data[idx + 1] + data[idx + 2]) / (3 * 255);
      const adjustedNoise = rowNoise[x] * (1 - brightness);

      data[idx]     = clamp(data[idx]     + adjustedNoise, 0, 255);
      data[idx + 1] = clamp(data[idx + 1] + adjustedNoise, 0, 255);
      data[idx + 2] = clamp(data[idx + 2] + adjustedNoise, 0, 255);
    }
  }
}








// 2D correlated noise (checkbox b)

export function applyNoiseB(imageData, noiseAmount) {
  const { width, height, data } = imageData;
  const noiseScale = noiseAmount * 255;

  // Temporary buffers for current and previous row
  const rowNoise = new Float32Array(width);
  const prevRowNoise = new Float32Array(width);

  for (let y = 0; y < height; y++) {
    let last = 0;

    // Generate correlated horizontal noise for this row
    for (let x = 0; x < width; x++) {
      const rand = (Math.random() - 0.5) * noiseScale * 0.5;
      // Horizontal correlation
      rowNoise[x] = last * 0.5 + rand;
      last = rowNoise[x];
    }

    // Apply vertical correlation by blending with previous row
    for (let x = 0; x < width; x++) {
      rowNoise[x] = rowNoise[x] * 0.7 + prevRowNoise[x] * 0.3;
    }

    // Apply noise to pixels
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;

      // brightness-dependent scaling (darker = more visible grain)
      const brightness = (data[idx] + data[idx + 1] + data[idx + 2]) / (3 * 255);
      const adjustedNoise = rowNoise[x] * (1 - brightness);

      data[idx]     = clamp(data[idx]     + adjustedNoise, 0, 255);
      data[idx + 1] = clamp(data[idx + 1] + adjustedNoise, 0, 255);
      data[idx + 2] = clamp(data[idx + 2] + adjustedNoise, 0, 255);
    }

    // Swap buffers for next row
    const temp = prevRowNoise;
    prevRowNoise.set(rowNoise);
    rowNoise.set(temp); // reuse temp buffer
  }
}









// chromatic noise (checkbox c)

// Chromatic noise with larger grain
export function applyNoiseC(imageData, noiseAmount, colorVariation = 0.1, grainSize = 4) {
  const { width, height, data } = imageData;
  const noiseScale = noiseAmount * 255;

  // Buffers for correlated noise at coarse resolution
  const rowNoise = new Float32Array(Math.ceil(width / grainSize));
  const prevRowNoise = new Float32Array(Math.ceil(width / grainSize));

  for (let y = 0; y < height; y++) {
    let last = 0;

    // Generate correlated noise at coarse "grain blocks"
    for (let gx = 0; gx < rowNoise.length; gx++) {
      const rand = (Math.random() - 0.5) * noiseScale * 0.5;
      rowNoise[gx] = last * 0.5 + rand; // horizontal correlation
      last = rowNoise[gx];
    }

    // Apply vertical correlation
    for (let gx = 0; gx < rowNoise.length; gx++) {
      rowNoise[gx] = rowNoise[gx] * 0.7 + prevRowNoise[gx] * 0.3;
    }

    // Apply noise to pixels in this row
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const gx = Math.floor(x / grainSize); // pick noise block
      const brightness = (data[idx] + data[idx + 1] + data[idx + 2]) / (3 * 255);
      const baseNoise = rowNoise[gx] * (1 - brightness);

      // Random per-channel chroma offsets
      const rOffset = baseNoise * (1 + (Math.random() - 0.5) * colorVariation);
      const gOffset = baseNoise * (1 + (Math.random() - 0.5) * colorVariation);
      const bOffset = baseNoise * (1 + (Math.random() - 0.5) * colorVariation);

      data[idx]     = clamp(data[idx]     + rOffset, 0, 255);
      data[idx + 1] = clamp(data[idx + 1] + gOffset, 0, 255);
      data[idx + 2] = clamp(data[idx + 2] + bOffset, 0, 255);
    }

    // Swap buffers for next row
    const temp = prevRowNoise;
    prevRowNoise.set(rowNoise);
    rowNoise.set(temp);
  }
}

















// ISSUES with the following - dont use for now


// this is how they would be called in applyFilters.js
//  --------------------------------------------------
// chunky with gaussian/uniform modes - args = amount, grain size, mode
//  --------------------------------------------------

  // Fine uniform noise
  // applyNoise(imageData, 0.3, 1, 'uniform');

  // Chunky uniform noise
  // applyNoise(imageData, 0.5, 8, 'uniform');

  // Photographic grain (Gaussian, softer)
  // if (noise > 0) applyNoise(imageData, 0.1, 0.1, 'gaussian');

//  --------------------------------------------------
// chunky with gaussian/uniform and blend mode options - args = amount, grain size, mode, blend mode
//  --------------------------------------------------

  // Fine Gaussian luminance noise (film grain style)
  // applyNoise(imageData, 0.3, 2, 'gaussian', 'luminance');

  // Chunky uniform additive noise
  // applyNoise(imageData, 0.5, 6, 'uniform', 'add');

  // Screen blend = bright speckles
  // applyNoise(imageData, 0.4, 4, 'uniform', 'screen');

  // Multiply blend = dark speckles
  // applyNoise(imageData, 0.4, 4, 'uniform', 'multiply');



// chunky noise
// export function applyNoise(imageData, noiseAmount = 0, grainSize = 1) {
//   const { data, width, height } = imageData;

//   for (let y = 0; y < height; y += grainSize) {
//     for (let x = 0; x < width; x += grainSize) {
//       // One random value per "block"
//       const noise = (Math.random() - 0.5) * noiseAmount * 255;

//       // Apply the same noise to all pixels in this block
//       for (let dy = 0; dy < grainSize; dy++) {
//         for (let dx = 0; dx < grainSize; dx++) {
//           const px = x + dx;
//           const py = y + dy;
//           if (px < width && py < height) {
//             const i = (py * width + px) * 4;
//             data[i]     = clamp(data[i] + noise, 0, 255);
//             data[i + 1] = clamp(data[i + 1] + noise, 0, 255);
//             data[i + 2] = clamp(data[i + 2] + noise, 0, 255);
//           }
//         }
//       }
//     }
//   }
// }





// chunky with gaussian/uniform modes

// Helper: Gaussian noise using Box–Muller transform
// function gaussianRandom() {
//   let u = 0, v = 0;
//   while (u === 0) u = Math.random(); // avoid log(0)
//   while (v === 0) v = Math.random();
//   return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
// }

// /**
//  * Apply noise to an image.
//  * @param {ImageData} imageData - The image to modify
//  * @param {number} noiseAmount - Strength of noise (0–1)
//  * @param {number} grainSize - Size of grain blocks (1 = per pixel, >1 = chunky)
//  * @param {'uniform'|'gaussian'} mode - Distribution type
//  */
// export function applyNoise(imageData, noiseAmount = 0, grainSize = 1, mode = 'uniform') {
//   const { data, width, height } = imageData;

//   for (let y = 0; y < height; y += grainSize) {
//     for (let x = 0; x < width; x += grainSize) {
//       // Pick one noise value per block
//       let noise;
//       if (mode === 'gaussian') {
//         noise = gaussianRandom() * noiseAmount * 128; // scaled softer
//       } else {
//         noise = (Math.random() - 0.5) * noiseAmount * 255;
//       }

//       // Apply to all pixels in the block
//       for (let dy = 0; dy < grainSize; dy++) {
//         for (let dx = 0; dx < grainSize; dx++) {
//           const px = x + dx;
//           const py = y + dy;
//           if (px < width && py < height) {
//             const i = (py * width + px) * 4;
//             data[i]     = clamp(data[i] + noise, 0, 255);
//             data[i + 1] = clamp(data[i + 1] + noise, 0, 255);
//             data[i + 2] = clamp(data[i + 2] + noise, 0, 255);
//           }
//         }
//       }
//     }
//   }
// }





// chunky with gaussian/uniform and blend mode options

// Apply noise to an image with grain size, distribution, and blend modes.

//  @param {ImageData} imageData
//  @param {number} noiseAmount - Strength of noise (0–1)
//  @param {number} grainSize - Block size (1 = fine, >1 = chunky)
//  @param {'uniform'|'gaussian'} mode - Noise distribution
//  @param {'add'|'luminance'|'screen'|'multiply'} blendMode - How to mix noise


// export function applyNoise(
//   imageData,
//   noiseAmount = 0,
//   grainSize = 1,
//   mode = 'uniform',
//   blendMode = 'add'
// ) {
//   const { data, width, height } = imageData;

//   for (let y = 0; y < height; y += grainSize) {
//     for (let x = 0; x < width; x += grainSize) {
//       // One noise value per block
//       let noise;
//       if (mode === 'gaussian') {
//         noise = gaussianRandom() * noiseAmount * 128; // softer scaling
//       } else {
//         noise = (Math.random() - 0.5) * noiseAmount * 255;
//       }

//       // Normalize for blending (0–1 scale)
//       const noiseNorm = clamp((noise / 255) + 0.5, 0, 1);

//       // Apply to block
//       for (let dy = 0; dy < grainSize; dy++) {
//         for (let dx = 0; dx < grainSize; dx++) {
//           const px = x + dx;
//           const py = y + dy;
//           if (px < width && py < height) {
//             const i = (py * width + px) * 4;

//             if (blendMode === 'add') {
//               // Direct add/subtract
//               data[i]     = clamp(data[i] + noise, 0, 255);
//               data[i + 1] = clamp(data[i + 1] + noise, 0, 255);
//               data[i + 2] = clamp(data[i + 2] + noise, 0, 255);
//             }
//             else if (blendMode === 'luminance') {
//               // Add same noise across all channels (grayscale grain)
//               data[i]     = clamp(data[i] + noise, 0, 255);
//               data[i + 1] = clamp(data[i + 1] + noise, 0, 255);
//               data[i + 2] = clamp(data[i + 2] + noise, 0, 255);
//             }
//             else if (blendMode === 'screen') {
//               // Lighten: 1 - (1 - base) * (1 - noise)
//               data[i]     = 255 * (1 - (1 - data[i] / 255) * (1 - noiseNorm));
//               data[i + 1] = 255 * (1 - (1 - data[i + 1] / 255) * (1 - noiseNorm));
//               data[i + 2] = 255 * (1 - (1 - data[i + 2] / 255) * (1 - noiseNorm));
//             }
//             else if (blendMode === 'multiply') {
//               // Darken: base * noise
//               data[i]     = data[i] * noiseNorm;
//               data[i + 1] = data[i + 1] * noiseNorm;
//               data[i + 2] = data[i + 2] * noiseNorm;
//             }
//           }
//         }
//       }
//     }
//   }
// }

