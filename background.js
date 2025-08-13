// Background service worker - Phase 3
console.log('Color Scheme Controller background script loaded');

// Track attached tabs
const attachedTabs = new Map();

// Storage functions
async function getSettings() {
  const result = await chrome.storage.sync.get({
    enabled: true,
    domains: {}
  });
  return result;
}

async function saveSettings(settings) {
  await chrome.storage.sync.set(settings);
}

async function saveDomainPreference(domain, scheme) {
  const settings = await getSettings();
  const normalizedDomain = normalizeDomain(domain);
  
  if (scheme === 'system' || scheme === null) {
    delete settings.domains[normalizedDomain];
  } else {
    settings.domains[normalizedDomain] = scheme;
  }
  await saveSettings(settings);
}

// Add domain normalization
function normalizeDomain(domain) {
  // Remove www. prefix for consistency
  return domain.replace(/^www\./, '');
}

// Add comprehensive error handling
async function safeApplyColorScheme(tabId, scheme) {
  try {
    await applyColorScheme(tabId, scheme);
    return true;
  } catch (error) {
    console.error(`Failed to apply scheme to tab ${tabId}:`, error);
    
    // Try to recover by detaching and reattaching
    await detachDebugger(tabId);
    
    // Try once more
    try {
      await applyColorScheme(tabId, scheme);
      return true;
    } catch (retryError) {
      console.error('Retry failed:', retryError);
      return false;
    }
  }
}

// Icon management functions
async function updateExtensionIcon() {
  try {
    const settings = await getSettings();
    const [tab] = await chrome.tabs.query({active: true, currentWindow: true});
    
    let iconState = 'system'; // default
    
    if (!settings.enabled) {
      iconState = 'off';
    } else if (tab && tab.url) {
      try {
        const url = new URL(tab.url);
        const domain = normalizeDomain(url.hostname);
        
        if (settings.domains[domain]) {
          iconState = settings.domains[domain]; // 'dark' or 'light'
        }
        // else stays 'system'
      } catch (error) {
        // Invalid URL, keep default 'system'
      }
    }
    
    await setIcon(iconState);
    console.log(`Icon updated to: ${iconState}`);
  } catch (error) {
    console.error('Failed to update extension icon:', error);
  }
}

async function setIcon(state) {
  const iconPaths = {
    off: {
      "16": "icons/off-16.png",
      "32": "icons/off-32.png", 
      "48": "icons/off-48.png",
      "128": "icons/off-128.png"
    },
    system: {
      "16": "icons/system-16.png",
      "32": "icons/system-32.png",
      "48": "icons/system-48.png", 
      "128": "icons/system-128.png"
    },
    dark: {
      "16": "icons/dark-16.png",
      "32": "icons/dark-32.png",
      "48": "icons/dark-48.png",
      "128": "icons/dark-128.png"
    },
    light: {
      "16": "icons/light-16.png", 
      "32": "icons/light-32.png",
      "48": "icons/light-48.png",
      "128": "icons/light-128.png"
    }
  };
  
  if (iconPaths[state]) {
    await chrome.action.setIcon({ path: iconPaths[state] });
  }
}

// Debugger and CDP functions
// Attach debugger to tab
async function attachDebugger(tabId) {
  try {
    if (!attachedTabs.has(tabId)) {
      await chrome.debugger.attach({tabId: tabId}, "1.3");
      attachedTabs.set(tabId, true);
      console.log(`Debugger attached to tab ${tabId}`);
    }
  } catch (error) {
    console.error('Failed to attach debugger:', error);
    return false;
  }
  return true;
}

// Detach debugger from tab
async function detachDebugger(tabId) {
  try {
    if (attachedTabs.has(tabId)) {
      await chrome.debugger.detach({tabId: tabId});
      attachedTabs.delete(tabId);
      console.log(`Debugger detached from tab ${tabId}`);
    }
  } catch (error) {
    console.error('Failed to detach debugger:', error);
  }
}

// Apply color scheme using CDP
async function applyColorScheme(tabId, scheme) {
  const attached = await attachDebugger(tabId);
  if (!attached) return;
  
  try {
    const params = (scheme && scheme !== 'system') ? {
      media: "",
      features: [{
        name: "prefers-color-scheme",
        value: scheme
      }]
    } : {
      media: "",
      features: []
    };
    
    await chrome.debugger.sendCommand(
      {tabId: tabId},
      "Emulation.setEmulatedMedia",
      params
    );
    
    console.log(`Applied ${scheme || 'system'} mode to tab ${tabId}`);
  } catch (error) {
    console.error('Failed to apply color scheme:', error);
  }
}

// Initialize storage on install
chrome.runtime.onInstalled.addListener(async () => {
  console.log('Extension installed/updated - initializing storage');
  await chrome.storage.sync.set({
    enabled: true,
    domains: {}
  });
  
  // Set initial icon
  await updateExtensionIcon();
});

// Message handling for storage operations and CDP
chrome.runtime.onMessage.addListener(async (request, sender, sendResponse) => {
  console.log('Message received:', request);
  
  if (request.action === 'setScheme') {
    console.log(`Saving preference: ${request.domain} -> ${request.scheme}`);
    
    // Save preference
    await saveDomainPreference(request.domain, request.scheme);
    console.log('Preference saved successfully');
    
    // Apply to current tab immediately
    const [tab] = await chrome.tabs.query({active: true, currentWindow: true});
    if (tab) {
      const success = await safeApplyColorScheme(tab.id, request.scheme);
      if (!success) {
        console.warn('Failed to apply color scheme to current tab');
      }
    }
    
    // Update extension icon to reflect current state
    await updateExtensionIcon();
  } else if (request.action === 'updateIcon') {
    // Handle icon update request from popup
    await updateExtensionIcon();
  } else if (request.action === 'pageLoaded') {
    // Handle page loaded notification from content script
    // This helps with SPA navigation detection
    console.log(`Page loaded notification: ${request.domain} (${request.url})`);
    
    const settings = await getSettings();
    const normalizedDomain = normalizeDomain(request.domain);
    
    if (settings.enabled && settings.domains[normalizedDomain] && sender.tab) {
      console.log(`Applying preference for SPA navigation: ${normalizedDomain} -> ${settings.domains[normalizedDomain]}`);
      const success = await safeApplyColorScheme(sender.tab.id, settings.domains[normalizedDomain]);
      if (!success) {
        console.warn('Failed to apply color scheme for SPA navigation');
      }
    }
  }
  
  return true; // Keep message channel open
});

// Auto-apply preferences on navigation
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  // Only act on complete navigation
  if (changeInfo.status !== 'complete') return;
  
  // Check if extension is enabled
  const settings = await getSettings();
  if (!settings.enabled) {
    // If disabled, detach any existing debugger
    await detachDebugger(tabId);
    return;
  }
  
  // Get domain from URL
  try {
    const url = new URL(tab.url);
    const domain = normalizeDomain(url.hostname);
    
    console.log(`Navigation complete for ${domain} on tab ${tabId}`);
    
    // Check if we have a preference for this domain
    if (settings.domains[domain]) {
      console.log(`Applying saved preference: ${domain} -> ${settings.domains[domain]}`);
      const success = await safeApplyColorScheme(tabId, settings.domains[domain]);
      if (!success) {
        console.warn(`Failed to apply color scheme for ${domain}, using system default`);
        await detachDebugger(tabId);
      }
    } else {
      // No preference = system default, detach debugger
      console.log(`No preference for ${domain}, using system default`);
      await detachDebugger(tabId);
    }
  } catch (error) {
    console.error('Invalid URL:', tab.url, error.message);
  }
  
  // Update icon after navigation
  await updateExtensionIcon();
});

// Also handle tab activation (switching tabs)
chrome.tabs.onActivated.addListener(async (activeInfo) => {
  const tab = await chrome.tabs.get(activeInfo.tabId);
  const settings = await getSettings();
  
  if (!settings.enabled) {
    await detachDebugger(activeInfo.tabId);
    await updateExtensionIcon(); // Update icon when disabled
    return;
  }
  
  try {
    const url = new URL(tab.url);
    const domain = normalizeDomain(url.hostname);
    
    console.log(`Tab activated: ${domain} on tab ${activeInfo.tabId}`);
    
    if (settings.domains[domain]) {
      console.log(`Applying saved preference on tab switch: ${domain} -> ${settings.domains[domain]}`);
      const success = await safeApplyColorScheme(activeInfo.tabId, settings.domains[domain]);
      if (!success) {
        console.warn(`Failed to apply color scheme on tab switch for ${domain}`);
      }
    }
  } catch (error) {
    // Ignore invalid URLs (chrome://, extension pages, etc.)
    console.log('Ignoring invalid URL on tab activation:', tab.url, error.message);
  }
  
  // Update icon to reflect current tab's state
  await updateExtensionIcon();
});

// Clean up on tab close
chrome.tabs.onRemoved.addListener((tabId) => {
  if (attachedTabs.has(tabId)) {
    console.log(`Tab ${tabId} closed, cleaning up debugger attachment`);
    attachedTabs.delete(tabId);
  }
});