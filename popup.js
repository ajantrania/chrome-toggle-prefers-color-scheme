// Popup functionality - Phase 5
console.log('Color Scheme Controller popup loaded');

// Show loading state
function setLoading(loading) {
  document.querySelectorAll('input').forEach(input => {
    input.disabled = loading;
  });
  
  if (loading) {
    document.body.classList.add('loading');
  } else {
    document.body.classList.remove('loading');
  }
}

// Show visual feedback for user actions
function showFeedback(element, success = true) {
  const label = element.closest('label') || element.parentElement;
  const feedbackClass = success ? 'feedback-success' : 'feedback-error';
  
  label.classList.add(feedbackClass);
  setTimeout(() => {
    label.classList.remove(feedbackClass);
  }, 500);
}

// Normalize domain (remove www. prefix)
function normalizeDomain(domain) {
  return domain.replace(/^www\./, '');
}

// Load and display current settings
async function loadSettings() {
  const [tab] = await chrome.tabs.query({active: true, currentWindow: true});
  const url = new URL(tab.url);
  const domain = normalizeDomain(url.hostname);
  
  const settings = await chrome.storage.sync.get({
    enabled: true,
    domains: {}
  });
  
  console.log('Loaded settings:', settings);
  console.log('Current domain:', domain);
  
  // Update UI with current settings
  document.getElementById('enabled').checked = settings.enabled;
  document.getElementById('current-domain').textContent = domain;
  
  const scheme = settings.domains[domain] || 'system';
  console.log('Domain preference:', scheme);
  document.querySelector(`input[value="${scheme}"]`).checked = true;
}

// Initialize popup when DOM is loaded
document.addEventListener('DOMContentLoaded', async () => {
    console.log('DOM loaded, initializing popup');
    
    try {
        setLoading(true);
        await loadSettings();
        setupEventListeners();
        setLoading(false);
        
    } catch (error) {
        console.error('Error initializing popup:', error);
        document.getElementById('current-domain').textContent = 'Error loading domain';
        setLoading(false);
    }
});

function setupEventListeners() {
    // Save settings when user makes changes
    document.getElementById('enabled').addEventListener('change', async (e) => {
        console.log('Extension enabled changed to:', e.target.checked);
        
        try {
            await chrome.storage.sync.set({ enabled: e.target.checked });
            console.log('Extension enabled setting saved');
            
            // Notify background script to update icon
            chrome.runtime.sendMessage({
                action: 'updateIcon'
            });
            
            showFeedback(e.target, true);
        } catch (error) {
            console.error('Error saving enabled setting:', error);
            showFeedback(e.target, false);
        }
    });
    
    // Radio button listeners with enhanced feedback
    document.querySelectorAll('input[name="scheme"]').forEach(radio => {
        radio.addEventListener('change', async (e) => {
            console.log('Scheme changed to:', e.target.value);
            
            try {
                setLoading(true);
                
                const [tab] = await chrome.tabs.query({active: true, currentWindow: true});
                const domain = normalizeDomain(new URL(tab.url).hostname);
                
                console.log(`Sending message: setScheme for ${domain} -> ${e.target.value}`);
                
                await chrome.runtime.sendMessage({
                    action: 'setScheme',
                    domain: domain,
                    scheme: e.target.value
                });
                
                // Show success feedback
                showFeedback(e.target, true);
                console.log('Scheme change completed successfully');
                
            } catch (error) {
                console.error('Error changing scheme:', error);
                showFeedback(e.target, false);
            } finally {
                setLoading(false);
            }
        });
    });
}