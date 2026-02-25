// Script pour bloquer complètement chrome.runtime errors
(function() {
  'use strict';
  
  // Bloquer chrome.runtime.onMessage seulement s'il existe
  if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.onMessage && chrome.runtime.onMessage.addListener) {
    const originalAddListener = chrome.runtime.onMessage.addListener;
    chrome.runtime.onMessage.addListener = function() {
      return false; // Bloquer tous les écouteurs
    };
  }
  
  // Bloquer chrome.runtime.sendMessage seulement s'il existe
  if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.sendMessage) {
    chrome.runtime.sendMessage = function() {
      return; // Ne rien faire
    };
  }
  
  // Surveiller et bloquer les erreurs spécifiques
  const originalConsoleError = console.error;
  console.error = function(...args) {
    const message = args.join(' ');
    
    if (message.includes('runtime.lastError') || 
        message.includes('Could not establish connection') || 
        message.includes('Receiving end does not exist')) {
      return; // Bloquer complètement
    }
    
    return originalConsoleError.apply(console, args);
  };
})();
