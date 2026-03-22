# Typewriter Typer

A Chrome extension that simulates real keyboard typing — character by character — into any input field, textarea, or contenteditable element. Instead of pasting, it types text naturally with configurable speed and randomized delays.

## Features

- **Natural typing simulation** — dispatches real keyboard events (`keydown`, `input`, `keyup`) so it works with React, Angular, Vue, and other frameworks
- **Alt+T shortcut** — focus any input field, press `Alt+T`, and it types your saved text
- **Adjustable speed** — control typing delay from 10ms (fast) to 300ms (slow)
- **Random variation** — optional natural typing variation so it doesn't look robotic
- **Right-click menu** — select text on any page, right-click, and choose "Typewriter: Type this text"
- **Auto-save** — text and settings persist across sessions
- **Progress indicator** — floating overlay shows typing progress with a stop button
- **Works everywhere** — supports `<input>`, `<textarea>`, and `contenteditable` elements

## Installation

1. Download or clone this repository
2. Open `chrome://extensions/` in Chrome
3. Enable **Developer mode** (top right toggle)
4. Click **Load unpacked**
5. Select the extension folder

## Usage

1. Open the extension popup and enter your text (it auto-saves)
2. Adjust typing speed and variation as needed
3. Go to any webpage and click on an input field
4. Press **Alt+T** to start typing

### Alternative methods

- **Right-click menu**: Select text on any page → Right-click → *Typewriter: Type this text*
- The selected text will be typed into the last focused input field

## Files

| File | Description |
|------|-------------|
| `manifest.json` | Extension configuration (Manifest V3) |
| `popup.html` | Extension popup UI |
| `popup.js` | Popup logic — saves text and settings to storage |
| `content.js` | Content script — handles typing simulation |
| `background.js` | Service worker — context menu setup |
| `style.css` | Styles for typing indicator and notifications |

## Permissions

- `storage` — save text and settings
- `activeTab` — access the current tab to inject typing
- `contextMenus` — right-click "Type this text" option

## License

MIT
