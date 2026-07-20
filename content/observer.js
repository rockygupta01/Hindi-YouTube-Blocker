window.HindiBlocker = window.HindiBlocker || {};

window.HindiBlocker.observer = {
  mutationObserver: null,

  start(adapter) {
    const { debounce } = window.HindiBlocker.utils;
    const { processAll, processElement } = window.HindiBlocker.filterEngine;

    // Debounced scan for large mutations
    const debouncedProcess = debounce(() => {
      processAll.call(window.HindiBlocker.filterEngine);
    }, 100);

    this.mutationObserver = new MutationObserver((mutations) => {
      let hasMutations = false;
      
      for (const mutation of mutations) {
        if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
          hasMutations = true;
          break;
        } else if (mutation.type === 'characterData') {
          hasMutations = true;
          break;
        }
      }
      
      if (hasMutations) {
        debouncedProcess();
      }
    });

    this.mutationObserver.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true
    });
    
    // Register platform-specific event listeners (e.g. YouTube navigation)
    if (typeof adapter.registerNavigationListeners === 'function') {
      adapter.registerNavigationListeners(() => {
        debouncedProcess();
      });
    }
  },

  stop() {
    if (this.mutationObserver) {
      this.mutationObserver.disconnect();
    }
  }
};
