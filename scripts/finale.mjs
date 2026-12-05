#!/usr/bin/env node
// Finale check: plays every game to its real endings and photographs them.
// The smoke test only forces a round to end (`endGame()` from outside); this script brings each
// game to the edge of each of its endings (the last level, the last life, the last move) through a
// per-game recipe in scripts/finale/<slug>.mjs, lets the game's own code finish the round, and
// checks the result screen it opens: reached at all, `win` as expected, no errors. It saves a frame
// of the final moment and of the result screen for scripts/finale-gallery.mjs.
//
// Usage: node scripts/finale.mjs [--dev] [--lang tr|en|both] [--out <dir>] [slug ...]
//   --dev    serve the sources with Vite (no build needed); otherwise dist/ (npm run build first)
//   --lang   the game's language for the frames (default tr)
//   --out    where to write frames and report.json (default reports/finale)
//   AYVAGO_TEST_PORT=<n> serves on that port instead of a random one.
//
// A recipe (scripts/finale/<slug>.mjs) default-exports:
//   {
//     query?: '&mode=...',                       extra URL parameters
//     start?: async (t) => {},                   Menu -> Play (default: press Enter)
//     cases: [{
//       id: 'win' | 'lose' | 'draw' | '<name>',  the ending this case reaches
//       expect: 'win' | 'lose' | 'banked',       the result: a win, a loss, or a run the player banked
//                                                (endGame({ banked: true }): won false, dressed like a win)
//       note: 'Level 10 cleared: ...',           one line: what the ending is (from the GDD)
//       timeout?: 60000,                         ms for the round to end after run()
//       run: async (t) => {},                    bring the game to the edge of the ending
//     }],
//   }
// Rules for run(): set the state just before the end (lives, level, timer, board) and let the
// game's own update, input or methods finish the round. Never call endGame() yourself: the point
// is to run the game's own ending code. The helpers `t` offers are below (helpers()).
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { isUnity, metaOf, servable } from './game-list.mjs';
import { testPort } from './test-port.mjs';

const require = createRequire(import.meta.url);
let playwright;
try { playwright = require('playwright'); } catch { playwright = require('/opt/node-tools/node_modules/playwright'); }

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf(name); return i >= 0 ? args.splice(i, 2)[1] : def; };
const outDir = join(root, opt('--out', 'reports/finale'));
const langArg = opt('--lang', 'tr');
const langs = langArg === 'both' ? ['tr', 'en'] : [langArg];
const dev = args.includes('--dev');
const only = args.filter((a) => !a.startsWith('--'));
const recipeDir = join(root, 'scripts', 'finale');
const all = readdirSync(join(root, 'games')).filter((s) => existsSync(join(root, 'games', s, 'game.json'))).sort();
const slugs = only.length ? only : all;

const PORT = testPort(4800, 500);
const server = spawn('npx', dev ? ['vite', '--port', String(PORT), '--strictPort'] : ['vite', 'preview', '--port', String(PORT), '--strictPort'],
  { cwd: root, stdio: 'pipe', detached: true, env: { ...process.env, VITE_CACHE_DIR: join(tmpdir(), `ayvago-vite-${PORT}`) } });
await new Promise((r) => { server.stdout.on('data', (d) => String(d).includes('Local') && r()); setTimeout(r, 10000); });
const stopServer = () => { try { process.kill(-server.pid); } catch { server.kill(); } };
process.on('exit', stopServer);
const BASE = `http://localhost:${PORT}`;
const browser = await playwright.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--autoplay-policy=no-user-gesture-required'] });

/** The helpers a recipe's start() and run() get. */
function helpers(page) {
  const box = async () => page.locator('canvas').first().boundingBox();
  const t = {
    page,
    wait: (ms) => page.waitForTimeout(ms),
    /** Runs fn(play, arg) in the page with the Play scene (fn is serialised: no closures). */
    play: (fn, arg) => page.evaluate(([src, a]) => (0, eval)(`(${src})`)(window.__ayvago.game.scene.getScene('Play'), a), [fn.toString(), arg]),
    /** Runs fn(game, arg) in the page with the Phaser game. */
    game: (fn, arg) => page.evaluate(([src, a]) => (0, eval)(`(${src})`)(window.__ayvago.game, a), [fn.toString(), arg]),
    /** Waits until fn(play, arg) is truthy. */
    until: (fn, arg, ms = 30000) => page.waitForFunction(([src, a]) => (0, eval)(`(${src})`)(window.__ayvago.game.scene.getScene('Play'), a), [fn.toString(), arg], { timeout: ms, polling: 100 }),
    active: (key) => page.evaluate((k) => window.__ayvago.game.scene.isActive(k), key),
    /** Holds a key for ms (Playwright key names: 'ArrowLeft', 'Space', 'KeyZ' ...). */
    key: async (k, ms = 80) => { await page.keyboard.down(k); await page.waitForTimeout(ms); await page.keyboard.up(k); },
    /** Taps a point in game world pixels (the scale's game size, e.g. 1280×720). */
    tap: async (x, y) => { const p = await t.toPage(x, y); await page.mouse.click(p.x, p.y); },
    /** Drags between two points in game world pixels. */
    drag: async (x1, y1, x2, y2, steps = 8) => {
      const a = await t.toPage(x1, y1), b = await t.toPage(x2, y2);
      await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move(b.x, b.y, { steps }); await page.mouse.up();
    },
    toPage: async (x, y) => {
      const b = await box();
      const [w, h] = await page.evaluate(() => [window.__ayvago.game.scale.width, window.__ayvago.game.scale.height]);
      return { x: b.x + (x / w) * b.width, y: b.y + (y / h) * b.height };
    },
  };
  return t;
}

async function runCase(slug, recipe, c, lang, meta) {
  const errors = [];
  const portrait = meta.orientation === 'portrait';
  const ctx = await browser.newContext({ viewport: portrait ? { width: 405, height: 720 } : { width: 960, height: 540 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/\[vite\]/.test(m.text())) errors.push('console: ' + m.text()); });
  page.on('requestfailed', (r) => errors.push('requestfailed: ' + r.url()));
  const t = helpers(page);
  const res = { slug, case: c.id, lang, expect: c.expect, note: c.note, reached: false, ok: false, errors };
  const base = join(outDir, slug);
  mkdirSync(base, { recursive: true });
  const shot = (name) => page.screenshot({ path: join(base, `${c.id}-${lang}-${name}.jpg`), type: 'jpeg', quality: 62 }).then(() => `${slug}/${c.id}-${lang}-${name}.jpg`);
  try {
    await page.goto(`${BASE}/games/${slug}/?nointro&lang=${lang}${recipe.query ?? ''}`);
    await page.waitForFunction(() => ['Menu', 'Play'].some((k) => window.__ayvago?.game?.scene.isActive(k)), null, { timeout: 30000 });
    await page.waitForTimeout(600);
    if (recipe.start) await recipe.start(t);
    else if (!(await t.active('Play'))) await page.keyboard.press('Enter');
    await page.waitForFunction(() => window.__ayvago.game.scene.isActive('Play'), null, { timeout: 15000 });
    await page.waitForTimeout(1200);
    await c.run(t);
    // the game's own code must end the round
    await t.until((p) => p.isOver || !p.scene.isActive(), null, c.timeout ?? 60000);
    await page.waitForTimeout(250);
    res.endFrame = await shot('end');
    await page.waitForFunction(() => window.__ayvago.game.scene.isActive('GameOver'), null, { timeout: 60000 });
    await page.waitForTimeout(1800);
    res.resultFrame = await shot('result');
    const data = await page.evaluate(() => {
      const d = window.__ayvago.game.scene.getScene('GameOver').scene.settings.data ?? {};
      return { score: d.score ?? null, win: !!d.win, banked: !!d.banked, title: d.title ?? null };
    });
    Object.assign(res, data, { reached: true });
    const got = data.win ? 'win' : data.banked ? 'banked' : 'lose';
    res.ok = errors.length === 0 && got === c.expect;
    if (got !== c.expect) errors.push(`result screen says ${got}, expected ${c.expect}`);
  } catch (e) {
    errors.push('flow: ' + String(e.message).split('\n')[0]);
    res.stuckFrame = await shot('stuck').catch(() => null);
  }
  await ctx.close();
  return res;
}

const results = [];
for (const slug of slugs) {
  const meta = metaOf(root, slug) ?? {};
  const file = join(recipeDir, `${slug}.mjs`);
  if (isUnity(root, slug)) { results.push({ slug, skipped: 'Unity game: its endings are checked in the Unity project' }); console.log(`SKIP  ${slug} (Unity)`); continue; }
  if (!existsSync(file)) { results.push({ slug, skipped: 'no recipe' }); console.log(`SKIP  ${slug} (no recipe)`); continue; }
  if (!servable(root, slug, dev)) { results.push({ slug, skipped: 'not built' }); console.log(`SKIP  ${slug} (not built: npm run build or --dev)`); continue; }
  const recipe = (await import(pathToFileURL(file).href)).default;
  for (const c of recipe.cases) {
    for (const lang of langs) {
      const r = await runCase(slug, recipe, c, lang, meta);
      results.push(r);
      console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${slug} ${c.id} [${lang}]${r.reached ? ` "${r.title ?? ''}" score ${r.score}` : ''}${r.errors.length ? '\n      ' + r.errors.slice(0, 6).join('\n      ') : ''}`);
    }
  }
}
await browser.close();
mkdirSync(outDir, { recursive: true });
const reportFile = join(outDir, 'report.json');
let previous = [];
try { previous = JSON.parse(readFileSync(reportFile, 'utf8')).results ?? []; } catch { /* first run */ }
// keep earlier results of the games this run did not touch
const merged = [...previous.filter((r) => !slugs.includes(r.slug)), ...results].sort((a, b) => a.slug.localeCompare(b.slug));
writeFileSync(reportFile, JSON.stringify({ updated: new Date().toISOString(), results: merged }, null, 2));
const ran = results.filter((r) => !r.skipped);
const failed = ran.filter((r) => !r.ok);
console.log(`\n${ran.length - failed.length}/${ran.length} endings passed, ${results.filter((r) => r.skipped).length} skipped — ${reportFile}`);
stopServer();
process.exit(failed.length ? 1 : 0);
