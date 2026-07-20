window.HindiBlocker = window.HindiBlocker || {};

window.HindiBlocker.filterEngine = {
  processedElements: new WeakSet(),
  platformAdapter: null,
  
  init(adapter) {
    this.platformAdapter = adapter;
  },

  processElement(element) {
    if (!this.platformAdapter) return;
    
    const { settings, incrementBlockedCount } = window.HindiBlocker.storage;
    const { isLanguageBlocked } = window.HindiBlocker.languageDetector;
    const platformId = this.platformAdapter.id;

    // Check if globally enabled AND site is enabled
    const isEnabled = settings.enabled && settings.sites[platformId];

    if (!isEnabled) {
      if (element.style.display === 'none') {
        element.style.display = '';
      }
      return;
    }

    const text = this.platformAdapter.extractText(element);
    
    // Check if this element was already processed for this EXACT text.
    // This fixes "Virtual DOM Recycling" where Instagram re-uses a hidden element 
    // for a new English post, which was causing the screen to go blank!
    if (element.dataset.hbLastText === text) {
      return;
    }

    const { isLanguageBlocked } = window.HindiBlocker.languageDetector;

    if (isLanguageBlocked(text)) {
      this.blockElement(element);
      element.dataset.hbLastText = text;
    } else {
       // Restore visibility if it was recycled from a hidden post
       if (element.dataset.hbBlocked === 'true') {
         if (typeof this.platformAdapter.unhideElement === 'function') {
           this.platformAdapter.unhideElement(element);
         } else {
           element.style.display = '';
         }
         element.dataset.hbBlocked = 'false';
       }
       element.dataset.hbLastText = text;
    }
    
    this.processedElements.add(element);
  },

  blockElement(element) {
    if (!this.platformAdapter) return;
    const platformId = this.platformAdapter.id;
    const { incrementBlockedCount } = window.HindiBlocker.storage;

    if (element.dataset.hbBlocked !== 'true') {
      this.platformAdapter.hideElement(element);
      element.dataset.hbBlocked = 'true';
      
      incrementBlockedCount.call(window.HindiBlocker.storage, platformId);
      
      // Tell the background script to update the badge count
      try {
        chrome.runtime.sendMessage({ type: 'INCREMENT_BLOCKED_COUNT' });
      } catch (e) {
        // Ignore context invalidated errors on extension reload
      }
    }
  },

  async processAll() {
    if (!this.platformAdapter) return;
    
    const elements = Array.from(document.querySelectorAll(this.platformAdapter.containerSelectors));
    const BATCH_SIZE = 20;

    for (let i = 0; i < elements.length; i += BATCH_SIZE) {
      await new Promise(resolve => requestAnimationFrame(() => {
        const batch = elements.slice(i, i + BATCH_SIZE);
        batch.forEach(el => this.processElement(el));
        resolve();
      }));
      // Yield to main thread to allow browser to handle scrolling/input
      if (globalThis.scheduler && scheduler.yield) {
        await scheduler.yield();
      }
    }
  },
  
  reprocessAll() {
    this.processAll();
  }
};
