"""Build the Turkish letters Fredoka lacks (ğ Ğ İ ş Ş) as a small companion face.

Fredoka covers ç ı ö ü and their capitals but has no ğ, Ğ, İ, ş or Ş, upstream and in the
studio's web fonts, so the browser drew those five in a fallback face. This builds them from
Fredoka's own parts, the way the font builds its other accented letters: g/G + its combining breve
(U+0306), I + its combining dot above (U+0307), s/S + its combining cedilla (U+0327). Each mark is
placed like the font's own composites place it: above-marks centred on the letter and raised by
200 units on capitals (Ö, Ü), the dot of the İ level with the tops of Ö's and Ü's dots, and the
cedilla where ç and Ç put theirs.

The result is a Modified Version under the SIL OFL with its own family name, "Ayvago Fredoka TR"
(Fredoka has no Reserved Font Name). Two weights, SemiBold (600) and Bold (700), as the studio
uses them:
  - web: src/core/fonts/ayvago-fredoka-tr-{600,700}.woff. src/core/fonts/ayvago-fredoka-tr.css
    declares them as extra faces of the "Fredoka" family with a unicode-range of these five
    letters, so every game's Fredoka text picks them up with no change to any font stack.
  - Unity: unity/com.ayvago.sdk/Fonts/AyvagoFredokaTR-{SemiBold,Bold}.ttf, the first fallback of
    Fredoka-*.ttf (scripts/unity-meta.mjs).

Source: the unmodified Google Fonts static TTFs in unity/com.ayvago.sdk/Fonts/ (Fredoka 2.001,
the same version as the studio's @fontsource/fredoka).

Usage: python3 tools/build-fredoka-tr-font.py
"""
import os

from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._g_l_y_f import Glyph, GlyphComponent

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONTS = os.path.join(ROOT, 'unity', 'com.ayvago.sdk', 'Fonts')
WEB = os.path.join(ROOT, 'src', 'core', 'fonts')
FAMILY = 'Ayvago Fredoka TR'
WEIGHTS = [('SemiBold', 600), ('Bold', 700)]
TURKISH = 'çÇğĞıİöÖşŞüÜ'

# code point: (glyph name, base, mark, kind)
LETTERS = {
    0x11F: ('gbreve', 'g', 'uni0306', 'above'),
    0x11E: ('Gbreve', 'G', 'uni0306', 'above-cap'),
    0x130: ('Idotaccent', 'I', 'uni0307', 'dot-cap'),
    0x15F: ('scedilla', 's', 'uni0327', 'cedilla'),
    0x15E: ('Scedilla', 'S', 'uni0327', 'cedilla-cap'),
}


def bounds(font, name):
    glyf = font['glyf']
    g = glyf[name]
    g.recalcBounds(glyf)
    return g.xMin, g.yMin, g.xMax, g.yMax


def centre(font, name):
    x0, _, x1, _ = bounds(font, name)
    return (x0 + x1) / 2


def offset(font, comp, mark):
    """Where the font's own composite `comp` puts `mark` (x, y)."""
    c = next(c for c in font['glyf'][comp].components if c.glyphName == mark)
    return c.x, c.y


def placement(font, base, mark, kind):
    """The mark's offset over `base`, following the font's own composites."""
    above = centre(font, base) - centre(font, mark)
    if kind == 'above':
        return round(above), 0
    if kind == 'above-cap':
        return round(above), offset(font, 'Odieresis', 'uni0308')[1]
    if kind == 'dot-cap':
        # the dot's top level with the tops of the capital dieresis (Ö, Ü)
        top = bounds(font, 'uni0308')[3] + offset(font, 'Odieresis', 'uni0308')[1]
        return round(above), round(top - bounds(font, mark)[3])
    # cedilla: ç sits it this far right of the centred position; s and S are as symmetric as c
    cx, _ = offset(font, 'ccedilla', 'uni0327')
    shift = cx - (centre(font, 'c') - centre(font, mark))
    y = offset(font, 'Ccedilla', 'uni0327')[1] if kind == 'cedilla-cap' else 0
    return round(above + shift), y


def flatten(font, name):
    """A composite glyph as a simple one (the subset keeps no components)."""
    pen = DecomposingRecordingPen(font.getGlyphSet())
    font.getGlyphSet()[name].draw(pen)
    tt = TTGlyphPen(None)
    pen.replay(tt)
    return tt.glyph()


def build(style, weight):
    font = TTFont(os.path.join(FONTS, f'Fredoka-{style}.ttf'))
    glyf, hmtx = font['glyf'], font['hmtx']
    order = font.getGlyphOrder()
    for code, (name, base, mark, kind) in LETTERS.items():
        x, y = placement(font, base, mark, kind)
        g = Glyph()
        g.numberOfContours = -1
        g.components = []
        for gname, gx, gy in ((base, 0, 0), (mark, x, y)):
            c = GlyphComponent()
            c.glyphName, c.x, c.y, c.flags = gname, gx, gy, 0
            g.components.append(c)
        g.components[0].flags = 0x0200  # USE_MY_METRICS: the letter keeps its base's spacing
        order.append(name)
        glyf.glyphOrder = order
        glyf[name] = g
        hmtx[name] = hmtx[base]
        for table in font['cmap'].tables:
            if table.isUnicode():
                table.cmap[code] = name
    font.setGlyphOrder(order)
    for code, (name, *_rest) in LETTERS.items():
        glyf[name] = flatten(font, name)
        glyf[name].recalcBounds(glyf)
        hmtx[name] = (hmtx[name][0], glyf[name].xMin)

    opts = Options()
    opts.name_IDs = []
    opts.layout_features = []
    opts.notdef_outline = True
    opts.glyph_names = True
    sub = Subsetter(opts)
    sub.populate(unicodes=list(LETTERS))
    sub.subset(font)

    name = font['name']
    name.names = []
    full = f'{FAMILY} {style}'
    ps = f'AyvagoFredokaTR-{style}'
    for nid, value in ((0, 'Copyright 2016 The Fredoka Project Authors (https://github.com/hafontia/Fredoka-One). '
                           'Modified 2026 for Ayvago: the Turkish letters g, G and s, S with breve and cedilla, '
                           'and I with dot above, composed from Fredoka\'s own glyphs.'),
                       (1, FAMILY), (2, 'Regular'), (3, f'{ps};1.000'), (4, full),
                       (5, 'Version 1.000'), (6, ps), (16, FAMILY), (17, style),
                       (13, 'This Font Software is licensed under the SIL Open Font License, Version 1.1.'),
                       (14, 'https://openfontlicense.org')):
        name.setName(value, nid, 3, 1, 0x409)
    font['OS/2'].usWeightClass = weight

    ttf = os.path.join(FONTS, f'{ps}.ttf')
    font.flavor = None
    font.save(ttf)
    font.flavor = 'woff'
    woff = os.path.join(WEB, f'ayvago-fredoka-tr-{weight}.woff')
    font.save(woff)

    check = TTFont(ttf).getBestCmap()
    have = ''.join(chr(c) for c in sorted(check))
    print(f'{full}: {have} -> {os.path.relpath(ttf, ROOT)} ({os.path.getsize(ttf)} B), '
          f'{os.path.relpath(woff, ROOT)} ({os.path.getsize(woff)} B)')
    base = TTFont(os.path.join(FONTS, f'Fredoka-{style}.ttf')).getBestCmap()
    missing = ''.join(c for c in TURKISH if ord(c) not in base and ord(c) not in check)
    assert not missing, f'still missing: {missing}'


if __name__ == '__main__':
    for style, weight in WEIGHTS:
        build(style, weight)
