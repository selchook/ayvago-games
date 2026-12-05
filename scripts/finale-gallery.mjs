#!/usr/bin/env node
// Builds the finale gallery (reports/finale/index.html) from scripts/finale.mjs's report.json and
// every game's GDD front matter: one card per game with its endings (the final moment and the
// result screen), pass or fail, the title and score shown, and what the GDD says about how the
// game ends. The frames are inlined, so the page is one self-contained file; with --linked the page
// loads them lazily from the folder beside it (<slug>/<case>-<lang>-<frame>.jpg) instead.
// Usage: node scripts/finale-gallery.mjs [--out <dir>] [--linked]   (--out: the folder finale.mjs wrote, default reports/finale)
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const i = args.indexOf('--out');
const dir = join(root, i >= 0 ? args[i + 1] : 'reports/finale');
const report = JSON.parse(readFileSync(join(dir, 'report.json'), 'utf8'));

/** The GDD's front matter as flat strings (see docs/gdd/TEMPLATE.md). */
function gdd(slug) {
  const f = join(root, 'games', slug, 'GDD.md');
  if (!existsSync(f)) return {};
  const m = readFileSync(f, 'utf8').match(/^---\n([\s\S]*?)\n---\n/);
  const out = {};
  for (const line of (m?.[1] ?? '').split('\n')) {
    const kv = line.match(/^([a-z_]+):\s*(.*)$/);
    if (kv) out[kv[1]] = kv[2].replace(/\s+#\s.*$/, '').trim();
  }
  return out;
}
const titleOf = (slug) => {
  try { return JSON.parse(readFileSync(join(root, 'games', slug, 'game.json'), 'utf8')).title; } catch { return { en: slug, tr: slug }; }
};
const linked = args.includes('--linked');
const img = (rel) => {
  if (!rel || !existsSync(join(dir, rel))) return '';
  if (linked) return rel;
  return 'data:image/jpeg;base64,' + readFileSync(join(dir, rel)).toString('base64');
};

const slugs = readdirSync(join(root, 'games')).filter((s) => existsSync(join(root, 'games', s, 'game.json'))).sort();
const games = slugs.map((slug) => {
  const rows = report.results.filter((r) => r.slug === slug);
  const g = gdd(slug);
  const skipped = rows.find((r) => r.skipped)?.skipped ?? (rows.length ? null : 'not run');
  const cases = rows.filter((r) => !r.skipped).map((r) => ({
    id: r.case, lang: r.lang, expect: r.expect, note: r.note ?? '', ok: !!r.ok, reached: !!r.reached,
    title: r.title ?? '', score: r.score, errors: (r.errors ?? []).slice(0, 4),
    end: img(r.endFrame), result: img(r.resultFrame), stuck: img(r.stuckFrame),
  }));
  const state = skipped ? 'skip' : cases.every((c) => c.ok) ? 'pass' : 'fail';
  return {
    slug, title: titleOf(slug), state, skipped, cases,
    structure: g.structure ?? '', win: g.win ?? '', ends: g.ends_when ?? '', wonFlag: g.won_flag ?? '',
    session: g.session ?? '', issues: Number(g.issues ?? 0),
  };
});

const count = (s) => games.filter((g) => g.state === s).length;
const data = JSON.stringify({ updated: report.updated, games }).replace(/</g, '\\u003c');
const html = `<title>Ayvago Finale Gallery</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Red+Hat+Display:wght@600;800&family=Red+Hat+Text:wght@400;500;700&display=swap" rel="stylesheet">
<style>
/* VOICE work: a QA wall the owner scans on a phone
   IDEA an arcade operator's contact sheet: every cabinet's last frame and its result card, stamped pass or fail
   PICTURE the frames themselves, end moment beside result screen, at real 16:9 / 9:16 shape
   COLOUR night arcade ground, warm white ink, green pass, red fail, amber for "cannot be won"
   TYPE Red Hat Display 800 + Red Hat Text
   LAYOUT tally and filters across the top; cards in a two-column wall on a laptop, one column on a phone */
:root{color-scheme:dark;--bg:#0d0f1a;--panel:#161a2b;--line:#2a3050;--ink:#f3efe6;--dim:#a9a9bd;--pass:#3ddc84;--fail:#ff4d5e;--amber:#ffc23d;--skip:#7d86b0}
*{box-sizing:border-box;min-width:0}
body{background:var(--bg);color:var(--ink);font:16px/1.5 "Red Hat Text",system-ui,sans-serif;overflow-x:clip;margin:0}
.band{padding-block:clamp(20px,3vw,40px);padding-left:max(5vw,16px,env(safe-area-inset-left,0px));padding-right:max(5vw,16px,env(safe-area-inset-right,0px))}
.wrap{max-width:1240px;margin:0 auto}
h1{font:800 clamp(32px,5vw,48px)/1.05 "Red Hat Display",sans-serif;letter-spacing:-.02em;margin:0 0 6px}
.sub{color:var(--dim);margin:0 0 20px;max-width:70ch}
.tally{display:grid;grid-template-columns:repeat(auto-fit,minmax(9em,1fr));gap:10px;margin-bottom:18px}
.tile{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:12px 14px}
.tile b{display:block;font:800 34px/1 "Red Hat Display",sans-serif;font-variant-numeric:tabular-nums}
.tile span{color:var(--dim);font-size:14px}
.tile.pass b{color:var(--pass)}.tile.fail b{color:var(--fail)}.tile.amber b{color:var(--amber)}.tile.skip b{color:var(--skip)}
.bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.chip{font:500 15px "Red Hat Text",sans-serif;color:var(--ink);background:transparent;border:1px solid var(--line);border-radius:999px;padding:9px 14px;min-height:44px;cursor:pointer}
.chip[aria-pressed=true]{background:var(--ink);color:var(--bg);border-color:var(--ink)}
#q{font:16px "Red Hat Text",sans-serif;color:var(--ink);background:var(--panel);border:1px solid var(--line);border-radius:999px;padding:10px 16px;min-height:44px;flex:1 1 220px}
.wall{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,560px),1fr));gap:16px}
.card{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:16px;border-top:4px solid var(--skip)}
.card.pass{border-top-color:var(--pass)}.card.fail{border-top-color:var(--fail)}
.head{display:flex;justify-content:space-between;gap:12px;align-items:baseline;flex-wrap:wrap}
.head h2{font:800 22px/1.15 "Red Hat Display",sans-serif;margin:0}
.head h2 small{font:500 15px "Red Hat Text",sans-serif;color:var(--dim);margin-left:6px}
.stamp{font:700 13px "Red Hat Text",sans-serif;border-radius:6px;padding:3px 8px;white-space:nowrap}
.stamp.pass{background:var(--pass);color:#062}.stamp.fail{background:var(--fail);color:#fff}.stamp.skip{background:var(--skip);color:#fff}
.facts{display:grid;grid-template-columns:max-content 1fr;gap:2px 12px;margin:10px 0 4px;font-size:14px}
.facts dt{color:var(--dim)}.facts dd{margin:0}
.nowin{color:var(--amber)}
.case{margin-top:14px;border-top:1px solid var(--line);padding-top:12px}
.case h3{font:700 16px "Red Hat Text",sans-serif;margin:0 0 4px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.case p{margin:0 0 8px;color:var(--dim);font-size:14px}
.frames{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.frames figure{margin:0}
.frames img{display:block;width:100%;border-radius:8px;border:1px solid var(--line);background:#000;cursor:zoom-in}
.frames figcaption{font-size:13px;color:var(--dim);margin-top:4px}
.err{color:var(--fail);font-size:13px;overflow-wrap:anywhere;margin:6px 0 0;padding-left:18px}
.empty{color:var(--dim);padding:40px 0;text-align:center}
#zoom{position:fixed;inset:0;background:rgba(5,6,12,.92);display:flex;align-items:center;justify-content:center;padding:max(16px,env(safe-area-inset-top,0px)) 16px;z-index:9}
#zoom[hidden]{display:none}
#zoom img{max-width:100%;max-height:100%;border-radius:10px}
@media(max-width:600px){.frames{gap:6px}.head h2{font-size:20px}}
</style>
<div class="band"><div class="wrap">
  <h1>Oyunlar nasıl bitiyor</h1>
  <p class="sub">Her oyun kendi koduyla sonuna kadar götürüldü: son an ve sonuç ekranı. Kontrol: sonuç ekranı açıldı mı, kazandı/kaybetti doğru mu, hata var mı. <span id="upd"></span></p>
  <div class="tally" id="tally"></div>
  <div class="bar" role="group" aria-label="Filtre">
    <button class="chip" data-f="all" aria-pressed="true">Hepsi</button>
    <button class="chip" data-f="fail" aria-pressed="false">Sorunlu</button>
    <button class="chip" data-f="nowin" aria-pressed="false">Kazanılamayan</button>
    <button class="chip" data-f="win" aria-pressed="false">Kazanma sonu olan</button>
    <button class="chip" data-f="skip" aria-pressed="false">Çalıştırılmadı</button>
    <input id="q" type="search" placeholder="Oyun ara" aria-label="Oyun ara">
  </div>
</div></div>
<div class="band" style="padding-top:0"><div class="wrap"><div class="wall" id="wall"></div></div></div>
<div id="zoom" hidden><img alt=""></div>
<script id="data" type="application/json">${data}</script>
<script>
{
const D = JSON.parse(document.getElementById('data').textContent);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const G = D.games;
const n = (f) => G.filter(f).length;
document.getElementById('upd').textContent = 'Son çalıştırma: ' + new Date(D.updated).toLocaleString('tr-TR');
document.getElementById('tally').innerHTML = [
  ['pass', n((g) => g.state === 'pass'), 'tüm sonları geçti'],
  ['fail', n((g) => g.state === 'fail'), 'sorunlu'],
  ['amber', n((g) => g.wonFlag === 'never'), 'kazanılamaz (sonsuz)'],
  ['skip', n((g) => g.state === 'skip'), 'çalıştırılmadı'],
].map(([c, v, l]) => '<div class="tile ' + c + '"><b>' + v + '</b><span>' + l + '</span></div>').join('');
const skipTxt = (s) => /Unity/.test(s) ? 'Unity oyunu: sonları Unity projesinde kontrol edilir.' : s === 'no recipe' ? 'Bu oyun için henüz bir son senaryosu yok.' : s === 'not built' ? 'Derlenmemiş; npm run build ya da --dev ile çalıştırın.' : 'Henüz çalıştırılmadı.';
const stampTxt = { pass: 'GEÇTİ', fail: 'SORUN', skip: 'ATLANDI' };
const expectTxt = { win: 'kazanma', lose: 'kaybetme', banked: 'kayıtlı bitiş' };
const caseHtml = (c) => '<div class="case"><h3>' + esc(expectTxt[c.expect] || c.expect) + ' sonu · ' + esc(c.lang.toUpperCase())
  + ' <span class="stamp ' + (c.ok ? 'pass' : 'fail') + '">' + (c.ok ? 'GEÇTİ' : 'SORUN') + '</span></h3>'
  + '<p>' + esc(c.note) + (c.reached ? ' — ekranda: “' + esc(c.title || '(varsayılan başlık)') + '”, skor ' + esc(c.score) : '') + '</p>'
  + '<div class="frames">'
  + (c.end ? '<figure><img loading="lazy" src="' + c.end + '" alt="Son an"><figcaption>Son an</figcaption></figure>' : '')
  + (c.result ? '<figure><img loading="lazy" src="' + c.result + '" alt="Sonuç ekranı"><figcaption>Sonuç ekranı</figcaption></figure>' : '')
  + (!c.end && !c.result && c.stuck ? '<figure><img loading="lazy" src="' + c.stuck + '" alt="Takıldığı an"><figcaption>Takıldığı an</figcaption></figure>' : '')
  + '</div>' + (c.errors.length ? '<ul class="err">' + c.errors.map((e) => '<li>' + esc(e) + '</li>').join('') + '</ul>' : '') + '</div>';
const card = (g) => '<article class="card ' + g.state + '"><div class="head"><h2>' + esc(g.title.tr) + '<small>' + esc(g.title.en) + '</small></h2>'
  + '<span class="stamp ' + g.state + '">' + stampTxt[g.state] + '</span></div>'
  + '<dl class="facts"><dt>Yapı</dt><dd>' + esc(g.structure || '—') + '</dd>'
  + '<dt>Kazanma</dt>' + (g.wonFlag === 'never' ? '<dd class="nowin">Yok: yalnızca kaybedince biter</dd>' : '<dd>' + esc(g.win || '—') + '</dd>')
  + '<dt>Biter</dt><dd>' + esc(g.ends || '—') + '</dd><dt>Süre</dt><dd>' + esc(g.session || '—') + '</dd>'
  + '<dt>GDD notu</dt><dd>' + (g.issues ? g.issues + ' açık soru' : 'yok') + '</dd></dl>'
  + (g.skipped ? '<p class="sub" style="margin:8px 0 0">' + esc(skipTxt(g.skipped)) + '</p>' : '')
  + g.cases.map(caseHtml).join('') + '</article>';
let filter = 'all', query = '';
const keep = (g) => (filter === 'all' || (filter === 'fail' && g.state === 'fail') || (filter === 'skip' && g.state === 'skip')
  || (filter === 'nowin' && g.wonFlag === 'never') || (filter === 'win' && g.cases.some((c) => c.expect === 'win')))
  && (!query || (g.title.tr + ' ' + g.title.en + ' ' + g.slug).toLocaleLowerCase('tr').includes(query));
const wall = document.getElementById('wall');
const render = () => { const list = G.filter(keep); wall.innerHTML = list.length ? list.map(card).join('') : '<p class="empty">Bu filtrede oyun yok.</p>'; };
document.querySelectorAll('.chip').forEach((b) => b.addEventListener('click', () => {
  filter = b.dataset.f; document.querySelectorAll('.chip').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); render();
}));
document.getElementById('q').addEventListener('input', (e) => { query = e.target.value.trim().toLocaleLowerCase('tr'); render(); });
const zoom = document.getElementById('zoom');
wall.addEventListener('click', (e) => { if (e.target.tagName === 'IMG') { zoom.firstElementChild.src = e.target.src; zoom.hidden = false; } });
zoom.addEventListener('click', () => { zoom.hidden = true; });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') zoom.hidden = true; });
render();
}
</script>
`;
writeFileSync(join(dir, 'index.html'), html);
console.log(`wrote ${join(dir, 'index.html')} (${(html.length / 1048576).toFixed(1)} MB, ${count('pass')} pass, ${count('fail')} fail, ${count('skip')} skipped)`);
