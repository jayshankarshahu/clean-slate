// Background script for handling permissions and extension lifecycle
chrome.runtime.onInstalled.addListener(() => {
  console.log('Domain Data Cleaner extension installed');
});

// Handle extension icon clicks
chrome.action.onClicked.addListener((tab) => {
  chrome.action.openPopup();
});

// Helper function to extract domain from URL
function extractDomain(url) {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname;
  } catch (error) {
    console.error('Invalid URL:', url);
    return null;
  }
}

// Helper function to construct origin URL
function constructOrigin(url) {
  try {
    const urlObj = new URL(url);
    return `${urlObj.protocol}//${urlObj.hostname}${urlObj.port ? ':' + urlObj.port : ''}`;
  } catch (error) {
    console.error('Invalid URL:', url);
    return null;
  }
}
