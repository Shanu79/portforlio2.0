// One-off asset pipeline: optimises images to WebP, builds the portrait depth map
// and the Open Graph card.
//
//   npm run assets -- [captureDir]
//
// captureDir (optional) holds product captures: cap-*.png and raw/df-*.png.
// Outputs go to src/assets/img/ and public/.
import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const src = path.join(root, 'src/assets');
const out = path.join(src, 'img');
const cap = process.argv[2];
await mkdir(out, { recursive: true });

const webp = (input, name, width, opts = {}) =>
  sharp(input).resize({ width, withoutEnlargement: true }).webp({ quality: 80, ...opts })
    .toFile(path.join(out, `${name}.webp`)).then((i) => console.log(name, `${i.width}x${i.height}`, `${(i.size / 1024).toFixed(0)}kB`));

// --- Portrait + depth map ----------------------------------------------------
const portrait = path.join(src, 'dp.png');
if (existsSync(portrait)) {
  await webp(portrait, 'portrait', 900);

  // Depth: the wall behind the figure is a pale, desaturated grey. Anything far
  // from that colour is foreground (near = white). A vertical ramp pushes the
  // floor towards the viewer, then a heavy blur smooths the layers together.
  const S = 512;
  const { data } = await sharp(portrait).resize(S, S).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const depth = Buffer.alloc(S * S);
  for (let i = 0; i < S * S; i++) {
    const r = data[i * 3], g = data[i * 3 + 1], b = data[i * 3 + 2];
    const y = Math.floor(i / S) / S;
    const lum = (r + g + b) / 3;
    const sat = Math.max(r, g, b) - Math.min(r, g, b);
    const fg = Math.min(1, Math.max(0, ((235 - lum) + sat * 1.6) / 90));
    const floor = y > 0.86 ? 0.35 + (y - 0.86) * 2.5 : 0;
    depth[i] = Math.round(255 * Math.min(1, Math.max(fg * 0.82 + y * 0.18, floor)));
  }
  await sharp(depth, { raw: { width: S, height: S, channels: 1 } })
    .blur(10).webp({ quality: 85 }).toFile(path.join(out, 'portrait-depth.webp'));
  console.log('portrait-depth.webp');
}

// --- Existing site images ----------------------------------------------------
for (const [file, name, w] of [['work1.png', 'jeypore', 1400], ['nit.png', 'nit', 240], ['dps.png', 'dps', 240]]) {
  if (existsSync(path.join(src, file))) await webp(path.join(src, file), name, w);
}

// --- Product captures --------------------------------------------------------
if (cap) {
  const c = (f) => path.join(cap, f);
  if (existsSync(c('cap-songai-desktop.png'))) await webp(c('cap-songai-desktop.png'), 'songai-desktop', 1440);
  if (existsSync(c('cap-songai-mobile.png'))) await webp(c('cap-songai-mobile.png'), 'songai-mobile', 600);
  if (existsSync(c('cap-depthflow-mobile.png'))) await webp(c('cap-depthflow-mobile.png'), 'depthflow-mobile', 600);
  if (existsSync(c('cap-depthflow-desktop.png'))) {
    const crop = await sharp(c('cap-depthflow-desktop.png')).extract({ left: 640, top: 220, width: 740, height: 500 }).toBuffer();
    await webp(crop, 'depthflow-visual', 1480);
  }
  if (existsSync(c('raw/df-icon.png'))) await webp(c('raw/df-icon.png'), 'depthflow-icon', 192, { alphaQuality: 90 });
  for (let i = 1; i <= 5; i++) {
    if (existsSync(c(`raw/df-shot${i}.png`))) await webp(c(`raw/df-shot${i}.png`), `depthflow-store-${i}`, 520);
  }
}

// --- Open Graph card (1200x630) ---------------------------------------------
// HUD style: near-black, scanlines, grid, yellow chamfered plate, cyan/red accents.
const W = 1200, H = 630;
const MONO = 'Consolas, monospace';
const DISPLAY = 'Bahnschrift, Segoe UI, Arial, sans-serif';
const chamfer = (x, y, w, h, c) => `${x},${y} ${x + w - c},${y} ${x + w},${y + c} ${x + w},${y + h} ${x + c},${y + h} ${x},${y + h - c}`;
const hudBase = (accent) => `
  <defs>
    <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M48 0H0V48" fill="none" stroke="#00f0ff" stroke-opacity=".08"/></pattern>
    <pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#000" fill-opacity=".35"/></pattern>
    <radialGradient id="glow" cx="85%" cy="15%" r="70%"><stop offset="0" stop-color="${accent}" stop-opacity=".22"/><stop offset="1" stop-color="#050505" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="100%" height="100%" fill="#050505"/><rect width="100%" height="100%" fill="url(#grid)"/><rect width="100%" height="100%" fill="url(#glow)"/>
  <rect x="0" y="0" width="${W}" height="6" fill="#fcee0a"/>
  <path d="M24 40V24H40M${W - 40} 24H${W - 24}V40M24 ${H - 40}V${H - 24}H40M${W - 40} ${H - 24}H${W - 24}V${H - 40}" fill="none" stroke="#00f0ff" stroke-width="2"/>`;
const bg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${hudBase('#00f0ff')}
  <polygon points="${chamfer(72, 84, 440, 44, 12)}" fill="#fcee0a"/>
  <text x="90" y="114" font-family="${MONO}" font-weight="700" font-size="22" letter-spacing="3" fill="#000">ID // SWAGAT-RAJ.VERCEL.APP</text>
  <text x="68" y="290" font-family="${DISPLAY}" font-weight="700" font-size="112" fill="#e8e6e3">SWAGAT RAJ</text>
  <text x="72" y="356" font-family="${DISPLAY}" font-weight="700" font-size="40" fill="#fcee0a">I BUILD AI PRODUCTS, END TO END.</text>
  <text x="72" y="520" font-family="${MONO}" font-size="24" letter-spacing="2" fill="#00f0ff">CONTRACTS: DEPTHFLOW AI · SONG AI</text>
  <text x="72" y="556" font-family="${MONO}" font-size="20" letter-spacing="2" fill="#ff003c">● STATUS: LIVE</text>
  <rect width="100%" height="100%" fill="url(#scan)"/>
</svg>`);
const layers = [];
if (existsSync(portrait)) {
  const S = 380;
  const c = 34;
  const mask = Buffer.from(`<svg width="${S}" height="${S}"><polygon points="${chamfer(0, 0, S, S, c)}" fill="#fff"/></svg>`);
  const face = await sharp(portrait).resize(S, S).composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
  const frame = Buffer.from(`<svg width="${S + 8}" height="${S + 8}"><polygon points="${chamfer(0, 0, S + 8, S + 8, c + 3)}" fill="#fcee0a"/></svg>`);
  layers.push({ input: frame, left: 756, top: 121 }, { input: face, left: 760, top: 125 });
}
await sharp(bg).composite(layers).png({ compressionLevel: 9 }).toFile(path.join(root, 'public/og.png'));
console.log('public/og.png');

// --- Per-project Open Graph cards ------------------------------------------
const xml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
async function projectCard({ file, name, line1, line2, colors, shot }) {
  const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${hudBase(colors[0])}
  <polygon points="${chamfer(72, 84, 520, 44, 12)}" fill="#fcee0a"/>
  <text x="90" y="114" font-family="${MONO}" font-weight="700" font-size="22" letter-spacing="3" fill="#000">DOSSIER // SWAGAT-RAJ.VERCEL.APP</text>
  <text x="68" y="250" font-family="${DISPLAY}" font-weight="700" font-size="92" fill="#e8e6e3">${xml(name.toUpperCase())}</text>
  <text x="72" y="320" font-family="${DISPLAY}" font-weight="600" font-size="36" fill="${colors[1]}">${xml(line1)}</text>
  <text x="72" y="366" font-family="${DISPLAY}" font-weight="600" font-size="36" fill="${colors[1]}">${xml(line2)}</text>
  <text x="72" y="520" font-family="${MONO}" font-size="24" letter-spacing="2" fill="#00f0ff">OPERATOR: SWAGAT RAJ (SOLO)</text>
  <text x="72" y="556" font-family="${MONO}" font-size="20" letter-spacing="2" fill="#ff003c">● STATUS: COMPLETED · LIVE</text>
  <rect width="100%" height="100%" fill="url(#scan)"/>
</svg>`);
  const parts = [];
  if (existsSync(shot)) {
    const pw = 250, ph = 520, c = 30;
    const mask = Buffer.from(`<svg width="${pw}" height="${ph}"><polygon points="${chamfer(0, 0, pw, ph, c)}" fill="#fff"/></svg>`);
    const phone = await sharp(shot).resize(pw, ph, { fit: 'cover', position: 'top' }).composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
    const frame = Buffer.from(`<svg width="${pw + 8}" height="${ph + 8}"><polygon points="${chamfer(0, 0, pw + 8, ph + 8, c + 3)}" fill="${colors[0]}"/></svg>`);
    parts.push({ input: frame, left: 876, top: 66 }, { input: phone, left: 880, top: 70 });
  }
  await sharp(svg).composite(parts).png({ compressionLevel: 9 }).toFile(path.join(root, 'public', file));
  console.log(`public/${file}`);
}

await projectCard({
  file: 'og-depthflow-ai.png',
  name: 'DepthFlow AI',
  line1: 'Turn any photo into a',
  line2: 'cinematic 3D depth video.',
  colors: ['#00f0ff', '#fcee0a'],
  shot: path.join(out, 'depthflow-store-1.webp'),
});
await projectCard({
  file: 'og-song-ai.png',
  name: 'Song AI',
  line1: 'Professional music in seconds.',
  line2: 'Just type and listen.',
  colors: ['#ff003c', '#00f0ff'],
  shot: path.join(out, 'songai-mobile.webp'),
});

// --- Icons: Google needs a raster favicon (multiple of 48 px) ---------------
const iconSvg = await sharp(path.join(root, 'public/favicon.svg'), { density: 600 });
for (const [file, size] of [['apple-touch-icon.png', 180], ['icon-192.png', 192], ['icon-512.png', 512]]) {
  await iconSvg.clone().resize(size, size).png().toFile(path.join(root, 'public', file));
}
// favicon.ico holding one 48x48 PNG (PNG-in-ICO is supported by every current browser).
const png48 = await iconSvg.clone().resize(48, 48).png().toBuffer();
const ico = Buffer.alloc(22);
ico.writeUInt16LE(0, 0); // reserved
ico.writeUInt16LE(1, 2); // type: icon
ico.writeUInt16LE(1, 4); // one image
ico.writeUInt8(48, 6); // width
ico.writeUInt8(48, 7); // height
ico.writeUInt16LE(1, 10); // colour planes
ico.writeUInt16LE(32, 12); // bits per pixel
ico.writeUInt32LE(png48.length, 14);
ico.writeUInt32LE(22, 18); // image data offset
await writeFile(path.join(root, 'public/favicon.ico'), Buffer.concat([ico, png48]));
console.log('public icons: favicon.ico, apple-touch-icon.png, icon-192.png, icon-512.png');
