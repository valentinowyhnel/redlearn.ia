// Script pour filtrer TOUTES les erreurs d'extensions au niveau global
window.addEventListener('error', function(event) {
  const message = event.message ? String(event.message) : '';
  
  // Filtrer absolument toutes les erreurs d'extensions
  const extensionErrors = [
    'MetaMask',
    'runtime.lastError',
    'Could not establish connection',
    'Receiving end does not exist',
    'Extension context invalidated',
    'chrome-extension://',
    'webext-',
    'Unchecked runtime.lastError',
    '275Unchecked runtime.lastError'
  ];
  
  if (extensionErrors.some(error => message.includes(error))) {
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    return false;
  }
}, true); // Capture phase pour intercepter plus tôt

window.addEventListener('unhandledrejection', function(event) {
  const reason = event.reason;
  const message = reason && reason.message ? String(reason.message) : String(reason);
  
  const extensionErrors = [
    'MetaMask',
    'runtime.lastError',
    'Could not establish connection',
    'Receiving end does not exist',
    'chrome-extension://',
    'webext-',
    'Unchecked runtime.lastError',
    '275Unchecked runtime.lastError'
  ];
  
  if (extensionErrors.some(error => message.includes(error))) {
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    return false;
  }
}, true);

// Bloquer spécifiquement les erreurs de chrome.runtime
if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.onMessage && chrome.runtime.onMessage.addListener) {
  chrome.runtime.onMessage.addListener = function() {
    return false; // Bloquer l'ajout d'écouteurs
  };
}
