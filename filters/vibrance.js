import {clamp} from '../utils/clamp.js'

export function applyVibrance(imageData, vibrance = 0) {
  // Vibrance is a subtle saturation boost targeting less saturated colors
  const data = imageData.data;
  for (let i = 0; i < data.length; i += 4) {
    const max = Math.max(data[i], data[i + 1], data[i + 2]);
    const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
    const amt = ((Math.abs(max - avg) * 2) / 255) * vibrance;
    data[i] = clamp(data[i] + (max - data[i]) * amt, 0, 255);
    data[i + 1] = clamp(data[i + 1] + (max - data[i + 1]) * amt, 0, 255);
    data[i + 2] = clamp(data[i + 2] + (max - data[i + 2]) * amt, 0, 255);
  }
}