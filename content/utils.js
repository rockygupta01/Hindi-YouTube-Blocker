window.HindiBlocker = window.HindiBlocker || {};

window.HindiBlocker.utils = {
  // Selectors for video containers across different YouTube pages
  videoSelectors: [
    'ytd-rich-item-renderer',     // Home page
    'ytd-video-renderer',         // Search results
    'ytd-compact-video-renderer', // Up next / Suggested
    'ytd-grid-video-renderer',    // Playlists / Channel videos
    'ytd-reel-item-renderer'      // Shorts
  ].join(','),
  
  // Title and channel name elements within those containers
  textSelectors: [
    '#video-title',
    '#video-title-link',
    '#channel-name',
    '#text',
    '.ytd-channel-name'
  ].join(','),

  debounce: (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }
};
