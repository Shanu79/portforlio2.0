// Turns the client build into static, crawlable HTML: one file per route with
// its own <head>, the full rendered page, plus 404.html, sitemap.xml and llms*.txt.
// Runs after `vite build` and `vite build --ssr` (see the build script in package.json).
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
const ssrDir = path.join(root, 'dist-ssr');

const server = await import(pathToFileURL(path.join(ssrDir, 'entry-server.js')).href);
const template = await readFile(path.join(dist, 'index.html'), 'utf8');

const SEO_BLOCK = /<!--seo:start-->[\s\S]*?<!--seo:end-->/;
const ROOT = '<div id="root"></div>';
if (!SEO_BLOCK.test(template) || !template.includes(ROOT)) {
  throw new Error('index.html is missing the <!--seo:start/end--> markers or the empty #root');
}

function page(route, renderPath = route.path) {
  // Function replacers, so "$" in page text is never treated as a pattern.
  // data-route tells main.jsx which page this HTML is, so it only hydrates a match.
  return template
    .replace(SEO_BLOCK, () => server.headTags(route))
    .replace(ROOT, () => `<div id="root" data-route="${route.path}">${server.render(renderPath)}</div>`);
}

for (const route of server.routes) {
  const file = path.join(dist, route.path, 'index.html');
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, page(route));
  console.log('prerendered', route.path);
}

await writeFile(path.join(dist, '404.html'), page(server.notFoundRoute, '/404'));
await writeFile(path.join(dist, 'sitemap.xml'), server.sitemapXml());
await writeFile(path.join(dist, 'llms.txt'), server.llmsTxt());
await writeFile(path.join(dist, 'llms-full.txt'), server.llmsFullTxt());
console.log('wrote 404.html, sitemap.xml, llms.txt, llms-full.txt');

await rm(ssrDir, { recursive: true, force: true });
