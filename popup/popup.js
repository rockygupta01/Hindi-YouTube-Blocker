document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.getElementById('enableToggle');
  const countEl = document.getElementById('blockedCount');
  const optionsBtn = document.getElementById('optionsBtn');

  // Load current settings
  chrome.storage.local.get({
    enabled: true,
    blockedCount: 0
  }, (items) => {
    toggle.checked = items.enabled;
    countEl.textContent = items.blockedCount;
  });

  // Listen for changes
  toggle.addEventListener('change', (e) => {
    chrome.storage.local.set({ enabled: e.target.checked });
  });

  optionsBtn.addEventListener('click', () => {
    chrome.runtime.openOptionsPage();
  });

  // Update count dynamically if popup is open while browsing
  chrome.storage.onChanged.addListener((changes, namespace) => {
    if (namespace === 'local' && changes.blockedCount) {
      countEl.textContent = changes.blockedCount.newValue;
    }
  });
});
