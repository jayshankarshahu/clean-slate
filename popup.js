class DomainDataCleaner {
  constructor() {
    this.currentTab = null;
    this.currentDomain = null;
    this.currentOrigin = null;
    this.init();
  }

  async init() {
    await this.getCurrentTab();
    this.setupEventListeners();
    this.updateUI();
  }

  async getCurrentTab() {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      this.currentTab = tab;
      
      if (tab && tab.url) {
        this.currentDomain = this.extractDomain(tab.url);
        this.currentOrigin = this.extractOrigin(tab.url);
      }
    } catch (error) {
      console.error('Error getting current tab:', error);
      this.showStatus('Error: Could not get current tab information', 'error');
    }
  }

  extractDomain(url) {
    try {
      const urlObj = new URL(url);
      return urlObj.hostname;
    } catch (error) {
      console.error('Invalid URL:', url);
      return null;
    }
  }

  extractOrigin(url) {
    try {
      const urlObj = new URL(url);
      return `${urlObj.protocol}//${urlObj.hostname}${urlObj.port ? ':' + urlObj.port : ''}`;
    } catch (error) {
      console.error('Invalid URL:', url);
      return null;
    }
  }

  setupEventListeners() {
    const clearButton = document.getElementById('clearDataBtn');
    clearButton.addEventListener('click', () => this.handleClearData());

    // Add keyboard shortcut support
    document.addEventListener('keydown', (event) => {
      if (event.ctrlKey && event.key === 'Enter') {
        this.handleClearData();
      }
    });
  }

  updateUI() {
    const domainElement = document.getElementById('currentDomain');
    
    if (this.currentDomain) {
      domainElement.textContent = this.currentDomain;
      domainElement.classList.remove('loading');
    } else {
      domainElement.textContent = 'Unable to detect domain';
      domainElement.classList.add('loading');
    }
  }

  async handleClearData() {
    if (!this.currentOrigin) {
      this.showStatus('Error: No valid domain detected', 'error');
      return;
    }

    const clearCookies = document.getElementById('clearCookies').checked;
    const clearStorage = document.getElementById('clearStorage').checked;

    if (!clearCookies && !clearStorage) {
      this.showStatus('Please select at least one data type to clear', 'error');
      return;
    }

    const clearButton = document.getElementById('clearDataBtn');
    clearButton.disabled = true;
    clearButton.textContent = 'Clearing...';

    try {
      await this.clearDomainData(clearCookies, clearStorage);
      this.showStatus(`Successfully cleared data for ${this.currentDomain}`, 'success');
      
      // Optional: Reload the current tab after clearing data
      setTimeout(() => {
        if (this.currentTab && this.currentTab.id) {
          chrome.tabs.reload(this.currentTab.id);
        }
      }, 1000);
      
    } catch (error) {
      console.error('Error clearing data:', error);
      this.showStatus(`Error clearing data: ${error.message}`, 'error');
    } finally {
      clearButton.disabled = false;
      clearButton.innerHTML = '<span class="button-icon">🗑️</span> Delete Selected Data';
    }
  }

  async clearDomainData(clearCookies, clearStorage) {
    const removalOptions = {
      origins: [this.currentOrigin]
    };

    const dataTypes = {};

    if (clearCookies) {
      dataTypes.cookies = true;
    }

    if (clearStorage) {
      dataTypes.localStorage = true;
      dataTypes.indexedDB = true;
      dataTypes.cacheStorage = true;
      dataTypes.cache = true;
      dataTypes.fileSystems = true;
      dataTypes.serviceWorkers = true;
      dataTypes.webSQL = true;
    }

    return new Promise((resolve, reject) => {
      chrome.browsingData.remove(removalOptions, dataTypes, () => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
        } else {
          resolve();
        }
      });
    });
  }

  showStatus(message, type) {
    const statusElement = document.getElementById('statusMessage');
    statusElement.textContent = message;
    statusElement.className = `status-message ${type}`;
    
    // Auto-hide success messages after 3 seconds
    if (type === 'success') {
      setTimeout(() => {
        statusElement.classList.remove('success');
        statusElement.style.opacity = '0';
      }, 3000);
    }
  }
}

// Initialize the extension when the popup loads
document.addEventListener('DOMContentLoaded', () => {
  new DomainDataCleaner();
});
