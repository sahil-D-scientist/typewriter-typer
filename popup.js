const speedSlider = document.getElementById("speedSlider");
const speedVal = document.getElementById("speedVal");
const randomize = document.getElementById("randomize");
const textInput = document.getElementById("textInput");
const savedMsg = document.getElementById("savedMsg");

let saveTimeout = null;

// Load saved settings and text
chrome.storage.local.get(["speed", "randomize", "savedText"], (result) => {
  if (result.speed !== undefined) {
    speedSlider.value = result.speed;
    speedVal.textContent = result.speed + "ms";
  }
  if (result.randomize !== undefined) {
    randomize.checked = result.randomize;
  }
  if (result.savedText !== undefined) {
    textInput.value = result.savedText;
  }
});

// Update speed label
speedSlider.addEventListener("input", () => {
  speedVal.textContent = speedSlider.value + "ms";
});

// Save settings
function saveSettings() {
  chrome.storage.local.set({
    speed: parseInt(speedSlider.value),
    randomize: randomize.checked,
    variation: 30
  });
}

speedSlider.addEventListener("change", saveSettings);
randomize.addEventListener("change", saveSettings);

// Auto-save text as user types (debounced)
function showSaved() {
  savedMsg.classList.add("show");
  setTimeout(() => savedMsg.classList.remove("show"), 1500);
}

textInput.addEventListener("input", () => {
  clearTimeout(saveTimeout);
  saveTimeout = setTimeout(() => {
    chrome.storage.local.set({ savedText: textInput.value });
    saveSettings();
    showSaved();
  }, 500);
});
