import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import './setupTests.js'; // Filtrer les erreurs MetaMask
import './extensionBlocker.js'; // Bloquer les erreurs runtime.lastError
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
