// Content script - Phase 4
console.log('Color Scheme Controller content script loaded on:', window.location.hostname);

// Simple content script to ensure extension knows about page
// This helps with single-page applications
(function() {
  // Notify background script that page has loaded
  if (chrome.runtime) {
    chrome.runtime.sendMessage({
      action: 'pageLoaded',
      domain: window.location.hostname,
      url: window.location.href
    }).catch(() => {
      // Extension context invalidated, ignore
      console.log('Extension context invalidated, message not sent');
    });
  }
})();