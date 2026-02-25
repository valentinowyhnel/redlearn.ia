// Filtrer toutes les erreurs d'extensions Chrome dans la console
/* global chrome */
const originalError = console.error;
console.error = (...args) => {
  const message = args[0] ? String(args[0]) : '';
  
  // Filtrer les erreurs communes d'extensions
  const extensionErrors = [
    'MetaMask',
    'runtime.lastError',
    'Could not establish connection',
    'Receiving end does not exist',
    'Extension context invalidated',
    'chrome-extension://',
    'webext-'
  ];
  
  if (extensionErrors.some(error => message.includes(error))) {
    return; // Ignorer toutes les erreurs d'extensions
  }
  
  originalError.apply(console, args);
};

// Filtrer les warnings spécifiques
const originalWarn = console.warn;
console.warn = (...args) => {
  const message = args[0] ? String(args[0]) : '';
  
  const extensionWarnings = [
    'MetaMask',
    'runtime.lastError',
    'Could not establish connection',
    'Receiving end does not exist',
    'chrome-extension://'
  ];
  
  if (extensionWarnings.some(warning => message.includes(warning))) {
    return; // Ignorer les warnings d'extensions
  }
  
  originalWarn.apply(console, args);
};
