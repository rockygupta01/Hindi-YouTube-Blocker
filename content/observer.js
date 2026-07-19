window.HindiBlocker = window.HindiBlocker || {};

window.HindiBlocker.observer = {
  mutationObserver: null,

  start() {
    const { debounce, videoSelectors } = window.HindiBlocker.utils;
    const { processAllVideos, processVideoElement } = window.HindiBlocker.filter;

    // Debounced scan for large mutations
    const debouncedProcess = debounce(() => {
      processAllVideos.call(window.HindiBlocker.filter);
    }, 100);

    this.mutationObserver = new MutationObserver((mutations) => {
      let hasVideoMutations = false;
      
      for (const mutation of mutations) {
        if (mutation.type === 'childList') {
          for (const node of mutation.addedNodes) {
            if (node.nodeType === Node.ELEMENT_NODE) {
              // If the added node is a video container itself
              if (node.matches && node.matches(videoSelectors)) {
                processVideoElement.call(window.HindiBlocker.filter, node);
              } 
              // Or if it contains video containers
              else if (node.querySelector) {
                const videos = node.querySelectorAll(videoSelectors);
                if (videos.length > 0) {
                  hasVideoMutations = true;
                }
              }
            }
          }
        }
      }
      
      if (hasVideoMutations) {
        debouncedProcess();
      }
    });

    // Start observing the body
    this.mutationObserver.observe(document.body, {
      childList: true,
      subtree: true
    });

    // Handle YouTube SPA Navigation
    document.addEventListener('yt-navigate-finish', () => {
      // Re-scan after navigation completes
      setTimeout(() => {
        processAllVideos.call(window.HindiBlocker.filter);
      }, 500); // Slight delay to allow DOM to settle
    });
  },

  stop() {
    if (this.mutationObserver) {
      this.mutationObserver.disconnect();
    }
  }
};
