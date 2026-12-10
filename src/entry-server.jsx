// Build-time renderer used by scripts/prerender.mjs.
import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';

export { routes, notFoundRoute, headTags, sitemapXml, llmsTxt, llmsFullTxt } from './seo/site';

export function render(path) {
  return renderToString(
    <StrictMode>
      <App path={path} />
    </StrictMode>,
  );
}
