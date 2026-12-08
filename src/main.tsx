import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles.css';

// Bei einer Adresse mit Anker übernimmt die Seite die Scrollposition selbst (siehe App): Beim Neuladen
// würde der Browser sonst die alte Position wiederherstellen statt zum Modul zu springen.
if (window.location.hash && 'scrollRestoration' in history) history.scrollRestoration = 'manual';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
