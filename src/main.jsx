import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import '@fontsource-variable/inter';
import '@fontsource/chakra-petch/latin-500.css';
import '@fontsource/chakra-petch/latin-600.css';
import '@fontsource/chakra-petch/latin-700.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/700.css';
import './styles/base.css';
import './styles/chrome.css';
import App from './App';

import { findRoute, notFoundRoute } from './seo/site';
import { initMusic } from './lib/music';

initMusic();

const root = document.getElementById('root');
const path = window.location.pathname;
const app = (
  <StrictMode>
    <App path={path} />
  </StrictMode>
);

// Built pages arrive prerendered (scripts/prerender.mjs) and are hydrated when the
// HTML is for this route. Otherwise (dev server, or a host that serves index.html
// for unknown URLs) render from scratch.
const expected = (findRoute(path) ?? notFoundRoute).path;
if (root.hasChildNodes() && root.dataset.route === expected) {
  hydrateRoot(root, app);
} else {
  root.textContent = '';
  createRoot(root).render(app);
}
