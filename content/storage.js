window.HindiBlocker = window.HindiBlocker || {};

window.HindiBlocker.storage = {
  settings: {
    enabled: true,
    sites: {
      youtube: true,
      instagram: true
    },
    blockedLanguages: ['hindi'],
    blockedKeywords: [],
    whitelistedChannels: [],
    whitelistedInstagramUsers: [],
    statistics: {
      youtube: 0,
      instagram: 0
    }
  },

  async init() {
    try {
      const items = await chrome.storage.local.get(this.settings);
      // Deep merge to ensure nested objects aren't overwritten completely if missing
      this.settings = { ...this.settings, ...items };
      if (items.sites) this.settings.sites = { ...this.settings.sites, ...items.sites };
      if (items.statistics) this.settings.statistics = { ...this.settings.statistics, ...items.statistics };
    } catch (error) {
      console.error('[HindiBlocker] Error loading settings:', error);
    }
  },

  incrementBlockedCount(platform) {
    if (!this.settings.statistics[platform]) {
      this.settings.statistics[platform] = 0;
    }
    this.settings.statistics[platform]++;
    chrome.storage.local.set({ statistics: this.settings.statistics });
  },

  listenForChanges(callback) {
    chrome.storage.onChanged.addListener((changes, namespace) => {
      if (namespace === 'local') {
        let needsRefilter = false;
        
        for (let [key, { newValue }] of Object.entries(changes)) {
          this.settings[key] = newValue;
          if (key === 'enabled' || key === 'blockedLanguages' || key === 'blockedKeywords' || key === 'sites') {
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
