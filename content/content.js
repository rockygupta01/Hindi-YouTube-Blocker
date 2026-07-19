window.HindiBlocker = window.HindiBlocker || {};

(async function initHindiBlocker() {
  const { storage, observer, filter } = window.HindiBlocker;

  // Initialize storage first to get current settings
  await storage.init();

  // Run initial scan
  filter.processAllVideos();

  // Start observing DOM changes for dynamically loaded content
  observer.start();

  // Listen for setting changes from popup or options page
  storage.listenForChanges(() => {
    // When settings change (e.g. toggled off), we need to re-process to unhide/hide
    filter.reprocessAll();
  });
})();
