// ============================================
// Typewriter Typer - Content Script
// Types text character by character into any
// focused input/textarea/contenteditable field
// ============================================

let isTyping = false;
let stopRequested = false;
let typingIndicator = null;
let lastFocusedElement = null;

// Track the last focused input/editable element
document.addEventListener("focusin", (e) => {
  const el = e.target;
  if (
    el.tagName === "INPUT" ||
    el.tagName === "TEXTAREA" ||
    el.isContentEditable
  ) {
    lastFocusedElement = el;
  }
});

// Default settings
let settings = {
  speed: 50,
  randomize: true,
  variation: 30
};

// Load settings from storage
chrome.storage?.local?.get(["speed", "randomize", "variation"], (result) => {
  if (result.speed !== undefined) settings.speed = result.speed;
  if (result.randomize !== undefined) settings.randomize = result.randomize;
  if (result.variation !== undefined) settings.variation = result.variation;
});

// Listen for settings changes
chrome.storage?.onChanged?.addListener((changes) => {
  if (changes.speed) settings.speed = changes.speed.newValue;
  if (changes.randomize) settings.randomize = changes.randomize.newValue;
  if (changes.variation) settings.variation = changes.variation.newValue;
});

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function getDelay() {
  if (!settings.randomize) return settings.speed;
  const offset = Math.floor(Math.random() * settings.variation * 2) - settings.variation;
  return Math.max(10, settings.speed + offset);
}

// Show floating indicator
function showIndicator(current, total) {
  if (!typingIndicator) {
    typingIndicator = document.createElement("div");
    typingIndicator.id = "typewriter-indicator";
    document.body.appendChild(typingIndicator);
  }
  const pct = Math.round((current / total) * 100);
  typingIndicator.innerHTML = `
    <span class="typewriter-spinner"></span>
    Typing... ${pct}% (${current}/${total})
    <button id="typewriter-stop-btn" title="Stop typing">✕</button>
  `;
  typingIndicator.style.display = "flex";

  const stopBtn = document.getElementById("typewriter-stop-btn");
  if (stopBtn) {
    stopBtn.onclick = () => { stopRequested = true; };
  }
}

function hideIndicator() {
  if (typingIndicator) {
    typingIndicator.style.display = "none";
  }
}

// Dispatch a realistic key event
function fireKeyEvent(el, type, char) {
  const eventInit = {
    key: char,
    code: `Key${char.toUpperCase()}`,
    charCode: char.charCodeAt(0),
    keyCode: char.charCodeAt(0),
    which: char.charCodeAt(0),
    bubbles: true,
    cancelable: true
  };
  el.dispatchEvent(new KeyboardEvent(type, eventInit));
}

// Type into a standard input or textarea
async function typeIntoInput(el, text) {
  el.focus();

  for (let i = 0; i < text.length; i++) {
    if (stopRequested) break;

    const char = text[i];

    // Fire keydown
    fireKeyEvent(el, "keydown", char);

    // Insert character using native input event for React/Angular/Vue compatibility
    const nativeInputValueSetter =
      Object.getOwnPropertyDescriptor(
        el.tagName === "TEXTAREA"
          ? window.HTMLTextAreaElement.prototype
          : window.HTMLInputElement.prototype,
        "value"
      )?.set;

    if (nativeInputValueSetter) {
      const cursorPos = el.selectionStart ?? el.value.length;
      const before = el.value.substring(0, cursorPos);
      const after = el.value.substring(cursorPos);
      nativeInputValueSetter.call(el, before + char + after);
      el.selectionStart = el.selectionEnd = cursorPos + 1;
    } else {
      el.value += char;
    }

    // Fire input event
    el.dispatchEvent(new InputEvent("input", {
      data: char,
      inputType: "insertText",
      bubbles: true,
      cancelable: true
    }));

    // Fire keyup
    fireKeyEvent(el, "keyup", char);

    showIndicator(i + 1, text.length);
    await sleep(getDelay());
  }
}

// Type into a contenteditable element (like Google Docs, rich text editors)
async function typeIntoContentEditable(el, text) {
  el.focus();

  for (let i = 0; i < text.length; i++) {
    if (stopRequested) break;

    const char = text[i];

    fireKeyEvent(el, "keydown", char);

    // Use execCommand for contenteditable
    if (char === "\n") {
      document.execCommand("insertLineBreak", false);
    } else {
      document.execCommand("insertText", false, char);
    }

    fireKeyEvent(el, "keyup", char);

    showIndicator(i + 1, text.length);
    await sleep(getDelay());
  }
}

// Main type function
async function startTyping(text) {
  if (isTyping) {
    stopRequested = true;
    await sleep(100);
  }

  isTyping = true;
  stopRequested = false;

  let activeEl = document.activeElement;

  // If focus was lost (e.g. user clicked the popup), fall back to the last focused input
  const isActiveInput = activeEl &&
    (activeEl.tagName === "INPUT" || activeEl.tagName === "TEXTAREA" || activeEl.isContentEditable);

  if (!isActiveInput) {
    activeEl = lastFocusedElement;
  }

  if (!activeEl) {
    showNotification("Click on an input field first, then try again.");
    isTyping = false;
    return;
  }

  const isInput = activeEl.tagName === "INPUT" || activeEl.tagName === "TEXTAREA";
  const isEditable = activeEl.isContentEditable;

  if (!isInput && !isEditable) {
    showNotification("Click on an input field or editable area first, then try again.");
    isTyping = false;
    return;
  }

  try {
    if (isInput) {
      await typeIntoInput(activeEl, text);
    } else {
      await typeIntoContentEditable(activeEl, text);
    }

    if (stopRequested) {
      showNotification("Typing stopped.");
    } else {
      showNotification("Done typing!");
    }
  } finally {
    isTyping = false;
    stopRequested = false;
    hideIndicator();
  }
}

function showNotification(msg) {
  const notif = document.createElement("div");
  notif.className = "typewriter-notification";
  notif.textContent = msg;
  document.body.appendChild(notif);
  setTimeout(() => notif.remove(), 2500);
}

// Listen for messages from background/popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "typeText" && message.text) {
    startTyping(message.text);
    sendResponse({ status: "started" });
  }
  if (message.action === "stop") {
    stopRequested = true;
    sendResponse({ status: "stopped" });
  }
  return true;
});

// Keyboard shortcut: Alt+T to type saved text from storage
document.addEventListener("keydown", (e) => {
  if (e.altKey && e.key === "t" && !isTyping) {
    e.preventDefault();
    chrome.storage.local.get(["savedText"], (result) => {
      if (result.savedText && result.savedText.trim()) {
        startTyping(result.savedText);
      } else {
        showNotification("No saved text. Open the extension popup and enter text first.");
      }
    });
  }
});
