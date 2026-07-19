window.HindiBlocker = window.HindiBlocker || {};

window.HindiBlocker.filter = {
  processedVideos: new WeakSet(),
  
  // Devanagari block for Hindi
  hindiRegex: /[\u0900-\u097F]/,

  isLanguageBlocked(text) {
    const { settings } = window.HindiBlocker.storage;
    
    if (settings.blockedLanguages.includes('hindi')) {
      if (this.hindiRegex.test(text)) {
        return true;
      }
    }

    if (settings.blockedKeywords && settings.blockedKeywords.length > 0) {
      for (const keyword of settings.blockedKeywords) {
        if (text.toLowerCase().includes(keyword.toLowerCase())) {
          return true;
        }
      }
    }
    
    return false;
  },

  processVideoElement(videoEl) {
    const { settings, incrementBlockedCount } = window.HindiBlocker.storage;
    const { textSelectors } = window.HindiBlocker.utils;

    if (!settings.enabled) {
      // If disabled, ensure it's visible if it was hidden
      if (videoEl.style.display === 'none') {
        videoEl.style.display = '';
      }
      return;
    }

    // Skip if we've already processed it and decided to block it
    if (this.processedVideos.has(videoEl) && videoEl.style.display === 'none') {
       return;
    }

    // Collect all relevant text elements inside the video container
    const textNodes = videoEl.querySelectorAll(textSelectors);
    let shouldBlock = false;

    for (const node of textNodes) {
      const text = node.textContent || node.innerText || '';
      if (this.isLanguageBlocked(text)) {
        shouldBlock = true;
        break;
      }
    }

    if (shouldBlock) {
      videoEl.style.setProperty('display', 'none', 'important');
      
      // Only increment count if it's the first time we block this specific element
      if (!this.processedVideos.has(videoEl)) {
        incrementBlockedCount.call(window.HindiBlocker.storage);
      }
    } else {
       // Ensure it's visible if it doesn't match
       videoEl.style.display = '';
    }

    this.processedVideos.add(videoEl);
  },

  processAllVideos() {
    const { videoSelectors } = window.HindiBlocker.utils;
    const videos = document.querySelectorAll(videoSelectors);
    videos.forEach(video => this.processVideoElement(video));
  },
  
  // Force a re-process of everything (useful when settings change)
  reprocessAll() {
    this.processAllVideos();
  }
};
