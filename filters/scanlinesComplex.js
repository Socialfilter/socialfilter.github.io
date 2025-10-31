export function applyScanlinesComplex(
  imageData,
  thickness = 0,          // scanlines slider
  minThickness = 1,
  maxThickness = 50,
  spacing = 2,            // scanlineSpacing slider
  scanlineColor = [0, 0, 0], // default, overridden internally
  scanlineComplexMode = 'horizontal',    // 'horizontal', 'vertical', 'grid', 'gridCrossBright'
  crossBoost = 1.3        // extra brightness at intersections
) {
  if (thickness === 0) return; // nothing to do

  // --- Remap thickness ---
  if (thickness > 0) thickness += 1;  // 1→2, 5→6
  if (thickness < 0) thickness -= 1;  // -1→-2, -5→-6

  // --- Remap spacing ---
  const adjustedSpacing = spacing + 1; // 0→1, 1→2, etc.

  const isWhite = thickness > 0;
  const absThickness = Math.abs(thickness);

  // override scanline color
  scanlineColor = isWhite ? [255, 255, 255] : [0, 0, 0];

  const data = imageData.data;
  const width = imageData.width;
  const height = imageData.height;

  const lineThickness = Math.max(minThickness, Math.min(maxThickness, Math.round(absThickness)));

  // Brightness/tint mapping
  const t = (lineThickness - minThickness) / Math.max(1, (maxThickness - minThickness));
  const darkenFactor = 1 - t * 0.9;
  const brightnessBoost = 1 + t * 0.2;

  const spacingPixels = Math.max(1, Math.round(lineThickness * adjustedSpacing));

  // --- Precompute line maps ---
  const horizMap = new Uint8Array(height);
  const vertMap = new Uint8Array(width);

  for (let y = 0; y < height; y++) {
    horizMap[y] = (y % spacingPixels) < lineThickness ? 1 : 0;
  }
  for (let x = 0; x < width; x++) {
    vertMap[x] = (x % spacingPixels) < lineThickness ? 1 : 0;
  }

  // --- Pixel loop ---
  for (let y = 0; y < height; y++) {
    const isHorizontal = horizMap[y];
    for (let x = 0; x < width; x++) {
      const isVertical = vertMap[x];

      let isLine = false;
      let isCross = false;

      if (scanlineComplexMode === 'horizontal') {
        isLine = isHorizontal;
      } else if (scanlineComplexMode === 'vertical') {
        isLine = isVertical;
      } else if (scanlineComplexMode === 'grid') {
        isLine = isHorizontal || isVertical;
      } else if (scanlineComplexMode === 'gridCrossBright') {
        isLine = isHorizontal || isVertical;
        isCross = isHorizontal && isVertical;
      }

      const i = (y * width + x) * 4;

      const brightnessFactor = isCross
        ? brightnessBoost * crossBoost
        : brightnessBoost;

      const tintFactor = isLine ? 1 - darkenFactor : 0;
      const darkFactor = isLine ? darkenFactor : 1;

      for (let c = 0; c < 3; c++) {
        let val = data[i + c] * brightnessFactor;
        if (isLine) {
          val = val * darkFactor + scanlineColor[c] * tintFactor;
        }
        data[i + c] = Math.min(255, Math.max(0, Math.round(val)));
      }
    }
  }
}
