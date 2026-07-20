window.HindiBlocker = window.HindiBlocker || {};

(async function initHindiBlocker() {
  const { storage, observer, filterEngine, platforms } = window.HindiBlocker;

  // Initialize storage first to get current settings
  await storage.init();

  // Determine current platform adapter
  const hostname = window.location.hostname;
  let adapter = null;

  if (hostname.includes('youtube.com') && platforms.youtube) {
    adapter = platforms.youtube;
  } else if (hostname.includes('instagram.com') && platforms.instagram) {
    adapter = platforms.instagram;
  }

  if (!adapter) {
    console.log('[HindiBlocker] No supported platform adapter found for this site.');
    return;
  }

  // Initialize the AI Language Model (loads ONNX weights)
  if (window.HindiBlocker.aiLanguageModel) {
    await window.HindiBlocker.aiLanguageModel.init();
  }

  // Start intercepting audio from videos
  if (window.HindiBlocker.audioInterceptor) {
    window.HindiBlocker.audioInterceptor.init();
  }

  filterEngine.init(adapter);

  // Run initial scan
  filterEngine.processAll();

  // Start observing DOM changes
  observer.start(adapter);

  // Listen for setting changes
  storage.listenForChanges(() => {
    filterEngine.reprocessAll();
  });
})();
