// pixelFilters.js
import {clamp} from '../utils/clamp.js'
import {rgbToHsl, hslToRgb} from '../utils/colorUtil.js';


export function applyTint(imageData, tint = { r: 0, g: 0, b: 0 }) {
  const data = imageData.data;
  for (let i = 0; i < data.length; i += 4) {
    data[i] = clamp(data[i] + tint.r, 0, 255);
    data[i + 1] = clamp(data[i + 1] + tint.g, 0, 255);
    data[i + 2] = clamp(data[i + 2] + tint.b, 0, 255);
  }
}














export function applyVignette(canvas, ctx) {
  const width = canvas.width;
  const height = canvas.height;

  // Move center 25% higher than vertical center
  const centerX = width / 2;
  const centerY = height / 2 - height * 0.25;

  const innerRadius = Math.min(width, height) / 4 * 0.7;
  const outerRadius = Math.min(width, height) / 2;

  const gradient = ctx.createRadialGradient(
    centerX,
    centerY,
    innerRadius,
    centerX,
    centerY,
    outerRadius
  );

  gradient.addColorStop(0, 'rgba(0,0,0,0)'); // fully transparent center
  gradient.addColorStop(1, 'rgba(0,0,0,.3)'); // semi-transparent black edge

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
}








































export function blendChannel(base, overlay, mode) {
  switch (mode) {
    case 'multiply':
      return (base * overlay) / 255;
    case 'screen':
      return 255 - ((255 - base) * (255 - overlay)) / 255;
    case 'darken':
      return Math.min(base, overlay);
    case 'lighten':
      return Math.max(base, overlay);
    case 'overlay':
      return base < 128
        ? (2 * base * overlay) / 255
        : 255 - (2 * (255 - base) * (255 - overlay)) / 255;
    case 'soft-light':
      return softLight(base, overlay);
    case 'hard-light':
      return hardLight(base, overlay);
    case 'difference':
      return Math.abs(base - overlay);
    case 'exclusion':
      return base + overlay - (2 * base * overlay) / 255;

    // Added modes
    case 'add':
      return Math.min(base + overlay, 255);
    case 'subtract':
      return Math.max(base - overlay, 0);
    case 'colordodge':
      return overlay === 255 ? 255 : Math.min(255, (base * 255) / (255 - overlay));
    case 'colorburn':
      return overlay === 0 ? 0 : Math.max(0, 255 - ((255 - base) * 255) / overlay);

    case 'normal':
    default:
      return overlay;
  }
}

function softLight(b, o) {
  b /= 255;
  o /= 255;
  let result;
  if (o < 0.5) {
    result = b - (1 - 2 * o) * b * (1 - b);
  } else {
    const d = b < 0.25
      ? ((16 * b - 12) * b + 4) * b
      : Math.sqrt(b);
    result = b + (2 * o - 1) * (d - b);
  }
  return Math.round(result * 255);
}

function hardLight(b, o) {
  b /= 255;
  o /= 255;
  const result = o < 0.5
    ? 2 * o * b
    : 1 - 2 * (1 - o) * (1 - b);
  return Math.round(result * 255);
}











// Curves
// Curves: generate LUT from control points
function generateCurveLUT(points) {
  // Ensure points are sorted by input (x)
  points.sort((a, b) => a[0] - b[0]);
  const lut = new Uint8ClampedArray(256);

  for (let i = 0; i < 256; i++) {
    // Find segment containing i
    let p0 = points[0], p1 = points[points.length - 1];
    for (let j = 0; j < points.length - 1; j++) {
      if (i >= points[j][0] && i <= points[j + 1][0]) {
        p0 = points[j];
        p1 = points[j + 1];
        break;
      }
    }

    const t = (i - p0[0]) / (p1[0] - p0[0]);
    let val = p0[1] + t * (p1[1] - p0[1]);

    // Clamp to [0,255] to stay within 8-bit color
    lut[i] = Math.max(0, Math.min(255, Math.round(val)));
  }

  return lut;
}

// Apply RGB curves using LUTs
export function applyCurves(imageData, curveR, curveG, curveB) {
  const data = imageData.data;
  const rLUT = generateCurveLUT(curveR);
  const gLUT = generateCurveLUT(curveG);
  const bLUT = generateCurveLUT(curveB);

  for (let i = 0; i < data.length; i += 4) {
    data[i]   = rLUT[data[i]];     // Red
    data[i+1] = gLUT[data[i+1]];   // Green
    data[i+2] = bLUT[data[i+2]];   // Blue
    // alpha unchanged
  }
}
