// Ensure window.fetch can be safely assigned without TypeError in sandbox environments
try {
  if (typeof window !== 'undefined') {
    const originalFetch = window.fetch ? window.fetch.bind(window) : undefined;
    let _fetch = originalFetch;
    const desc = Object.getOwnPropertyDescriptor(window, 'fetch');
    const protoDesc = typeof Window !== 'undefined' ? Object.getOwnPropertyDescriptor(Window.prototype, 'fetch') : undefined;
    if ((desc && !desc.set) || (protoDesc && !protoDesc.set)) {
      Object.defineProperty(window, 'fetch', {
        get: () => _fetch,
        set: (fn) => { _fetch = fn; },
        configurable: true,
        enumerable: true,
      });
    }

    // Suppress KaTeX internal character metrics and Unicode warnings for Vietnamese text
    if (window.console && window.console.warn) {
      const originalWarn = window.console.warn.bind(window.console);
      window.console.warn = (...args: any[]) => {
        const first = typeof args[0] === 'string' ? args[0] : '';
        if (
          first.includes('No character metrics') ||
          first.includes('LaTeX-incompatible input') ||
          first.includes('unrecognized Unicode character') ||
          first.includes('Unrecognized Unicode character') ||
          first.includes("KaTeX doesn't work in quirks mode")
        ) {
          return; // Benign KaTeX font metric warnings for Vietnamese diacritics
        }
        originalWarn(...args);
      };
    }
  }
} catch {
  // Ignore in environments where redefine is prevented
}

import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

