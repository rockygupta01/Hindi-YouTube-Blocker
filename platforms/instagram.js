window.HindiBlocker = window.HindiBlocker || {};
window.HindiBlocker.platforms = window.HindiBlocker.platforms || {};

window.HindiBlocker.platforms.instagram = {
  id: 'instagram',
  
  // Instagram uses <article> for feed posts, and main wrappers for reels
  containerSelectors: [
    'article',
    'main div[style*="position: relative"]' // Fallback for some reel containers
  ].join(','),
  
  extractText(element) {
    // textContent gets all text inside the post (including captions, usernames, and system text like "Suggested for you")
    // This is much more reliable than trying to guess Instagram's random class names or dir attributes.
    return element.textContent || element.innerText || '';
  },

  hideElement(element) {
    // Instead of display: none (which crashes Instagram's virtual scroller math and causes a blank screen),
    // we shrink it down safely while keeping it in the DOM tree.
    element.style.setProperty('height', '1px', 'important');
    element.style.setProperty('margin', '0', 'important');
    element.style.setProperty('padding', '0', 'important');
    element.style.setProperty('overflow', 'hidden', 'important');
    element.style.setProperty('opacity', '0', 'important');
    element.style.setProperty('pointer-events', 'none', 'important');
    element.style.display = '';
  },

  unhideElement(element) {
    element.style.height = '';
    element.style.margin = '';
    element.style.padding = '';
    element.style.overflow = '';
    element.style.opacity = '';
    element.style.pointerEvents = '';
  },

  registerNavigationListeners(onNavigate) {
    // Instagram relies on History API for client side routing
    let lastUrl = location.href; 
    new MutationObserver(() => {
      const url = location.href;
      if (url !== lastUrl) {
        lastUrl = url;
        setTimeout(onNavigate, 500);
      }
    }).observe(document, {subtree: true, childList: true});
  }
};
