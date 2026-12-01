# Uso: python3 textpath.py fuente.woff "Texto" tamaño tracking  -> JSON {d, width}
import sys, json
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
font = TTFont(sys.argv[1]); text = sys.argv[2]; size = float(sys.argv[3]); track = float(sys.argv[4]) if len(sys.argv) > 4 else 0
upm = font['head'].unitsPerEm; s = size / upm
cmap = font.getBestCmap(); gs = font.getGlyphSet(); hmtx = font['hmtx']
# kerning simple (tabla kern si existe; GPOS se ignora)
x = 0; parts = []
for ch in text:
    gn = cmap.get(ord(ch))
    if gn is None: continue
    pen = SVGPathPen(gs, lambda v: f"{v:.1f}".rstrip('0').rstrip('.'))
    tp = TransformPen(pen, (s, 0, 0, -s, x, 0))
    gs[gn].draw(tp)
    parts.append(pen.getCommands())
    x += hmtx[gn][0] * s + track
print(json.dumps({"d": " ".join(parts), "width": x - track}))
