window.HindiBlocker = window.HindiBlocker || {};

window.HindiBlocker.storage = {
  settings: {
    enabled: true,
    blockedLanguages: ['hindi'],
    blockedKeywords: [],
    whitelistedChannels: [],
    blockedCount: 0
  },

  async init() {
    return new Promise((resolve) => {
      chrome.storage.local.get(this.settings, (items) => {
        this.settings = items;
        resolve();
      });
    });
  },

  incrementBlockedCount() {
    this.settings.blockedCount++;
    chrome.storage.local.set({ blockedCount: this.settings.blockedCount });
  },

  listenForChanges(callback) {
    chrome.storage.onChanged.addListener((changes, namespace) => {
      if (namespace === 'local') {
        let needsRefilter = false;
        
        for (let [key, { newValue }] of Object.entries(changes)) {
          this.settings[key] = newValue;
          if (key === 'enabled' || key === 'blockedLanguages' || key === 'blockedKeywords') {
            needsRefilter = true;
          }
        }

        if (needsRefilter) {
          callback();
        }
      }
    });
  }
};
