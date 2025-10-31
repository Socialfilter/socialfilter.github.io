import {rgbToHsl, hslToRgb} from '../utils/colorUtil.js';

export function applySaturationHSL(imageData, saturation = 1) {
  if (saturation === 1) return; // no change needed
  const data = imageData.data;
  for (let i = 0; i < data.length; i += 4) {
    let [h, s, l] = rgbToHsl(data[i], data[i+1], data[i+2]);
    s *= saturation;
    s = Math.min(1, Math.max(0, s));
    const [r, g, b] = hslToRgb(h, s, l);
    data[i] = r;
    data[i+1] = g;
    data[i+2] = b;
  }
}
