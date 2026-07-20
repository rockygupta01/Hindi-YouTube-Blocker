window.HindiBlocker = window.HindiBlocker || {};
window.HindiBlocker.platforms = window.HindiBlocker.platforms || {};

window.HindiBlocker.platforms.youtube = {
  id: 'youtube',
  
  containerSelectors: [
    'ytd-rich-item-renderer',     // Home page
    'ytd-video-renderer',         // Search results
    'ytd-compact-video-renderer', // Up next / Suggested
    'ytd-grid-video-renderer',    // Playlists / Channel videos
    'ytd-reel-item-renderer'      // Shorts
  ].join(','),
  
  textSelectors: [
    '#video-title',
    '#video-title-link',
    '#channel-name',
    '#text',
    '.ytd-channel-name'
  ].join(','),

  extractText(element) {
    const textNodes = element.querySelectorAll(this.textSelectors);
    let fullText = '';
    for (const node of textNodes) {
      fullText += (node.textContent || node.innerText || '') + ' ';
    }
    return fullText;
  },

  hideElement(element) {
    element.style.setProperty('display', 'none', 'important');
  },

  unhideElement(element) {
    if (element.style.display === 'none') {
      element.style.display = '';
    }
  },

  registerNavigationListeners(onNavigate) {
    // Handle YouTube SPA Navigation
    document.addEventListener('yt-navigate-finish', () => {
      // Re-scan after navigation completes
      setTimeout(onNavigate, 500); // Slight delay to allow DOM to settle
    });
  }
};
