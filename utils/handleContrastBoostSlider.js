const contrastSlider = document.getElementById('contrast-slider');
const contrastBoostSlider = document.getElementById('contrastBoost-slider');

export function updateContrastBoostState() {
  const contrastValue = parseFloat(contrastSlider.value);

  // allow small floating point errors
  if (contrastValue > 0.995 && contrastValue < 1.005) {
    contrastBoostSlider.disabled = true;
    contrastBoostSlider.classList.add("opacity-50", "cursor-not-allowed");
  } else {
    contrastBoostSlider.disabled = false;
    contrastBoostSlider.classList.remove("opacity-50", "cursor-not-allowed");
  }
}

// update live when slider moves
contrastSlider.addEventListener('input', updateContrastBoostState);
