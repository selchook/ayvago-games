// Generates the Ayvago platform integration files for every finished game:
//   public/games/<slug>/ayvago.json   manifest served next to the game (schema: selchook/ayvago
//                                     packages/shared/src/manifest.ts, sdkVersion 2; the art in
//                                     public/games/<slug>/ayvago/ comes from gen-store-assets.mjs)
//   platform/arcade-catalog.ts        SeedGame entries; the platform's "Sync arcade catalog" workflow
//                                     pulls it from main into packages/shared/src/arcade-catalog.ts
//   platform/arcade-guides.json       the game guides (games/<slug>/guide.json of every game above
//                                     that has one; schema: scripts/vendor/guide.ts), synced the same
//                                     way and rendered on the platform's game pages
// Usage: node scripts/gen-platform.mjs [--origin https://games.example.com] [--live] [--require-smoke]
//   --live            catalog status 'live' (only once the origin is deployed); default 'coming_soon'
//   --require-smoke   only include games that PASS in reports/smoke.json (full run)
// Unity games ("engine": "unity") get the same manifest and catalog entry (the platform cannot tell
// them apart: the schema has no engine field); one whose WebGL build is not in public/games/<slug>/
// yet is left out with a warning.
import { readdirSync, readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { format } from 'prettier';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const arg = (name, def) => (args.includes(name) ? args[args.indexOf(name) + 1] : def);
const ORIGIN = (arg('--origin', process.env.AYVAGO_GAMES_ORIGIN) ?? 'https://ayvago-games-nine.vercel.app').replace(/\/$/, '');
const REPO = 'selchook/ayvago-games';
// The launch date of the catalog; games added later carry their own date in game.json.
const ADDED_AT = arg('--added-at', '2026-10-27');
const STATUS = args.includes('--live') ? 'live' : 'coming_soon';

let passing = null;
if (args.includes('--require-smoke')) {
  const report = JSON.parse(readFileSync(join(root, 'reports', 'smoke.json'), 'utf8'));
  passing = new Set(report.filter((r) => r.ok).map((r) => r.slug));
}

// Platform categories are the same genres as game.json: the first genre is the primary category
// (icon, breadcrumb) and the game is listed under all of them.
function category(m) {
  return m.genres[0];
}

function tags(m) {
  const out = new Set();
  // Online two-player games are tagged first, so the tag survives the limit below.
  if (m.multiplayer) out.add('multiplayer');
  for (const part of m.id.split('-')) if (part.length >= 3) out.add(part);
  out.add('retro');
  return [...out].filter((t) => /^[a-z0-9-]{2,24}$/.test(t)).slice(0, 10);
}

const SCORE = { en: 'Score', tr: 'Puan' };
const DEFAULT_SCORING = {
  metric: 'points', order: 'desc', format: 'number', label: SCORE,
  // Generous first limits: the platform only flags during the calibration window.
  minDurationMs: 3000, maxPerSecond: 1000, maxScore: 10_000_000,
};

/**
 * Whether an adaptive game has its portrait cards (gen-store-assets.mjs writes them from its phone
 * run): then its manifest and its catalog entry list them (assets.cardPortrait / cardPortrait2x).
 */
const portraitCards = (slug, m) => m.orientation === 'adaptive' &&
  ['card-portrait-360x640.webp', 'card-portrait-720x1280.webp', 'card-portrait-tr-360x640.webp', 'card-portrait-tr-720x1280.webp']
    .every((f) => existsSync(join(root, 'public', 'games', slug, 'ayvago', f)));

const games = [];
for (const slug of readdirSync(join(root, 'games')).sort()) {
  const metaPath = join(root, 'games', slug, 'game.json');
  if (!existsSync(metaPath)) continue;
  const m = JSON.parse(readFileSync(metaPath, 'utf8'));
  if (m.description?.en === 'Short description.') continue;           // untouched scaffold
  if (passing && !passing.has(slug)) continue;
  if (m.engine === 'unity' && !existsSync(join(root, 'public', 'games', slug, 'index.html'))) {
    console.warn(`platform: ${slug} left out: its Unity build is not in public/games/${slug}/ yet`);
    continue;
  }
  const id = slug.replace(/[^a-z0-9]/g, '');
  const manifest = {
    $schema: 'https://ayvago.com/schemas/manifest.v1.json',
    id,
    title: { en: m.title.en, tr: m.title.tr },
    description: { en: m.description.en, tr: m.description.tr },
    category: category(m),
    categories: m.genres,
    tags: tags(m),
    entry: `${ORIGIN}/games/${slug}/`,
    // adaptive games (landscape on desktops and tablets, portrait on phones) are 'any' on the platform
    orientation: m.orientation === 'adaptive' ? 'any' : m.orientation,
    input: [...new Set([...m.controls, 'mouse'])].filter((i) => ['touch', 'mouse', 'keyboard', 'gamepad'].includes(i)),
    // game.json "multiplayer": true → online two-player matches on the platform (src/core/net.ts);
    // a number (2 to 4) → a table for that many seats in the lobby (protocol 2.3; bots only at
    // three or four seats).
    players: { min: 1, max: typeof m.multiplayer === 'number' ? m.multiplayer : m.multiplayer ? 2 : 1 },
    scoring: { ...DEFAULT_SCORING, ...(m.platform?.scoring ?? {}) },
    // game.json `platform.boards` → mode boards (protocol 2.9): one leaderboard per mode whose
    // scores do not compare, the first the default board; the game sends the others' ids in GHA_END.
    ...(m.platform?.boards ? { boards: m.platform.boards.map((b) => ({ id: b.id, title: { en: b.title.en, tr: b.title.tr } })) } : {}),
    ads: { rewarded: [], interstitial: [] },
    ageRating: m.platform?.ageRating ?? '3+',
    sdkVersion: 2,
    assets: {
      icon: `/games/${slug}/ayvago/icon-512.png`,
      cover: `/games/${slug}/ayvago/cover-1920x1080.jpg`,
      screenshot: `/games/${slug}/ayvago/screenshot.jpg`,
      // the catalog card per language: the same frame with the English or the Turkish logo
      card: { en: `/games/${slug}/ayvago/card-640x360.webp`, tr: `/games/${slug}/ayvago/card-tr-640x360.webp` },
      card2x: { en: `/games/${slug}/ayvago/card-1280x720.webp`, tr: `/games/${slug}/ayvago/card-tr-1280x720.webp` },
      // an adaptive game's portrait card per language (phones), once gen-store-assets.mjs has made it
      ...(portraitCards(slug, m)
        ? {
            cardPortrait: { en: `/games/${slug}/ayvago/card-portrait-360x640.webp`, tr: `/games/${slug}/ayvago/card-portrait-tr-360x640.webp` },
            cardPortrait2x: { en: `/games/${slug}/ayvago/card-portrait-720x1280.webp`, tr: `/games/${slug}/ayvago/card-portrait-tr-720x1280.webp` },
          }
        : {}),
      // the game's title art per language, transparent PNG (game page overlay before Play)
      logo: { en: `/games/${slug}/ayvago/logo-en.png`, tr: `/games/${slug}/ayvago/logo-tr.png` },
    },
    version: /^\d+\.\d+\.\d+$/.test(m.version) ? m.version : '1.0.0',
  };
  const dir = join(root, 'public', 'games', slug);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'ayvago.json'), JSON.stringify(manifest, null, 2) + '\n');
  games.push({ slug, manifest });
}

// Only what differs per game goes into the catalog; arcadeGame() fills the shared defaults.
const DEFAULT_TEXT = JSON.stringify(DEFAULT_SCORING);
// Per-game platform overrides from game.json: `featured`, and `addedAt` for games added after
// the first release (default --added-at).
const metaOf = (slug) => JSON.parse(readFileSync(join(root, 'games', slug, 'game.json'), 'utf8'));
const platformOf = (slug) => metaOf(slug).platform ?? {};
const entries = games.map(({ slug, manifest: m }) => {
  const e = { slug, title: m.title, description: m.description, category: m.category, categories: m.categories, tags: m.tags, orientation: m.orientation, input: m.input };
  if (m.ageRating !== '3+') e.ageRating = m.ageRating;
  if (JSON.stringify(m.scoring) !== DEFAULT_TEXT) e.scoring = m.scoring;
  if (m.boards) e.boards = m.boards;
  if (m.version !== '1.0.0') e.version = m.version;
  const p = platformOf(slug);
  if (p.addedAt && p.addedAt !== ADDED_AT) e.addedAt = p.addedAt;
  if (p.featured) e.featured = true;
  if (m.assets.cardPortrait) e.portraitCards = true;
  // A number is a table game (lobby, quick play, invites), two seats included; true a room game.
  const online = metaOf(slug).multiplayer;
  if (typeof online === 'number' && m.players.max > 1) e.multiplayer = m.players.max;
  else if (m.players.max > 1) e.multiplayer = true;
  return e;
});
const catalogTs = `import type { GameManifestInput } from './manifest';
import type { CatalogStatus, SeedGame } from './seed-catalog';

// Ayvago Arcade: in-house retro games built on one shared runtime (selchook/ayvago-games) and
// served from one origin, each at \${ARCADE_ORIGIN}/games/<slug>/ with its ayvago.json, icon and
// cover beside it. Generated by scripts/gen-platform.mjs in that repository: regenerate there
// instead of editing by hand.

export const ARCADE_ORIGIN = '${ORIGIN}';

// 'coming_soon' until the origin is deployed and checked (docs/setup/phase-2.md, slice 2.6).
export const ARCADE_STATUS: CatalogStatus = '${STATUS}';

const ARCADE_ADDED_AT = '${ADDED_AT}';

// Generous first limits: scores are only flagged during the calibration window.
const ARCADE_SCORING: GameManifestInput['scoring'] = ${JSON.stringify(DEFAULT_SCORING)};

type ArcadeEntry = Pick<
  GameManifestInput,
  'title' | 'description' | 'category' | 'categories' | 'tags' | 'orientation' | 'input'
> &
  Partial<Pick<GameManifestInput, 'ageRating' | 'scoring' | 'version' | 'boards'>> & {
    slug: string;
    addedAt?: string;
    featured?: boolean;
    /**
     * Online play: true = two-player rooms; a number = a table game (\`tables\`: lobby, quick play,
     * invites) with that many seats, bots only at three or four.
     */
    multiplayer?: boolean | number;
    /** An adaptive game with portrait card art for phones (\`cardPortrait\`, \`cardPortrait2x\`). */
    portraitCards?: boolean;
  };

function arcadeGame({ slug, addedAt, featured, multiplayer, portraitCards, ageRating, scoring, version, ...text }: ArcadeEntry): SeedGame {
  return {
    slug,
    repo: '${REPO}',
    status: ARCADE_STATUS,
    addedAt: addedAt ?? ARCADE_ADDED_AT,
    ...(featured ? { featured } : {}),
    ...(typeof multiplayer === 'number' ? { tables: true } : {}),
    manifest: {
      id: slug.replace(/-/g, ''),
      ...text,
      entry: \`\${ARCADE_ORIGIN}/games/\${slug}/\`,
      players: { min: 1, max: typeof multiplayer === 'number' ? multiplayer : multiplayer ? 2 : 1 },
      scoring: scoring ?? ARCADE_SCORING,
      ads: { rewarded: [], interstitial: [] },
      ageRating: ageRating ?? '3+',
      sdkVersion: 2,
      assets: {
        icon: \`/games/\${slug}/ayvago/icon-512.png\`,
        cover: \`/games/\${slug}/ayvago/cover-1920x1080.jpg\`,
        screenshot: \`/games/\${slug}/ayvago/screenshot.jpg\`,
        card: { en: \`/games/\${slug}/ayvago/card-640x360.webp\`, tr: \`/games/\${slug}/ayvago/card-tr-640x360.webp\` },
        card2x: { en: \`/games/\${slug}/ayvago/card-1280x720.webp\`, tr: \`/games/\${slug}/ayvago/card-tr-1280x720.webp\` },
        ...(portraitCards
          ? {
              cardPortrait: { en: \`/games/\${slug}/ayvago/card-portrait-360x640.webp\`, tr: \`/games/\${slug}/ayvago/card-portrait-tr-360x640.webp\` },
              cardPortrait2x: { en: \`/games/\${slug}/ayvago/card-portrait-720x1280.webp\`, tr: \`/games/\${slug}/ayvago/card-portrait-tr-720x1280.webp\` },
            }
          : {}),
        logo: { en: \`/games/\${slug}/ayvago/logo-en.png\`, tr: \`/games/\${slug}/ayvago/logo-tr.png\` },
      },
      version: version ?? '1.0.0',
    },
  };
}

export const ARCADE_GAMES: SeedGame[] = [
${entries.map((e) => `  arcadeGame(${JSON.stringify(e)}),`).join('\n')}
];
`;
// Same Prettier settings as the platform repository (its CI runs prettier --check).
const formatted = await format(catalogTs, { parser: 'typescript', printWidth: 100, singleQuote: true, trailingComma: 'all' });
writeFileSync(join(root, 'platform', 'arcade-catalog.ts'), formatted);
console.log(`platform: ${games.length} manifests → public/games/*/ayvago.json, platform/arcade-catalog.ts (origin ${ORIGIN})`);

// ---------------------------------------------------------------- game guides
// One file for every guide: { version: 1, guides: { <slug>: GameGuide } }, slugs sorted, every
// object in the schema's key order (unknown keys kept at the end, so the strict schema in
// `npm run validate:platform` still reports them). A guide with a TODO left in it is a draft (the
// new-game scaffold's stub) and is not shipped yet; games without a guide are simply absent.
const TEXT_KEYS = ['en', 'tr'];
const GUIDE_KEYS = ['about', 'howToPlay', 'controls', 'tips', 'features', 'faq'];
const CONTROL_KEYS = ['keyboard', 'touch', 'mouse', 'gamepad'];
const FAQ_KEYS = ['q', 'a'];
const ordered = (obj, keys, each = (v) => v) => {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return obj;
  const out = {};
  for (const k of keys) if (k in obj) out[k] = each(obj[k], k);
  for (const k of Object.keys(obj)) if (!(k in out)) out[k] = obj[k];
  return out;
};
const text = (v) => ordered(v, TEXT_KEYS);
const texts = (v) => (Array.isArray(v) ? v.map(text) : v);
function orderGuide(g) {
  return ordered(g, GUIDE_KEYS, (v, k) => {
    if (k === 'about') return text(v);
    if (k === 'controls') return ordered(v, CONTROL_KEYS, text);
    if (k === 'faq') return Array.isArray(v) ? v.map((qa) => ordered(qa, FAQ_KEYS, text)) : v;
    return texts(v);
  });
}
const guides = {};
const drafts = [];
for (const { slug } of games) {
  const file = join(root, 'games', slug, 'guide.json');
  if (!existsSync(file)) continue;
  const raw = readFileSync(file, 'utf8');
  let guide;
  try {
    guide = JSON.parse(raw);
  } catch (e) {
    console.error(`games/${slug}/guide.json is not valid JSON: ${e.message}`);
    process.exit(1);
  }
  if (raw.includes('TODO')) { drafts.push(slug); continue; }
  guides[slug] = orderGuide(guide);
}
writeFileSync(join(root, 'platform', 'arcade-guides.json'), JSON.stringify({ version: 1, guides }, null, 2) + '\n');
console.log(`platform: ${Object.keys(guides).length} guides → platform/arcade-guides.json` +
  (drafts.length ? ` (drafts with a TODO left, not shipped: ${drafts.join(', ')})` : ''));
