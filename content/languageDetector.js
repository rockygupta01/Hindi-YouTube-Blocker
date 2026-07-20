window.HindiBlocker = window.HindiBlocker || {};

window.HindiBlocker.languageDetector = {
  // Devanagari block for Hindi
  hindiRegex: /[\u0900-\u097F]/,

  // Bollywood related keywords
  bollywoodKeywords: [
    'bollywood',
    't-series',
    'tseries',
    'hindi song',
    'hindi movie',
    'arijit singh',
    'neha kakkar',
    'badshah'
  ],

  isLanguageBlocked(text) {
    const { settings } = window.HindiBlocker.storage;
    const lowerText = text.toLowerCase();
    
    // Check for Hindi script
    if (settings.blockedLanguages.includes('hindi')) {
      if (this.hindiRegex.test(text)) {
        return true;
      }
    }

    // Check for Bollywood keywords
    for (const keyword of this.bollywoodKeywords) {
      if (lowerText.includes(keyword)) {
        return true;
      }
    }

    // Check for annoying features (like Instagram's Suggested for you)
    if (lowerText.includes('suggested for you')) {
      return true;
    }

    // Check for user-defined blocked keywords
    if (settings.blockedKeywords && settings.blockedKeywords.length > 0) {
      for (const keyword of settings.blockedKeywords) {
        if (lowerText.includes(keyword.toLowerCase())) {
          return true;
        }
      }
    }
    
    return false;
  }
};
