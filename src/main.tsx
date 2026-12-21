import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(<App />);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/Zemen-calander/sw.js').catch(() => {
      // The app remains usable if offline caching is unavailable.
    });
  });
}
