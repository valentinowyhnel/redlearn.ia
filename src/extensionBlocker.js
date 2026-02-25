// Bloquer complètement les erreurs runtime.lastError
/* global chrome */
(() => {
  // Intercepter chrome.runtime si disponible
  if (typeof chrome !== 'undefined' && chrome.runtime) {
    const originalOnMessage = chrome.runtime.onMessage;
    const originalSendMessage = chrome.runtime.sendMessage;
    
    // Bloquer les erreurs de sendMessage
    if (originalSendMessage) {
      chrome.runtime.sendMessage = function(...args) {
        try {
          return originalSendMessage.apply(this, args);
        } catch (error) {
          // Silencieusement ignorer les erreurs de connexion
          return;
        }
      };
    }
    
    // Bloquer les erreurs de onMessage
    if (originalOnMessage && originalOnMessage.addListener) {
      const originalAddListener = originalOnMessage.addListener;
      originalOnMessage.addListener = function(callback) {
        const wrappedCallback = function(...args) {
          try {
            return callback.apply(this, args);
          } catch (error) {
            // Ignorer silencieusement les erreurs
            return;
          }
        };
        return originalAddListener.call(this, wrappedCallback);
      };
    }
  }
  
  // Surcharger console.error pour bloquer spécifiquement runtime.lastError
  const originalError = console.error;
  console.error = function(...args) {
    const message = args[0] ? String(args[0]) : '';
    
    // Bloquer spécifiquement cette erreur
    if (message.includes('runtime.lastError') || 
        message.includes('Could not establish connection') || 
        message.includes('Receiving end does not exist')) {
      return; // Bloquer complètement
    }
    
    return originalError.apply(console, args);
  };
  
  // Bloquer les warnings similaires
  const originalWarn = console.warn;
  console.warn = function(...args) {
    const message = args[0] ? String(args[0]) : '';
    
    if (message.includes('runtime.lastError') || 
        message.includes('Could not establish connection') || 
        message.includes('Receiving end does not exist')) {
      return; // Bloquer complètement
    }
    
    return originalWarn.apply(console, args);
  };
})();
