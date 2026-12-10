# SEO checklist: the steps outside the code

The site itself is ready: every page is prerendered HTML with its own title, description, share image and structured data, plus `sitemap.xml`, `robots.txt` and `llms.txt`. What's left needs your accounts. Do them in this order; the first three matter most.

## 1. Put the new site live

1. Push the `redesign` branch and merge it into `master`.
2. GitHub repo → **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Check that https://swagatraj.me/ shows the new design and that https://swagatraj.me/sitemap.xml loads.

Do step 2 before or together with the merge, otherwise the live site breaks.

## 2. Google Search Console (DNS verification)

1. Go to https://search.google.com/search-console and choose **Add property → Domain**, entering `swagatraj.me`.
2. Google shows a TXT record like `google-site-verification=…`. Copy it.
3. At your domain registrar (where you bought swagatraj.me), open DNS settings and add a **TXT** record: host/name `@`, value = the copied text.
4. Back in Search Console, press **Verify**. DNS can take from minutes to a few hours.
5. Open **Sitemaps** and submit `https://swagatraj.me/sitemap.xml`.
6. Open **URL inspection**, paste each of these and press **Request indexing**:
   - https://swagatraj.me/
   - https://swagatraj.me/work/depthflow-ai/
   - https://swagatraj.me/work/song-ai/

## 3. Bing Webmaster Tools (also feeds DuckDuckGo, Yahoo and ChatGPT search)

1. Go to https://www.bing.com/webmasters and sign in.
2. Choose **Import from Google Search Console** (fastest; it copies the verified site and sitemap). Otherwise add the site and verify with the TXT record Bing gives you, the same way as step 2.
3. Submit the sitemap if it wasn't imported.

After this, the deploy workflow's IndexNow step notifies Bing, Yandex, Seznam and Naver on every deploy automatically.

## 4. Link your products back to you (strongest single signal)

Search engines and AI assistants connect a person to a product through links. Add to the footer of **depthflow.io** and **song-ai.org**:

```html
Built by <a href="https://swagatraj.me/" rel="author">Swagat Raj</a>
```

If you can edit their structured data too, add `"creator": { "@type": "Person", "name": "Swagat Raj", "url": "https://swagatraj.me/" }`.

## 5. Point every profile at swagatraj.me

Use the same name ("Swagat Raj") and the same photo everywhere.

- **LinkedIn**: Contact info → Website → `https://swagatraj.me` (type: Portfolio). Mention DepthFlow AI and Song AI in your headline or Experience, with their links.
- **GitHub**: profile → Website → `https://swagatraj.me`. Add a profile README (repo named `Shanu79`) with one line about you and links to the site, DepthFlow AI and Song AI.
- **Google Play Console**: Store settings → Developer website → `https://swagatraj.me` (or keep depthflow.io and add swagatraj.me to the app description's last line).
- Any other profile you use (X, Instagram, Product Hunt, Dribbble, Behance): website field → `https://swagatraj.me`.

## 6. Earn a few more links (optional, ongoing)

- Launch DepthFlow AI and Song AI on **Product Hunt**, with you listed as maker.
- Write one short post per product (dev.to, Medium, Hashnode or LinkedIn articles) on how you built it, linking to the case-study page.
- List the products on AI tool directories (There's An AI For That, Futurepedia, Toolify), with the maker link pointing to swagatraj.me.

## 7. Check it worked (after 1–2 weeks)

- Google: search `site:swagatraj.me`: all three pages should appear.
- Search `Swagat Raj` and `DepthFlow AI creator`.
- Rich results: https://search.google.com/test/rich-results with each page URL.
- Share previews: paste the URLs into a LinkedIn post draft or https://www.opengraph.xyz/ and check the image and text.
- Search Console → **Pages** and **Enhancements** for any errors.

## When you change content

Edit `src/data/profile.js` / `src/data/projects.js`, then deploy. Titles, descriptions, structured data, the sitemap and `llms.txt` all regenerate from those files on build.
