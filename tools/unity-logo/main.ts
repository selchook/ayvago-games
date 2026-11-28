// Unity logo: a dev page that draws a Unity game's themed logo (not a game, not shipped).
// A Phaser game's menu draws its own logo (window.__ayvago.menuLogo); a Unity game's menu is
// drawn by Unity, so the studio draws its logo here from games/<slug>/logo.ts (font + LogoStyle,
// the same renderLogo as a Phaser menu). scripts/gen-store-assets.mjs uses it for the cover, the
// cards and logo-en.png / logo-tr.png, and the Unity game shows those PNGs as its menu title.
// Open with `npm run dev`, then /tools/unity-logo/?slug=luna-survey (&text=… previews another title,
// for checking the face's Turkish letters).
import { renderLogo, type GameLogo } from '../../src/core/menu-theme';
import { getLang, setLang } from '../../src/core/i18n';

type Lang = 'en' | 'tr';
const logos = import.meta.glob<GameLogo>('../../games/*/logo.ts', { import: 'default' });
const titles = import.meta.glob<Record<Lang, string>>('../../games/*/game.json', { import: 'title' });

const query = new URLSearchParams(location.search);
const slug = query.get('slug') ?? '';
const sample = query.get('text');
const out = document.getElementById('out')!;

async function main(): Promise<void> {
  const loadLogo = logos[`../../games/${slug}/logo.ts`];
  const loadTitle = titles[`../../games/${slug}/game.json`];
  if (!loadLogo || !loadTitle) {
    const have = Object.keys(logos).map((k) => k.split('/')[3]).join(', ') || 'none';
    out.textContent = `No games/${slug || '<slug>'}/logo.ts. Games with one: ${have}.`;
    return;
  }
  const [logo, own] = await Promise.all([loadLogo(), loadTitle()]);
  const title: Record<Lang, string> = sample ? { en: sample, tr: sample } : own;
  // the display face's subsets for the titles' letters (latin-ext carries ç ğ ı İ ö ş ü)
  await Promise.all((['en', 'tr'] as Lang[]).map((l) => document.fonts.load(`64px "${logo.font}"`, title[l])));
  // an upper-case logo follows the language's rules (Turkish i → İ), which the core takes from the
  // current language
  const menuLogo = (lang: Lang, maxW = 900, size = 180): string => {
    const was = getLang();
    setLang(lang);
    try {
      return renderLogo(logo, title[lang], maxW, size).canvas.toDataURL('image/png');
    } finally {
      setLang(was);
    }
  };
  window.__ayvagoLogo = { slug, menuLogo };
  out.textContent = '';
  for (const lang of ['en', 'tr'] as Lang[]) {
    const fig = document.createElement('figure');
    fig.innerHTML = `<figcaption>${slug} · ${lang} · ${title[lang]}</figcaption>`;
    const img = new Image();
    img.src = menuLogo(lang);
    fig.append(img);
    out.append(fig);
  }
}

declare global {
  interface Window {
    __ayvagoLogo?: { slug: string; menuLogo: (lang: Lang, maxW?: number, size?: number) => string };
  }
}

main().catch((e) => { out.textContent = String(e); throw e; });
