const imageCache = {};

/**
 * Load an image asynchronously.
 * Caches images to avoid redundant loads.
 * Only for local files (crossOrigin removed).
 * @param {string} src - Image path or object URL
 * @returns {Promise<HTMLImageElement>}
 */
export async function loadImage(src) {
  if (imageCache[src]) return imageCache[src];

  const img = await new Promise((resolve, reject) => {
    const i = new Image();
    i.onload = () => resolve(i);
    i.onerror = () => reject(new Error(`Failed to load image: ${src}`));
    i.src = src;
  });

  imageCache[src] = img;
  return img;
}
