# CLAUDE.md

Personal portfolio for Swagat Raj, served at `swagat-raj.vercel.app` (Vercel). It showcases two products he built solo: DepthFlow AI (depthflow.io, Android app `com.shin.depthflow`) and Song AI (song-ai.org). Vite + React 19, plain CSS, JavaScript (no TypeScript). Fonts: Chakra Petch (display), Inter (body), JetBrains Mono (data), all self-hosted via @fontsource.

## Commands

```bash
npm ci              # install from the lockfile
npm run dev         # dev server on http://localhost:3000
npm run build       # client build + SSR build + prerender into dist/ (gitignored)
npm run preview     # serve dist/ (the prerendered site) locally
npm run lint        # ESLint (react-hooks rules include React Compiler checks)
npm run assets -- <captureDir>   # regenerate images; see scripts/make-assets.mjs
```

Node 20.19+ or 22 (Vite 8 requirement). There are no tests: verify with `npm run lint`, `npm run build`, and by viewing the page at desktop (1440×900) and phone (390×844) sizes, with and without reduced motion.

## Where things live

- `src/data/profile.js` and `src/data/projects.js` hold **all** copy: bio, roles, dates, skills, links, project facts. Edit text there, not in components. Fields marked `TODO(linkedin)` are waiting for the owner's LinkedIn details.
- Routes: `/` (home), `/work/depthflow-ai/` and `/work/song-ai/` (case studies, `src/pages/ProjectPage.jsx`), anything else → `src/pages/NotFound.jsx`. `App` picks the page from its `path` prop; links between pages are plain `<a href>` (full page loads, no client router).
- `src/sections/` holds the home page sections in order: Hero, Work (products framed as "contracts" + earlier work; exports `Chapter`, reused as the case-study header), AccessMatrix (hex-code puzzle that unlocks direct contact details), About (cyberware skill slots, attribute nodes, service record), Contact, Footer.
- `src/seo/site.js` is the single source for SEO: route list, `<head>` tags, JSON-LD, `sitemap.xml`, `llms.txt`/`llms-full.txt`. Adding a project to `projects.js` (with `slug`, `seoTitle`, `seoDescription`, `ogImage`, `schema`, `caseStudy`) creates its page, sitemap entry and structured data. Its OG image comes from `scripts/make-assets.mjs`.
- Build: `vite build` → `vite build --ssr src/entry-server.jsx` → `scripts/prerender.mjs` writes `dist/<route>/index.html` (head between the `<!--seo:start/end-->` markers in `index.html`, rendered page inside `#root`), `404.html`, sitemap and llms files.
- `public/` holds `robots.txt` (allows all crawlers, AI ones included), the IndexNow key file, icons, `site.webmanifest`, OG images and `humans.txt`.
- `docs/SEO-CHECKLIST.md` lists the off-site steps (Search Console, Bing, backlinks, profiles).
- `src/components/` holds shared pieces: `DepthPortrait` (WebGL depth-parallax hero), `Nav` (daemon-style top bar + mobile dock), `CommandPalette` (Ctrl/⌘+K "daemon console"), `Cursor` (targeting reticle), `HudOverlay` (background grid, scanlines, viewport brackets, clock/scroll readouts), `FxToggle`, `ScanTarget` (hover/focus target lock + spec readout), `Daemon` (themed label + screen-reader text), `DeviceMockup`, `Reveal`, `icons`.
- `src/lib/fx.js` is the Low-FX/sound preference store (`useFx`, `getFx`, saved in localStorage under `sr-fx`); an inline script in `index.html` sets `html[data-fx]` before paint. Sound is on by default (owner's choice); browsers hold it until the first click, tap or key press. `src/lib/sfx.js` plays synthesized WebAudio blips only when sound is on. `src/lib/music.js` plays the background theme (an MP3 in `public/`) on the same toggle: from 1:23, slow fade-in, gain capped at 0.2 (don't raise it much; the owner wants it kept gentle).
- `src/lib/smoothScroll.js` wraps Lenis. Same-page links must use `handleAnchorClick` or `scrollToId` so they work with smooth scrolling.
- `src/styles/base.css` holds design tokens (colors, type scale, spacing) and global styles; each section has its own CSS file in `src/styles/`.
- `src/assets/img/` holds generated WebP images. `src/assets/dp.png` is kept as the source for the portrait and its depth map.

## Conventions

- Design language: a cyberpunk HUD. Palette tokens in `base.css`: `--yellow` (chrome, primary actions), `--cyan` (data, links), `--red` (alerts, glitch), `--green` (terminal/matrix), on `--bg` #050505 with readable `--panel` #0D0F14 surfaces for long text. Use these and the `--step-*` scale rather than new literal values. Each project sets `--a1`/`--a2` accents from `projects.js`.
- Angled corners come from `clip-path: var(--chamfer)` with a `--cut` size. `clip-path` hides borders, so bordered boxes use the `.panel` class (border = background `--bc`, fill = `::before` `--fill`). Never put tooltips or popovers inside a clipped element.
- Glitch text: `<span class="glitch" data-text="SAME TEXT">SAME TEXT</span>`; it fires on hover (or under a `.glitch-host` parent), never in a loop.
- Themed copy is visual only. Navigation and buttons use `Daemon` (or `aria-hidden` code + `.sr-only` plain text); `<title>`, meta, JSON-LD, the H1 and case-study prose stay plain English.
- Original genre styling only: no names, logos, fonts or UI copied from any specific game (e.g. no "Night City", "Kiroshi", "Breach Protocol").
- Contract "threat" levels in `projects.js` are a 1–5 scope gauge; "payout" shows the real `stats`. Attribute ranks in `profile.js` equal the number of real perks. Don't add invented numbers.
- Single-column grids must use `minmax(0, 1fr)`, not `1fr`, or long content widens the page on phones.
- All motion must respect `prefers-reduced-motion` and Low-FX mode: `MotionConfig` uses `"always"` under Low-FX, else `"user"`; CSS animations are disabled in `base.css` for both (`html[data-fx='low']`); `DepthPortrait`, `Cursor`, `Tilt`/`StoreFan` and Lenis check `useFx()`/`getFx()`. New effects must do the same.
- Don't add claims about the owner (metrics, titles, dates) that aren't in the data files or public on the product sites.

## Gotchas

- Pages are prerendered and then hydrated, so the first client render must match the server HTML. Read browser-only values (`window`, `navigator`, `matchMedia`) with `useSyncExternalStore` and a server snapshot (see `Nav.jsx` `useIsMac`, `Cursor.jsx`) or inside effects, never during render. `main.jsx` only hydrates when `#root[data-route]` matches the current route, otherwise it renders fresh.
- Keep exactly one `<h1>` per page: the hero greeting with the name on home (the "ID" badge sits outside it), the project name on case studies. The big hero slogan is a `<p>` on purpose.
- The glitch boot screen (`#boot`) is plain HTML/CSS/JS inline in `index.html`, so it paints before the bundle loads. The head script adds `html.boot` only once per session (`sessionStorage` `sr-booted`), never in Low-FX/reduced motion and never for bots or headless browsers (so tests and crawlers don't see it; boot tests must override the user agent). It first waits on a centered "Press [space] to continue" button (any key, click or tap); that gesture lets the music start, the button reads "Breaching..." and the loading animation runs (a second press skips it). When it ends it fires `sr:booted`; `useBooted()` in `src/lib/boot.js` is false until then; the hero's entrance animations and `DepthPortrait` wait on it (don't remount the hero to replay them: it visibly reloads). Keep its copy free of facts that aren't in the data files.
- `AccessMatrix` generates its grid from a fixed seed so the server HTML matches the first client render; "Reset" picks a random seed in the click handler. Same rule for anything random or time-based (the HUD clock uses `useSyncExternalStore` with a `--:--:--` server snapshot).
- Motion `initial` with `clipPath` also renders into static HTML; the `<noscript>` style resets `clip-path` too.
- Motion's `initial` styles render as `opacity:0` in the static HTML; the `<noscript>` style in `index.html` un-hides them for no-JS visitors. Keep that selector in sync if the reveal approach changes.
- Verify SEO output after a build: each `dist/**/index.html` should have a unique `<title>` (≤60 chars), description (≤160), canonical, OG tags and JSON-LD that passes `JSON.parse`.

- `DepthPortrait` must not call `WEBGL_lose_context` in cleanup: React dev mode mounts effects twice and `getContext()` returns the same, now-dead context.
- Contact form uses EmailJS (`@emailjs/browser`, keys in `Contact.jsx`, public by design). Submitting **sends a real email**; don't submit it while testing. `blockHeadless` is on, so headless browsers can't send.
- Product screenshots were captured from the live sites. depthflow.io's hero headline can disappear after its "Continue to Web" popup is dismissed, so recapture carefully.

## Deployment

- Hosted on **Vercel** at `https://swagat-raj.vercel.app`. Vercel builds every push to `master` itself; `vercel.json` pins the settings (Vite, `npm run build`, output `dist/`, `trailingSlash: true` to match the canonical URLs). GitHub Pages is not used.
- `.github/workflows/ci.yml` lints and builds on pushes and PRs, and pings IndexNow when Vercel reports a successful Production deployment (update its URL list when adding pages).
- The site URL lives in `SITE.url` (`src/seo/site.js`) and is repeated in `ci.yml`, `public/robots.txt`, `public/humans.txt`, the boot screen in `index.html` and the OG images (`scripts/make-assets.mjs`). Change all of them together if a custom domain is added.
