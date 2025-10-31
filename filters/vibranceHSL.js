import {rgbToHsl, hslToRgb} from '../utils/colorUtil.js';


/**
 * Apply vibrance to an image while protecting skin tones
 * 
 * @param {ImageData} imageData - The ImageData object to modify
 * @param {number} vibrance - Strength of the vibrance (0 = no change)
 */
export function applyVibranceHSL(imageData, vibrance = 0) {
  if (vibrance === 0) return;

  const data = imageData.data;

  // Skin tone hue range in normalized H (0-1)
  // Roughly 15°–40° hue -> 15/360 ≈ 0.042 to 40/360 ≈ 0.111
  const skinHueMin = 0.04;
  const skinHueMax = 0.12;

  // Skin tone dampening factor (0 = no boost, 1 = full boost)
  const skinDampening = 0.9; // tweak this to protect skin more/less

  for (let i = 0; i < data.length; i += 4) {
    let [h, s, l] = rgbToHsl(data[i], data[i + 1], data[i + 2]);

    // Base vibrance boost: less saturated pixels get more boost
    let boost = (1 - s) * vibrance;

    // --- Skin tone protection ---
    // If pixel hue is in skin range, reduce boost
    if (h >= skinHueMin && h <= skinHueMax) {
      boost *= skinDampening;
    }

    // Optional: you could also dampen by luminance if desired
    // Example: protect midtones where skin often lies
    // const luminanceDamp = (l > 0.2 && l < 0.8) ? 0.5 : 1.0;
    // boost *= luminanceDamp;

    // Apply boost, clamp to [0,1]
    s = Math.min(1, Math.max(0, s + boost));

    // Convert back to RGB
    const [r, g, b] = hslToRgb(h, s, l);

    data[i]     = r;
    data[i + 1] = g;
    data[i + 2] = b;
    // alpha channel stays unchanged (data[i + 3])
  }
}
























// 
// 
// 
// 
// 
// 
// 

// no skin tone balance
// Apply vibrance adjustment (boosts less saturated colors more)
// export function applyVibranceHSL(imageData, vibrance = 0) {
//   if (vibrance === 0) return;
//   const data = imageData.data;
//   for (let i = 0; i < data.length; i += 4) {
//     let [h, s, l] = rgbToHsl(data[i], data[i+1], data[i+2]);
//     const boost = (1 - s) * vibrance;
//     s += boost;
//     s = Math.min(1, Math.max(0, s));
//     const [r, g, b] = hslToRgb(h, s, l);
//     data[i] = r;
//     data[i+1] = g;
//     data[i+2] = b;
//   }
// }


// ALTERNATIVE ALGOS
// ALTERNATIVE ALGOS
// ALTERNATIVE ALGOS
// ALTERNATIVE ALGOS
// ALTERNATIVE ALGOS
// ALTERNATIVE ALGOS


// removes artifacts
// soft push (alternative 1)


// import { rgbToHsl, hslToRgb } from '../utils/colorUtil.js';
// import { clamp } from '../utils/clamp.js';

// export function applyVibranceHSL(imageData, vibrance = 0) {
//   if (vibrance === 0) return;
//   const data = imageData.data;

//   for (let i = 0; i < data.length; i += 4) {
//     let [h, s, l] = rgbToHsl(data[i], data[i + 1], data[i + 2]);

//     // Skip neutral grays or near-blacks/whites
//     if (l < 0.05 || l > 0.95) continue;

//     // Reduce effect on skin tones (typically H in range ~0 to 0.1 or ~0.9 to 1)
//     const isSkinTone = (h >= 0.03 && h <= 0.13); // roughly 20° to 47° in hue

//     // Amount of vibrance to apply is inversely proportional to current saturation
//     let boost = (1 - s) * vibrance;

//     // Weaken the effect on skin tones
//     if (isSkinTone) {
//       boost *= 0.3;
//     }

//     // Ease into high saturations
//     boost *= s * (2 - s); // Optional curve: makes boost less aggressive as s increases

//     s = clamp(s + boost, 0, 1);

//     const [r, g, b] = hslToRgb(h, s, l);
//     data[i] = r;
//     data[i + 1] = g;
//     data[i + 2] = b;
//   }
// }








// removes artifacts

// soft push (alternative 2)
// import { rgbToHsl, hslToRgb } from '../utils/colorUtil.js';
// import { clamp } from '../utils/clamp.js';

// export function applyVibranceHSL(imageData, vibrance = 0) {
//   if (vibrance === 0) return;
//   const data = imageData.data;

//   const skinHueMin = 0.04;
//   const skinHueMax = 0.12;
//   const skinDampening = 0.7;

//   for (let i = 0; i < data.length; i += 4) {
//     let [h, s, l] = rgbToHsl(data[i], data[i + 1], data[i + 2]);

//     if (s < 0.05) continue; // skip neutrals

//     let boost = (1 - s) * vibrance;

//     // curve to reduce artifacts in high saturation zones
//     boost *= (1 - Math.pow(s, 2));

//     // dampen skin tones
//     if (h >= skinHueMin && h <= skinHueMax) {
//       boost *= skinDampening;
//     }

//     // cap boost to prevent color explosions
//     boost = Math.min(boost, 0.25);

//     s = clamp(s + boost, 0, 1);

//     const [r, g, b] = hslToRgb(h, s, l);
//     data[i]     = r;
//     data[i + 1] = g;
//     data[i + 2] = b;
//   }
// }


