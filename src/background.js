/**
 * Selective Freedium Redirector - Background Script (Chrome MV3)
 * 
 * This service worker manages the extension's core functionality:
 * - Initializes default settings on installation
 * - Manages declarative net request rules based on user preferences
 * - Handles toggle state changes from the popup
 */

// Default Medium domains that will be redirected to Freedium
const DEFAULT_DOMAINS = [
  'medium.com',
  '*.medium.com',
  'towardsdatascience.com',
  'hackernoon.com',
  'levelup.gitconnected.com',
  'betterprogramming.pub',
  'javascript.plainenglish.io',
  'python.plainenglish.io',
  'aws.plainenglish.io',
  'blog.devgenius.io',
  'codeburst.io',
  'uxplanet.org',
  'proandroiddev.com',
  'itnext.io'
];

/**
 * Initialize extension settings on installation
 */
chrome.runtime.onInstalled.addListener(async () => {
  console.log('Selective Freedium Redirector installed');
  
  // Set default settings if they don't exist
  const result = await chrome.storage.sync.get(['enabled', 'customDomains']);
  
  if (result.enabled === undefined) {
    await chrome.storage.sync.set({ enabled: true });
  }
  
  if (!result.customDomains) {
    await chrome.storage.sync.set({ customDomains: [] });
  }
  
  // Update rules based on current enabled state
  await updateRedirectRules(result.enabled !== false);
});

/**
 * Listen for storage changes to update redirect rules
 */
chrome.storage.onChanged.addListener(async (changes, namespace) => {
  if (namespace === 'sync' && changes.enabled) {
    console.log('Redirect state changed:', changes.enabled.newValue);
    await updateRedirectRules(changes.enabled.newValue);
  }
  
  if (namespace === 'sync' && changes.customDomains) {
    console.log('Custom domains updated:', changes.customDomains.newValue);
    // Regenerate rules when custom domains change
    const { enabled } = await chrome.storage.sync.get('enabled');
    await updateRedirectRules(enabled !== false);
  }
});

/**
 * Update declarative net request rules based on enabled state
 * @param {boolean} enabled - Whether redirects should be active
 */
async function updateRedirectRules(enabled) {
  try {
    if (enabled) {
      // Enable all redirect rules
      await chrome.declarativeNetRequest.updateEnabledRulesets({
        enableRulesetIds: ['medium_redirect_rules']
      });
      console.log('Redirect rules enabled');
    } else {
      // Disable all redirect rules
      await chrome.declarativeNetRequest.updateEnabledRulesets({
        disableRulesetIds: ['medium_redirect_rules']
      });
      console.log('Redirect rules disabled');
    }
  } catch (error) {
    console.error('Error updating redirect rules:', error);
  }
}

/**
 * Generate dynamic rules for custom domains
 * This function creates redirect rules for user-added custom domains
 */
async function generateCustomDomainRules() {
  const { customDomains } = await chrome.storage.sync.get('customDomains');
  
  if (!customDomains || customDomains.length === 0) {
    return [];
  }
  
  // Generate rules starting from ID 1000 to avoid conflicts with static rules
  return customDomains.map((domain, index) => ({
    id: 1000 + index,
    priority: 1,
    action: {
      type: 'redirect',
      redirect: {
        regexSubstitution: `https://freedium.cfd/https://${domain.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\1`
      }
    },
    condition: {
      regexFilter: `^https?://${domain.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\\\*/g, '[^.]+')}(/.*)?$`,
      resourceTypes: ['main_frame']
    }
  }));
}

/**
 * Handle messages from popup or other parts of the extension
 */
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getStatus') {
    // Return current extension status
    chrome.storage.sync.get(['enabled', 'customDomains']).then(result => {
      sendResponse({
        enabled: result.enabled !== false,
        customDomains: result.customDomains || [],
        defaultDomains: DEFAULT_DOMAINS
      });
    });
    return true; // Will respond asynchronously
  }
});

// Export for testing purposes
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    DEFAULT_DOMAINS,
    updateRedirectRules,
    generateCustomDomainRules
  };
}
