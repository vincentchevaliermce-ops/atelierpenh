"""The letter f of the big titles, redrawn (16 Dec 2026).
Bricolage Grotesque (SIL OFL) draws its f with a pinched hook that reads as a broken letter in very large sizes.
One glyph, same stem (152), same x-height (528) and bar as the t, at wdth 75 / wght 800. Run from the site root: writes fonts/ap-f.woff2 (the site only accepts its own font files, no data: fonts)."""
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.cu2quPen import Cu2QuPen
def draw(pen):
    L, C = pen.lineTo, pen.curveTo
    pen.moveTo((36, 0)); L((36, 406)); L((4, 406)); L((4, 528)); L((36, 528)); L((36, 538))
    C((36, 636), (92, 694), (192, 694)); C((224, 694), (252, 690), (272, 682)); L((272, 566))
    C((258, 570), (244, 572), (230, 572)); C((202, 572), (188, 562), (188, 538)); L((188, 528))
    L((258, 528)); L((258, 406)); L((188, 406)); L((188, 0)); pen.closePath()
fb = FontBuilder(1000, isTTF=True); fb.setupGlyphOrder(['.notdef', 'f']); fb.setupCharacterMap({0x66: 'f'})
g = {}
for n in ('.notdef', 'f'):
    p = TTGlyphPen(None)
    if n == 'f': draw(Cu2QuPen(p, .5, reverse_direction=False))
    g[n] = p.glyph()
fb.setupGlyf(g); fb.setupHorizontalMetrics({'.notdef': (282, 0), 'f': (276, 4)}); fb.setupHorizontalHeader(ascent=930, descent=-270)
fb.setupNameTable({'familyName': 'AP F', 'styleName': 'Regular', 'licenseDescription': 'SIL Open Font License 1.1'}); fb.setupOS2(sTypoAscender=930, sTypoDescender=-270, usWinAscent=930, usWinDescent=270); fb.setupPost()
fb.font.flavor = 'woff2'; fb.save('fonts/ap-f.woff2')
