import {clamp} from '../utils/clamp.js'

export function applySaturation(imageData, saturation = 1) {
  const data = imageData.data;
  for (let i = 0; i < data.length; i += 4) {
    const gray = 0.2989 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    data[i] = clamp(gray + (data[i] - gray) * saturation, 0, 255);
    data[i + 1] = clamp(gray + (data[i + 1] - gray) * saturation, 0, 255);
    data[i + 2] = clamp(gray + (data[i + 2] - gray) * saturation, 0, 255);
  }
}
