chrome.runtime.onInstalled.addListener(() => {
  console.log('ColorGrab extension installed');
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getColor') {
    sendResponse({ status: 'ready' });
  }
  return true;
});