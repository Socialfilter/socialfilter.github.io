// updateSliderFill.js

const sliderFill = document.querySelectorAll('.slider-fill');

// Set of slider IDs that represent RGB values
const rgbSliders = new Set([
  'curveR-shadow-slider', 'curveR-mid-slider', 'curveR-high-slider',
  'curveG-shadow-slider', 'curveG-mid-slider', 'curveG-high-slider',
  'curveB-shadow-slider', 'curveB-mid-slider', 'curveB-high-slider',
  'tintR-slider', 'tintG-slider', 'tintB-slider'
]);

export function updateSliderFill(slider) {
  const min = parseFloat(slider.min) || 0;
  const max = parseFloat(slider.max) || 100;
  const val = parseFloat(slider.value);
  const percent = ((val - min) / (max - min)) * 100;

  let color = "orange"; // default fallback

  if (rgbSliders.has(slider.id)) {
    if (slider.id.includes('R') || slider.id.includes('red')) color = '#ef4444';   // red
    if (slider.id.includes('G') || slider.id.includes('green')) color = '#22c55e'; // green
    if (slider.id.includes('B') || slider.id.includes('blue')) color = '#3b82f6';  // blue
  }

  slider.style.background = `linear-gradient(to right, ${color} ${percent}%, #ccc ${percent}%)`;
}

// --- RAF Throttled wrapper ---
const pending = new WeakMap(); // keeps track of scheduled frames per slider

function updateSliderFillThrottled(slider) {
  if (pending.has(slider)) return; // already scheduled

  const rafId = requestAnimationFrame(() => {
    updateSliderFill(slider);
    pending.delete(slider);
  });

  pending.set(slider, rafId);
}

// Attach listeners to all sliders
sliderFill.forEach(slider => {
  const step = parseFloat(slider.step) || 1;

  // Input event: throttled
  slider.addEventListener("input", () => updateSliderFillThrottled(slider));

  // Shift + Arrow jumps
  slider.addEventListener("keydown", e => {
    if (!e.shiftKey) return;
    if (!["ArrowRight","ArrowUp","ArrowLeft","ArrowDown"].includes(e.key)) return;

    e.preventDefault();

    const current = parseFloat(slider.value);
    const min = parseFloat(slider.min) || 0;
    const max = parseFloat(slider.max) || 100;

    let jump;
    if (step === 0.1) jump = 0.1;
    else if (step === 1) jump = 10;
    else jump = step * 10;

    if (e.key === "ArrowRight" || e.key === "ArrowUp") slider.value = Math.min(max, current + jump);
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") slider.value = Math.max(min, current - jump);

    slider.dispatchEvent(new Event("input", { bubbles: true }));
  });

  // Initialize fill immediately
  updateSliderFill(slider);
});
