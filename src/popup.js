/**
 * Selective Freedium Redirector - Popup Script
 * 
 * Manages the popup interface functionality:
 * - Toggle extension on/off
 * - Display current status and statistics
 * - Manage custom domains (add/remove)
 * - Show default protected domains
 */

// DOM Elements
let mainToggle, statusText, domainCountElement, customCountElement;
let domainInput, addDomainBtn, customDomainsList, defaultDomainsList;
let toggleDefaultDomainsBtn, privacyLink, helpLink;

// State
let extensionState = {
  enabled: true,
  customDomains: [],
  defaultDomains: []
};

/**
 * Initialize popup when DOM is loaded
 */
document.addEventListener('DOMContentLoaded', async () => {
  console.log('Popup loaded');
  
  // Get DOM elements
  initializeDOMElements();
  
  // Load current extension state
  await loadExtensionState();
  
  // Set up event listeners
  setupEventListeners();
  
  // Update UI based on current state
  updateUI();
});

/**
 * Initialize DOM element references
 */
function initializeDOMElements() {
  mainToggle = document.getElementById('main-toggle');
  statusText = document.getElementById('status-text');
  domainCountElement = document.getElementById('domain-count');
  customCountElement = document.getElementById('custom-count');
  
  domainInput = document.getElementById('domain-input');
  addDomainBtn = document.getElementById('add-domain-btn');
  customDomainsList = document.getElementById('custom-domains-list');
  defaultDomainsList = document.getElementById('default-domains-list');
  
  toggleDefaultDomainsBtn = document.getElementById('toggle-default-domains');
  privacyLink = document.getElementById('privacy-link');
  helpLink = document.getElementById('help-link');
}

/**
 * Load extension state from storage and background script
 */
async function loadExtensionState() {
  try {
    // Get state from storage
    const result = await getStorageData(['enabled', 'customDomains']);
    
    // Get additional info from background script
    const backgroundData = await sendMessageToBackground('getStatus');
    
    extensionState = {
      enabled: result.enabled !== false,
      customDomains: result.customDomains || [],
      defaultDomains: backgroundData.defaultDomains || []
    };
    
    console.log('Extension state loaded:', extensionState);
  } catch (error) {
    console.error('Error loading extension state:', error);
    // Use defaults if loading fails
    extensionState = {
      enabled: true,
      customDomains: [],
      defaultDomains: []
    };
  }
}

/**
 * Set up event listeners for all interactive elements
 */
function setupEventListeners() {
  // Main toggle
  mainToggle.addEventListener('change', handleMainToggleChange);
  
  // Add domain functionality
  addDomainBtn.addEventListener('click', handleAddDomain);
  domainInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      handleAddDomain();
    }
  });
  
  // Toggle default domains visibility
  toggleDefaultDomainsBtn.addEventListener('click', toggleDefaultDomainsVisibility);
  
  // Footer links
  privacyLink.addEventListener('click', handlePrivacyLinkClick);
  helpLink.addEventListener('click', handleHelpLinkClick);
  
  // Listen for storage changes
  chrome.storage.onChanged.addListener(handleStorageChange);
}

/**
 * Handle main toggle state change
 */
async function handleMainToggleChange() {
  const newState = mainToggle.checked;
  console.log('Toggle changed to:', newState);
  
  try {
    // Update storage
    await setStorageData({ enabled: newState });
    
    // Update local state
    extensionState.enabled = newState;
    
    // Update UI
    updateStatusText();
    
    console.log('Extension', newState ? 'enabled' : 'disabled');
  } catch (error) {
    console.error('Error updating toggle state:', error);
    // Revert toggle if update failed
    mainToggle.checked = !newState;
  }
}

/**
 * Handle adding a new custom domain
 */
async function handleAddDomain() {
  const domain = domainInput.value.trim();
  
  // Clear any previous error states
  clearInputError();
  
  if (!domain) {
    showInputError('Please enter a domain');
    return;
  }
  
  // Validate domain format
  if (!isValidDomain(domain)) {
    showInputError('Please enter a valid domain (e.g., example.com or *.example.com)');
    return;
  }
  
  // Check if domain already exists
  if (extensionState.customDomains.includes(domain)) {
    showInputError('This domain is already in your list');
    return;
  }
  
  try {
    // Add to custom domains
    const updatedCustomDomains = [...extensionState.customDomains, domain];
    
    // Update storage
    await setStorageData({ customDomains: updatedCustomDomains });
    
    // Update local state
    extensionState.customDomains = updatedCustomDomains;
    
    // Clear input and update UI
    domainInput.value = '';
    updateUI();
    
    // Show success message briefly
    showSuccessMessage('Domain added successfully');
    
    console.log('Added custom domain:', domain);
  } catch (error) {
    console.error('Error adding domain:', error);
    showInputError('Failed to add domain. Please try again.');
  }
}

/**
 * Handle removing a custom domain
 */
async function handleRemoveDomain(domain) {
  try {
    // Remove from custom domains
    const updatedCustomDomains = extensionState.customDomains.filter(d => d !== domain);
    
    // Update storage
    await setStorageData({ customDomains: updatedCustomDomains });
    
    // Update local state
    extensionState.customDomains = updatedCustomDomains;
    
    // Update UI
    updateUI();
    
    console.log('Removed custom domain:', domain);
  } catch (error) {
    console.error('Error removing domain:', error);
  }
}

/**
 * Toggle visibility of default domains list
 */
function toggleDefaultDomainsVisibility() {
  const isCollapsed = defaultDomainsList.classList.contains('collapsed');
  
  if (isCollapsed) {
    defaultDomainsList.classList.remove('collapsed');
    toggleDefaultDomainsBtn.classList.add('expanded');
    toggleDefaultDomainsBtn.querySelector('span').textContent = 'Hide Default Domains';
  } else {
    defaultDomainsList.classList.add('collapsed');
    toggleDefaultDomainsBtn.classList.remove('expanded');
    toggleDefaultDomainsBtn.querySelector('span').textContent = 'View Default Domains';
  }
}

/**
 * Update the entire UI based on current state
 */
function updateUI() {
  updateToggleState();
  updateStatusText();
  updateStatistics();
  updateDomainLists();
}

/**
 * Update toggle switch state
 */
function updateToggleState() {
  mainToggle.checked = extensionState.enabled;
}

/**
 * Update status text based on enabled state
 */
function updateStatusText() {
  if (extensionState.enabled) {
    statusText.textContent = 'Redirecting Medium articles to Freedium';
    statusText.classList.remove('disabled');
  } else {
    statusText.textContent = 'Redirection is currently disabled';
    statusText.classList.add('disabled');
  }
}

/**
 * Update statistics display
 */
function updateStatistics() {
  const totalDomains = extensionState.defaultDomains.length + extensionState.customDomains.length;
  domainCountElement.textContent = totalDomains;
  customCountElement.textContent = extensionState.customDomains.length;
}

/**
 * Update domain lists display
 */
function updateDomainLists() {
  updateCustomDomainsList();
  updateDefaultDomainsList();
}

/**
 * Update custom domains list
 */
function updateCustomDomainsList() {
  customDomainsList.innerHTML = '';
  
  if (extensionState.customDomains.length === 0) {
    const emptyMessage = document.createElement('div');
    emptyMessage.className = 'empty-message';
    emptyMessage.style.cssText = 'text-align: center; color: #999; padding: 20px; font-size: 13px;';
    emptyMessage.textContent = 'No custom domains added yet';
    customDomainsList.appendChild(emptyMessage);
    return;
  }
  
  extensionState.customDomains.forEach(domain => {
    const domainItem = createDomainItem(domain, true);
    customDomainsList.appendChild(domainItem);
  });
}

/**
 * Update default domains list
 */
function updateDefaultDomainsList() {
  defaultDomainsList.innerHTML = '';
  
  extensionState.defaultDomains.forEach(domain => {
    const domainItem = createDomainItem(domain, false);
    defaultDomainsList.appendChild(domainItem);
  });
}

/**
 * Create a domain item element
 * @param {string} domain - The domain name
 * @param {boolean} isCustom - Whether this is a custom domain
 * @returns {HTMLElement} - The domain item element
 */
function createDomainItem(domain, isCustom) {
  const item = document.createElement('div');
  item.className = `domain-item ${isCustom ? 'custom' : 'default'}`;
  
  const domainName = document.createElement('span');
  domainName.className = 'domain-name';
  domainName.textContent = domain;
  
  const badge = document.createElement('span');
  badge.className = `domain-badge ${isCustom ? 'custom' : 'default'}`;
  badge.textContent = isCustom ? 'Custom' : 'Default';
  
  item.appendChild(domainName);
  item.appendChild(badge);
  
  // Add remove button for custom domains
  if (isCustom) {
    const removeBtn = document.createElement('button');
    removeBtn.className = 'remove-btn';
    removeBtn.textContent = 'Remove';
    removeBtn.addEventListener('click', () => handleRemoveDomain(domain));
    
    // Replace badge with remove button
    item.removeChild(badge);
    item.appendChild(removeBtn);
  }
  
  return item;
}

/**
 * Handle storage changes from other parts of the extension
 */
function handleStorageChange(changes, namespace) {
  if (namespace === 'sync') {
    if (changes.enabled) {
      extensionState.enabled = changes.enabled.newValue;
      updateToggleState();
      updateStatusText();
    }
    
    if (changes.customDomains) {
      extensionState.customDomains = changes.customDomains.newValue || [];
      updateStatistics();
      updateCustomDomainsList();
    }
  }
}

/**
 * Handle privacy link click
 */
function handlePrivacyLinkClick(e) {
  e.preventDefault();
  // In a real extension, this would open a privacy policy page
  alert('Privacy Policy: This extension only monitors specified Medium domains and does not collect any personal data.');
}

/**
 * Handle help link click
 */
function handleHelpLinkClick(e) {
  e.preventDefault();
  // In a real extension, this would open a help page
  alert('Help: Toggle the switch to enable/disable redirection. Add custom domains to extend coverage to more Medium publications.');
}

// Utility Functions

/**
 * Validate domain format
 * @param {string} domain - Domain to validate
 * @returns {boolean} - Whether domain is valid
 */
function isValidDomain(domain) {
  // Allow wildcards and basic domain validation
  const domainRegex = /^(\*\.)?[a-zA-Z0-9][a-zA-Z0-9-]*[a-zA-Z0-9]*\.([a-zA-Z]{2,})$/;
  return domainRegex.test(domain);
}

/**
 * Show input error message
 * @param {string} message - Error message to display
 */
function showInputError(message) {
  domainInput.classList.add('input-error');
  
  // Remove existing error message
  const existingError = document.querySelector('.error-message');
  if (existingError) {
    existingError.remove();
  }
  
  // Add error message
  const errorElement = document.createElement('p');
  errorElement.className = 'error-message';
  errorElement.textContent = message;
  domainInput.parentNode.insertBefore(errorElement, domainInput.nextSibling);
}

/**
 * Show success message
 * @param {string} message - Success message to display
 */
function showSuccessMessage(message) {
  // Remove existing messages
  clearInputError();
  
  const successElement = document.createElement('p');
  successElement.className = 'success-message';
  successElement.textContent = message;
  domainInput.parentNode.insertBefore(successElement, domainInput.nextSibling);
  
  // Remove success message after 3 seconds
  setTimeout(() => {
    if (successElement.parentNode) {
      successElement.remove();
    }
  }, 3000);
}

/**
 * Clear input error state and messages
 */
function clearInputError() {
  domainInput.classList.remove('input-error');
  
  const errorMessage = document.querySelector('.error-message');
  if (errorMessage) {
    errorMessage.remove();
  }
  
  const successMessage = document.querySelector('.success-message');
  if (successMessage) {
    successMessage.remove();
  }
}

// Browser API Wrappers

/**
 * Get data from extension storage
 * @param {string|string[]} keys - Keys to retrieve
 * @returns {Promise<object>} - Storage data
 */
function getStorageData(keys) {
  return new Promise((resolve, reject) => {
    chrome.storage.sync.get(keys, (result) => {
      if (chrome.runtime.lastError) {
        reject(chrome.runtime.lastError);
      } else {
        resolve(result);
      }
    });
  });
}

/**
 * Set data in extension storage
 * @param {object} data - Data to store
 * @returns {Promise<void>}
 */
function setStorageData(data) {
  return new Promise((resolve, reject) => {
    chrome.storage.sync.set(data, () => {
      if (chrome.runtime.lastError) {
        reject(chrome.runtime.lastError);
      } else {
        resolve();
      }
    });
  });
}

/**
 * Send message to background script
 * @param {string} action - Action to perform
 * @param {object} data - Additional data
 * @returns {Promise<any>} - Response from background script
 */
function sendMessageToBackground(action, data = {}) {
  return new Promise((resolve, reject) => {
    const message = { action, ...data };
    
    chrome.runtime.sendMessage(message, (response) => {
      if (chrome.runtime.lastError) {
        reject(chrome.runtime.lastError);
      } else {
        resolve(response);
      }
    });
  });
}
