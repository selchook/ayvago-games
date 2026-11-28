// Renders the touch-button icons (src/core/touch-icons.ts, the one drawing both engines use) into
// the Unity package: unity/com.ayvago.sdk/Runtime/Resources/AyvagoTouchIcons/<name>.png, white on
// transparent at 128 px, which AyvagoTouchButton puts on its coloured disc. Run it after changing
// an icon, then `node scripts/check-unity.mjs --fix-meta` for a new file's .meta.
//   node tools/build-touch-icons.mjs [--preview <file.png>]   also writes a sheet of every icon on
//                                                              its button, at rest and held
import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
let playwright;
try { playwright = require('playwright'); } catch { playwright = require('/opt/node-tools/node_modules/playwright'); }

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(root, 'unity', 'com.ayvago.sdk', 'Runtime', 'Resources', 'AyvagoTouchIcons');
const SIZE = 128;
const args = process.argv.slice(2);
const previewAt = args.indexOf('--preview');
const preview = previewAt >= 0 ? args[previewAt + 1] : null;

const bundle = await build({
  entryPoints: [join(root, 'src', 'core', 'touch-icons.ts')],
  bundle: true, write: false, format: 'iife', globalName: 'TouchIcons', platform: 'browser',
});
const code = bundle.outputFiles[0].text;

const browser = await playwright.chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });
await page.setContent('<html><body style="margin:0"></body></html>');
await page.addScriptTag({ content: code });

const icons = await page.evaluate((size) => {
  const T = window.TouchIcons;
  return T.TOUCH_ICONS.map((name) => {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    T.paintTouchIcon(c.getContext('2d'), name, size);
    return { name, png: c.toDataURL('image/png').split(',')[1] };
  });
}, SIZE);
mkdirSync(OUT, { recursive: true });
for (const { name, png } of icons) writeFileSync(join(OUT, `${name}.png`), Buffer.from(png, 'base64'));
console.log(`touch icons: ${icons.map((i) => i.name).join(', ')} -> ${OUT}`);

if (preview) {
  // every icon on its button the way the games draw it: a disc in its colour with a white ring,
  // the icon at 62% of the disc, 70% opaque at rest (left) and solid while held (right), over a
  // busy game-like background
  const sheet = await page.evaluate(() => {
    const T = window.TouchIcons;
    const R = 64, cell = 300, cols = 4, rows = Math.ceil(T.TOUCH_ICONS.length / cols);
    const c = document.createElement('canvas');
    c.width = cols * cell; c.height = rows * 170 + 20;
    const g = c.getContext('2d');
    const bg = g.createLinearGradient(0, 0, c.width, c.height);
    bg.addColorStop(0, '#3b4252'); bg.addColorStop(0.5, '#8a7a62'); bg.addColorStop(1, '#2e3a2f');
    g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
    T.TOUCH_ICONS.forEach((name, i) => {
      const cx = (i % cols) * cell + 80, cy = Math.floor(i / cols) * 170 + 90;
      [T.TOUCH_REST_ALPHA, 1].forEach((alpha, k) => {
        const x = cx + k * 150;
        g.save();
        g.globalAlpha = alpha;
        g.fillStyle = '#' + T.TOUCH_COLORS[name].toString(16).padStart(6, '0');
        g.beginPath(); g.arc(x, cy, R, 0, Math.PI * 2); g.fill();
        g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,0.9)'; g.stroke();
        g.translate(x - R * 0.62, cy - R * 0.62);
        T.paintTouchIcon(g, name, R * 1.24);
        g.restore();
      });
      g.fillStyle = '#fff'; g.font = '600 15px sans-serif'; g.textAlign = 'center';
      g.fillText(name, cx + 75, cy + R + 16);
    });
    return c.toDataURL('image/png').split(',')[1];
  });
  writeFileSync(preview, Buffer.from(sheet, 'base64'));
  console.log(`preview -> ${preview}`);
}
await browser.close();
