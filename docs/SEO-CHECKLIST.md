# SEO checklist: the steps outside the code

The site itself is ready: every page is prerendered HTML with its own title, description, share image and structured data, plus `sitemap.xml`, `robots.txt` and `llms.txt`. What's left needs your accounts. Do them in this order; the first three matter most.

## 1. Put the new site live

The site is hosted on Vercel, which builds and deploys every push to `master` using `vercel.json` (Vite, output `dist/`).

1. Check that https://swagat-raj.vercel.app/ shows the new design and that https://swagat-raj.vercel.app/sitemap.xml loads as XML.
2. If it still shows the old site: Vercel dashboard → the project → **Deployments**, open the latest one and read the build log. Under **Settings → Build & Deployment**, make sure nothing overrides `vercel.json` (Framework: Vite, Output: `dist`).

## 2. Google Search Console (HTML tag verification)

A `vercel.app` address has no DNS you control, so verify with a file or meta tag instead.

1. Go to https://search.google.com/search-console and choose **Add property → URL prefix**, entering `https://swagat-raj.vercel.app/`.
2. Pick **HTML file**: download the `google….html` file, put it in `public/`, push, and wait for the Vercel deploy. (Or pick **HTML tag** and add the `<meta name="google-site-verification" …>` line to the `<head>` of `index.html`.)
3. Back in Search Console, press **Verify**.
4. Open **Sitemaps** and submit `https://swagat-raj.vercel.app/sitemap.xml`.
5. Open **URL inspection**, paste each of these and press **Request indexing**:
   - https://swagat-raj.vercel.app/
   - https://swagat-raj.vercel.app/work/depthflow-ai/
   - https://swagat-raj.vercel.app/work/song-ai/

## 3. Bing Webmaster Tools (also feeds DuckDuckGo, Yahoo and ChatGPT search)

1. Go to https://www.bing.com/webmasters and sign in.
2. Choose **Import from Google Search Console** (fastest; it copies the verified site and sitemap). Otherwise add the site and verify with the HTML file or meta tag Bing gives you, the same way as step 2.
3. Submit the sitemap if it wasn't imported.

After this, the CI workflow's IndexNow job notifies Bing, Yandex, Seznam and Naver whenever Vercel reports a successful production deploy.

A custom domain later (e.g. buying `swagatraj.me` and adding it in Vercel → Settings → Domains) is the single biggest upgrade for findability: then change `SITE.url` in `src/seo/site.js` and the URLs in `.github/workflows/ci.yml`, `public/robots.txt` and `public/humans.txt`.

## 4. Link your products back to you (strongest single signal)

Search engines and AI assistants connect a person to a product through links. Add to the footer of **depthflow.io** and **song-ai.org**:

```html
Built by <a href="https://swagat-raj.vercel.app/" rel="author">Swagat Raj</a>
```

If you can edit their structured data too, add `"creator": { "@type": "Person", "name": "Swagat Raj", "url": "https://swagat-raj.vercel.app/" }`.

## 5. Point every profile at swagat-raj.vercel.app

Use the same name ("Swagat Raj") and the same photo everywhere.

- **LinkedIn**: Contact info → Website → `https://swagat-raj.vercel.app` (type: Portfolio). Mention DepthFlow AI and Song AI in your headline or Experience, with their links.
- **GitHub**: profile → Website → `https://swagat-raj.vercel.app`. Add a profile README (repo named `Shanu79`) with one line about you and links to the site, DepthFlow AI and Song AI.
- **Google Play Console**: Store settings → Developer website → `https://swagat-raj.vercel.app` (or keep depthflow.io and add swagat-raj.vercel.app to the app description's last line).
- Any other profile you use (X, Instagram, Product Hunt, Dribbble, Behance): website field → `https://swagat-raj.vercel.app`.

## 6. Earn a few more links (optional, ongoing)

- Launch DepthFlow AI and Song AI on **Product Hunt**, with you listed as maker.
- Write one short post per product (dev.to, Medium, Hashnode or LinkedIn articles) on how you built it, linking to the case-study page.
- List the products on AI tool directories (There's An AI For That, Futurepedia, Toolify), with the maker link pointing to swagat-raj.vercel.app.

## 7. Check it worked (after 1–2 weeks)

- Google: search `site:swagat-raj.vercel.app`: all three pages should appear.
- Search `Swagat Raj` and `DepthFlow AI creator`.
- Rich results: https://search.google.com/test/rich-results with each page URL.
- Share previews: paste the URLs into a LinkedIn post draft or https://www.opengraph.xyz/ and check the image and text.
- Search Console → **Pages** and **Enhancements** for any errors.

## When you change content

Edit `src/data/profile.js` / `src/data/projects.js`, then deploy. Titles, descriptions, structured data, the sitemap and `llms.txt` all regenerate from those files on build.
