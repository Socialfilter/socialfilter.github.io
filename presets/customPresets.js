// customPresets.js
import {
  updateControlsUI,
  applyFiltersManually,
  getCurrentSettings,
  removeActivePresetHighlights
} from "../ui/updateUI.js";
// import { resetAllFilters } from "../ui/controlsManager.js";
import { updateSliderFill } from "../ui/updateSliderFill.js";

import {updateContrastBoostState} from '../utils/handleContrastBoostSlider.js';

// ------------------ Storage helpers ------------------
const CUSTOM_PRESETS_KEY = "SocialFilter-customPresets";

function loadCustomPresets() {
  return JSON.parse(localStorage.getItem(CUSTOM_PRESETS_KEY) || "{}");
}
function saveCustomPresets(customPresets) {
  localStorage.setItem(CUSTOM_PRESETS_KEY, JSON.stringify(customPresets));
}

// ----------------- Main -----------------
export function initCustomPresets({ canvas, ctx, controls, getOriginalImageData }) {
  // --- Download current settings ---
  document.getElementById("downloadSettingsBtn").addEventListener("click", () => {
    const settings = getCurrentSettings(controls);

    // Load all custom presets from localStorage
    const presets = loadCustomPresets();

    // Find the currently active preset name by comparing settings
    let currentPresetName = Object.keys(presets).find(key => {
      const preset = presets[key];
      // simple deep equality check (or compare serialized JSON)
      return JSON.stringify(preset) === JSON.stringify(settings);
    });

    // fallback name if not found
    currentPresetName = currentPresetName || "SocialFilter";

    const blob = new Blob([JSON.stringify(settings, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `${currentPresetName.replace(/\s+/g, "_")}.json`;
    a.click();

    URL.revokeObjectURL(url);
  });


  // --- Import settings from file ---
  document.getElementById("importSettingsBtn").addEventListener("click", () => {
    document.getElementById("settingsFileInput").click();
  });

  document.getElementById("settingsFileInput").addEventListener("change", e => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
    reader.onload = async ev => {
      try {
        const settings = JSON.parse(ev.target.result);

        // full name (without .json extension)
        const fullName = file.name.replace(/\.json$/i, "");

        // truncated name for button text
        let displayName = fullName;
        if (displayName.length > 20) {
          displayName = displayName.slice(0, 20) + "...";
        }

        // save to localStorage
        const presets = loadCustomPresets();
        presets[displayName] = settings;
        saveCustomPresets(presets);

        // render new buttons
        renderCustomPresetButtons();

        // also sync UI + apply immediately
        updateControlsUI(settings);

        // refresh slider fills
        Object.values(controls).forEach(control => {
          if (control && control.classList && control.classList.contains("slider-fill")) {
            updateSliderFill(control);
          }
        });

        // make sure contrastBoost slider state is correct
        updateContrastBoostState();

        await applyFiltersManually(settings, canvas, ctx, getOriginalImageData);

        // assign tooltip after render
        const container = document.getElementById("customPresetButtonsContainer");
        const btn = [...container.querySelectorAll("button.customPresetBtn")]
          .find(b => b.textContent === displayName);
        if (btn) btn.title = fullName;

      } catch (err) {
        console.error("Invalid settings file:", err);
        alert("Invalid settings file.");
      }
    };
    reader.readAsText(file);

// 
// 
// 
});


  // --- Create custom preset manually ---
  document.getElementById("createCustomPresetBtn").addEventListener("click", () => {
    const name = document.getElementById("newCustomPresetName").value.trim();
    if (!name) return alert("Please enter a preset name.");

    const customPresets = loadCustomPresets();
    if (customPresets[name]) {
      if (!confirm(`A preset named "${name}" already exists. Overwrite?`)) return;
    }

    const settings = getCurrentSettings(controls);
    customPresets[name] = settings;
    saveCustomPresets(customPresets);

    renderCustomPresetButtons();
    document.getElementById("newCustomPresetName").value = "";
  });

  // --- Clear all custom customPresets ---
  document.getElementById("clearCustomPresetsBtn").addEventListener("click", () => {
  if (!confirm("Remove ALL custom presets?")) return;

    
    localStorage.removeItem(CUSTOM_PRESETS_KEY);
    renderCustomPresetButtons();

});


  // --- Render buttons on init ---
  renderCustomPresetButtons();

  // ----------------- Helper: render buttons -----------------
  function renderCustomPresetButtons() {
    const container = document.getElementById("customPresetButtonsContainer");
    container.innerHTML = "";

    const customPresets = loadCustomPresets();
    const entries = Object.entries(customPresets).reverse(); // newest last → first

   entries.forEach(([displayName, settings]) => {
  const wrapper = document.createElement("div");
  wrapper.className = "relative inline-block";

  const btn = document.createElement("button");
  btn.setAttribute("data-preset", displayName);
  btn.textContent = displayName; // truncated for UI

  // ✅ Store the full file name (with .json) in the dataset
  btn.dataset.fullName = settings.fullNameWithExtension || settings.fullName || displayName;
  btn.title = btn.dataset.fullName; // tooltip shows full name

  btn.className = "customPresetBtn text-left w-full p-0 bg-[#111] text-white cursor-pointer select-none";

  if (!container.firstChild) btn.classList.add("active");

  btn.addEventListener("click", async () => {
    removeActivePresetHighlights();
    btn.classList.add("active");

    updateControlsUI(settings);
    Object.values(controls).forEach(control => {
      if (control?.classList?.contains("slider-fill")) updateSliderFill(control);
    });

    // ensure contrastBoost gets refreshed
    updateContrastBoostState();

    await applyFiltersManually(settings, canvas, ctx, getOriginalImageData);
  });

  const del = document.createElement("button");
  del.textContent = "×";
  del.className = "delBtn absolute top-0 right-0 bottom-0 text-white bg-[#f3333311] font-bold cursor-pointer select-none text-sm";
  del.addEventListener("click", e => {
    e.stopPropagation();
    if (!confirm(`Remove custom preset: ${displayName}?`)) return;

    const customPresets = loadCustomPresets();
    delete customPresets[displayName];
    saveCustomPresets(customPresets);

    renderCustomPresetButtons();
    removeActivePresetHighlights();
  });

  wrapper.appendChild(btn);
  wrapper.appendChild(del);
  container.appendChild(wrapper);
});


  }

  // 
}
