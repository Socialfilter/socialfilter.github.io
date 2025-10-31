/**
 * Apply chromatic aberration effect with multiple modes.
 * @param {ImageData} imageData - The image to modify
 * @param {number} offset - Maximum pixel shift for channels
 * @param {string} chromaticAbbMode - One of: 'horizontal', 'vertical', 'diagonal', 'radial', 'random', 'grid'
 */
export function applyChromaticAberrationComplex(imageData, offset = 1, chromaticAbbMode = 'horizontal') {
  if (offset <= 0) return;

  const { width, height, data } = imageData;
  const original = new Uint8ClampedArray(data);
  const idx = (x, y, c) => ((y * width + x) * 4 + c);

  const cx = width / 2;
  const cy = height / 2;
  const gridSpacing = 8; // for grid chromaticAbbMode

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = idx(x, y, 0);
      let xRed = x, yRed = y, xBlue = x, yBlue = y;

      switch (chromaticAbbMode) {
        case 'horizontal':
          xRed = Math.min(width - 1, x + offset);
          xBlue = Math.max(0, x - offset);
          break;

        case 'vertical':
          yRed = Math.min(height - 1, y + offset);
          yBlue = Math.max(0, y - offset);
          break;

        case 'diagonal':
          xRed = Math.min(width - 1, x + offset);
          yRed = Math.min(height - 1, y + offset);
          xBlue = Math.max(0, x - offset);
          yBlue = Math.max(0, y - offset);
          break;

        case 'radial':
          const dx = x - cx;
          const dy = y - cy;
          const dist = Math.sqrt(dx*dx + dy*dy);
          const scale = (dist / Math.max(cx, cy)) * offset;
          xRed = Math.min(width - 1, Math.max(0, x + dx * scale));
          yRed = Math.min(height - 1, Math.max(0, y + dy * scale));
          xBlue = Math.min(width - 1, Math.max(0, x - dx * scale));
          yBlue = Math.min(height - 1, Math.max(0, y - dy * scale));
          break;

        case 'random':
          const randOffset = () => Math.floor(Math.random() * offset * 2) - offset;
          xRed = Math.min(width - 1, Math.max(0, x + randOffset()));
          yRed = Math.min(height - 1, Math.max(0, y + randOffset()));
          xBlue = Math.min(width - 1, Math.max(0, x + randOffset()));
          yBlue = Math.min(height - 1, Math.max(0, y + randOffset()));
          break;

        case 'grid':
          const isRedCell = (x % gridSpacing === 0 || y % gridSpacing === 0);
          xRed = Math.min(width - 1, x + (isRedCell ? offset : 0));
          xBlue = Math.max(0, x - (isRedCell ? offset : 0));
          break;
      }

      // Apply channels
      data[i]     = original[idx(Math.round(xRed), Math.round(yRed), 0)];
      data[i + 1] = original[idx(x, y, 1)];
      data[i + 2] = original[idx(Math.round(xBlue), Math.round(yBlue), 2)];
      data[i + 3] = original[i + 3]; // alpha
    }
  }
}