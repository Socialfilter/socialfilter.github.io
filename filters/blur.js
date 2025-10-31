// blur - box and motion
// box blur positive slider values
export function applyBlur(imageData, radius = 1) {
  const { width, height, data } = imageData;

  if (radius === 0) return imageData;

  // --- BOX BLUR for positive radius ---
  if (radius > 0) {
    const copy = new Uint8ClampedArray(data);
    const r = Math.max(1, Math.floor(radius));

    const index = (x, y) => (y * width + x) * 4;

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        let rSum = 0, gSum = 0, bSum = 0, aSum = 0;
        let count = 0;

        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            const nx = x + dx;
            const ny = y + dy;
            if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
              const idx = index(nx, ny);
              rSum += copy[idx];
              gSum += copy[idx + 1];
              bSum += copy[idx + 2];
              aSum += copy[idx + 3];
              count++;
            }
          }
        }

        const idx = index(x, y);
        data[idx]     = rSum / count;
        data[idx + 1] = gSum / count;
        data[idx + 2] = bSum / count;
        data[idx + 3] = aSum / count;
      }
    }

  } 
  // motion blur - negative slider values
  else {
  const motionLength = Math.abs(radius * 10); // controls blur length
  if (motionLength > 0) {
    const copy = new Uint8ClampedArray(data);

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        let r = 0, g = 0, b = 0, a = 0;
        let count = 0;

        // Horizontal motion blur
        for (let i = 0; i < motionLength; i++) {
          const ix = Math.min(width - 1, x + i); // move right
          const idx = (y * width + ix) * 4;
          r += copy[idx];
          g += copy[idx + 1];
          b += copy[idx + 2];
          a += copy[idx + 3];
          count++;
        }

        const idx = (y * width + x) * 4;
        data[idx]     = r / count;
        data[idx + 1] = g / count;
        data[idx + 2] = b / count;
        data[idx + 3] = a / count;
      }
    }
  }
}

// 
  return imageData;
}

