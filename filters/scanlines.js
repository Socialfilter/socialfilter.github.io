export function applyScanlines(
  imageData,
  thickness,          // from slider (-6 … +6, 0 = off)
  minThickness,
  maxThickness,
  spacing             // from slider (1 … 6)
) {
  if (thickness === 0) return; // bail only if exactly zero

  // --- Remap thickness ---
  if (thickness > 0) thickness += .1;   // 1→2, 5→6
  if (thickness < 0) thickness -= .1;   // -1→-2, -5→-6

  // --- Remap spacing ---
  if (spacing > 0) spacing += 1;       // 1→2, 5→6
  if (spacing < 0) spacing -= 1;       // keep symmetry in case you want negative spacing later

  const isWhite = thickness > 0;
  const absThickness = Math.abs(thickness);

  // Corrected color logic
  const scanlineColor = isWhite ? [255, 255, 255] : [0, 0, 0];

  const data = imageData.data;
  const width = imageData.width;
  const height = imageData.height;

  const lineThickness = Math.max(minThickness, Math.min(maxThickness, Math.round(absThickness)));

  // Strength mapping
  const t = (lineThickness - minThickness) / Math.max(1, (maxThickness - minThickness));
  const darkenFactor = 1 - t * 0.5;
  const brightnessBoost = 1 + t * 0.1;

  const cycle = Math.max(1, Math.round(lineThickness * spacing));

  // Loop pixels
  for (let y = 0; y < height; y++) {
    const isScanline = (y % cycle) < lineThickness;

    if (!isScanline) continue;

    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;

      for (let c = 0; c < 3; c++) {
        let val = data[i + c];
        val *= brightnessBoost;

        // Darken + tint toward scanline color
        val = val * darkenFactor + scanlineColor[c] * (1 - darkenFactor);

        data[i + c] = Math.min(255, Math.max(0, Math.round(val)));
      }
    }
  }
}
