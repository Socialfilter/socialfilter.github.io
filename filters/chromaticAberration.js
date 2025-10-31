export function applyChromaticAberration(imageData, offset = 1) {
  if (offset <= 0) return; // no effect

  const { width, height, data } = imageData;
  // Make a copy of original pixels for reference
  const original = new Uint8ClampedArray(data);

  // Helper to get pixel index
  const idx = (x, y, c) => ((y * width + x) * 4 + c);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      // Clamp x offsets to image boundaries:
      const xRed = Math.min(width - 1, x + offset);
      const xBlue = Math.max(0, x - offset);

      const i = idx(x, y, 0);

      // Red channel from shifted right pixel
      data[i] = original[idx(xRed, y, 0)];
      // Green channel from current pixel (no shift)
      data[i + 1] = original[idx(x, y, 1)];
      // Blue channel from shifted left pixel
      data[i + 2] = original[idx(xBlue, y, 2)];

      // Preserve alpha channel
      data[i + 3] = original[idx(x, y, 3)];
    }
  }
}


