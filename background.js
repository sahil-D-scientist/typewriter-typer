// Create right-click context menu
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "typewriter-type-selection",
    title: "Typewriter: Type this text",
    contexts: ["selection"]
  });
});

// Handle context menu click
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "typewriter-type-selection" && info.selectionText && tab?.id) {
    chrome.tabs.sendMessage(tab.id, {
      action: "typeText",
      text: info.selectionText
    });
  }
});
