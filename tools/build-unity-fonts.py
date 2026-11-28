"""Build the Unity package's fonts (unity/com.ayvago.sdk/Fonts/) as full TTFs with Turkish.

The studio has these fonts only as @fontsource woff2 subsets; Unity (legacy Font and TextMeshPro
font asset generation) needs whole TrueType files. Sources, all SIL OFL 1.1:
  - Nunito, Pixelify Sans, Press Start 2P: the static TTFs Google Fonts serves, as published in the
    npm packages @expo-google-fonts/nunito 0.4.2, @expo-google-fonts/pixelify-sans 0.4.2 and
    @expo-google-fonts/press-start-2p 0.4.1. Copied byte for byte (unmodified).
  - Fredoka: the static SemiBold (600) and Bold (700) TTFs Google Fonts serves, as published in
    @expo-google-fonts/fredoka 0.4.1. Copied byte for byte (unmodified). Fredoka has no ğ Ğ İ ş Ş
    at all (upstream, and in the studio's web fonts): Unity takes them from Ayvago Fredoka TR, the
    importer's first fallback (Fredoka-*.ttf.meta).
  - Ayvago Fredoka TR (AyvagoFredokaTR-*.ttf): those five letters composed from Fredoka's own
    glyphs, written here by tools/build-fredoka-tr-font.py (run it after this script).
  - Ayvago Pixel TR: the studio's own three-glyph face (src/core/fonts/ayvago-pixel-tr.woff, built by
    tools/build-tr-font.py) re-wrapped from WOFF to TTF; it goes in front of Press Start 2P.

Usage:
  mkdir -p /tmp/fonts && cd /tmp/fonts
  npm pack @expo-google-fonts/fredoka@0.4.1 @expo-google-fonts/nunito@0.4.2 @expo-google-fonts/pixelify-sans@0.4.2 @expo-google-fonts/press-start-2p@0.4.1
  for f in *.tgz; do mkdir -p "${f%.tgz}" && tar xzf "$f" -C "${f%.tgz}"; done
  for f in fredoka nunito pixelifysans pressstart2p; do curl -o "OFL-$f.txt" "https://raw.githubusercontent.com/google/fonts/main/ofl/$f/OFL.txt"; done
  python3 tools/build-unity-fonts.py /tmp/fonts
"""
import os
import shutil
import sys

from fontTools.ttLib import TTFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'unity', 'com.ayvago.sdk', 'Fonts')
TURKISH = 'çÇğĞıİöÖşŞüÜ'

COPIES = {
    'Fredoka-SemiBold.ttf': 'expo-google-fonts-fredoka-0.4.1/package/600SemiBold/Fredoka_600SemiBold.ttf',
    'Fredoka-Bold.ttf': 'expo-google-fonts-fredoka-0.4.1/package/700Bold/Fredoka_700Bold.ttf',
    'Nunito-Bold.ttf': 'expo-google-fonts-nunito-0.4.2/package/700Bold/Nunito_700Bold.ttf',
    'Nunito-ExtraBold.ttf': 'expo-google-fonts-nunito-0.4.2/package/800ExtraBold/Nunito_800ExtraBold.ttf',
    'PixelifySans-Regular.ttf': 'expo-google-fonts-pixelify-sans-0.4.2/package/400Regular/PixelifySans_400Regular.ttf',
    'PixelifySans-Bold.ttf': 'expo-google-fonts-pixelify-sans-0.4.2/package/700Bold/PixelifySans_700Bold.ttf',
    'PressStart2P-Regular.ttf': 'expo-google-fonts-press-start-2p-0.4.1/package/400Regular/PressStart2P_400Regular.ttf',
}
LICENSES = [
    ('Fredoka (Fredoka-SemiBold.ttf, Fredoka-Bold.ttf)', 'OFL-fredoka.txt'),
    ('Nunito (Nunito-Bold.ttf, Nunito-ExtraBold.ttf)', 'OFL-nunito.txt'),
    ('Pixelify Sans (PixelifySans-Regular.ttf, PixelifySans-Bold.ttf)', 'OFL-pixelifysans.txt'),
    ('Press Start 2P (PressStart2P-Regular.ttf)', 'OFL-pressstart2p.txt'),
]


def main(src):
    os.makedirs(OUT, exist_ok=True)
    for name, rel in COPIES.items():
        shutil.copyfile(os.path.join(src, rel), os.path.join(OUT, name))
    tr = TTFont(os.path.join(ROOT, 'src', 'core', 'fonts', 'ayvago-pixel-tr.woff'))
    tr.flavor = None
    tr.save(os.path.join(OUT, 'AyvagoPixelTR.ttf'))

    parts = ['The fonts in this folder are licensed under the SIL Open Font License, Version 1.1.\n'
             'Each family\'s copyright notice and license follow.\n']
    for title, file in LICENSES:
        with open(os.path.join(src, file), encoding='utf-8') as f:
            parts.append('=' * 78 + '\n' + title + '\n' + '=' * 78 + '\n\n' + f.read().strip() + '\n')
    with open(os.path.join(ROOT, 'src', 'core', 'fonts', 'OFL.txt'), encoding='utf-8') as f:
        studio = f.read().strip()
    with open(os.path.join(ROOT, 'src', 'core', 'fonts', 'OFL-fredoka-tr.txt'), encoding='utf-8') as f:
        fredoka_tr = f.read().split('\n\n', 1)[1].strip()
    parts.append('=' * 78 + '\nAyvago Fredoka TR (AyvagoFredokaTR-SemiBold.ttf, AyvagoFredokaTR-Bold.ttf): a Modified Version of\n'
                 'Fredoka with its own family name (tools/build-fredoka-tr-font.py in selchook/ayvago-games)\n' + '=' * 78 + '\n\n' + fredoka_tr + '\n')
    parts.append('=' * 78 + '\nAyvago Pixel TR (AyvagoPixelTR.ttf): a Modified Version of Press Start 2P with its own\n'
                 'family name (tools/build-tr-font.py in selchook/ayvago-games)\n' + '=' * 78 + '\n\n' + studio + '\n')
    with open(os.path.join(OUT, 'OFL.txt'), 'w', encoding='utf-8') as f:
        f.write('\n'.join(parts))

    for name in sorted(os.listdir(OUT)):
        if not name.endswith('.ttf'):
            continue
        cmap = TTFont(os.path.join(OUT, name)).getBestCmap()
        missing = ''.join(c for c in TURKISH if ord(c) not in cmap)
        print(f'{name:28} {os.path.getsize(os.path.join(OUT, name)) // 1024:4} KB  Turkish missing: {missing or "none"}')


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else '.')
