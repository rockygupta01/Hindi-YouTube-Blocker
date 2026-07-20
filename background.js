// background.js - Service Worker for Universal Language Content Blocker

// Keep track of blocked counts per tab
const tabBlockedCounts = {};

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'INCREMENT_BLOCKED_COUNT') {
    const tabId = sender.tab?.id;
    if (tabId) {
      if (!tabBlockedCounts[tabId]) {
        tabBlockedCounts[tabId] = 0;
      }
      tabBlockedCounts[tabId]++;
      
      // Update the badge text
      chrome.action.setBadgeText({
        tabId: tabId,
        text: tabBlockedCounts[tabId].toString()
      });
      
      // Update badge color to a nice red
      chrome.action.setBadgeBackgroundColor({
        tabId: tabId,
        color: '#E53935'
      });
    }
  }
});

// Clean up memory when tabs are closed
chrome.tabs.onRemoved.addListener((tabId) => {
  delete tabBlockedCounts[tabId];
});

// Reset count when a tab is navigated/refreshed
chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (changeInfo.status === 'loading') {
    // Only reset if it's a full page load, not just an SPA hash change
    if (changeInfo.url) {
      tabBlockedCounts[tabId] = 0;
      chrome.action.setBadgeText({ tabId, text: '' });
    }
  }
});
