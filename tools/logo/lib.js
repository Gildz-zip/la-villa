const ot = require('opentype.js'), fs = require('fs');
exports.F = (p) => ot.parse(fs.readFileSync(__dirname + '/node_modules/@fontsource/' + p).buffer);
// Maqueta manual (sin GSUB): devuelve [{ch, path, x, adv}] y el path total
exports.layout = (font, text, x, y, size, track = 0) => {
  const scale = size / font.unitsPerEm; let cx = x; const glyphs = [];
  const gs = [...text].map((c) => font.charToGlyph(c));
  gs.forEach((g, i) => {
    const p = g.getPath(cx, y, size);
    glyphs.push({ ch: text[i], g, path: p, x: cx, adv: g.advanceWidth * scale, bbox: p.getBoundingBox() });
    let k = 0; if (i < gs.length - 1) k = font.getKerningValue(g, gs[i + 1]) * scale;
    cx += g.advanceWidth * scale + k + track;
  });
  return { glyphs, width: cx - x - track, d: glyphs.map((q) => q.path.toPathData(2)).join(' ') };
};
