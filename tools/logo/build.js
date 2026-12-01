const fs = require('fs');
const { F, layout } = require('./lib');
const r1 = (v) => Math.round(v * 10) / 10;

/* ---------- espinas: curva central con grosor que se afila ---------- */
function bez(P, t) {
  const u = 1 - t;
  return [0, 1].map((k) => u*u*u*P[0][k] + 3*u*u*t*P[1][k] + 3*u*t*t*P[2][k] + t*t*t*P[3][k]);
}
function thorn(P, w0, { n = 48, pow = 1.15, bulge = 0.35, both = false } = {}) {
  const L = [], R = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, a = bez(P, Math.max(0, t - 0.002)), b = bez(P, Math.min(1, t + 0.002));
    let dx = b[0] - a[0], dy = b[1] - a[1]; const m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m;
    const c = bez(P, t);
    let w = both ? w0 * Math.pow(Math.sin(Math.PI * t), 0.9) : w0 * Math.pow(1 - t, pow) * (1 + bulge * Math.sin(Math.PI * t));
    w /= 2;
    L.push([c[0] - dy * w, c[1] + dx * w]); R.push([c[0] + dy * w, c[1] - dx * w]);
  }
  const pts = L.concat(R.reverse());
  return 'M' + pts.map((p) => r1(p[0]) + ' ' + r1(p[1])).join('L') + 'Z';
}
const mirror = (P) => P.map(([x, y]) => [-x, y]);

/* ---------- emblema: corona neotribal ---------- */
function crown() {
  const parts = [];
  const add = (P, w, o) => { parts.push(thorn(P, w, o)); parts.push(thorn(mirror(P), w, o)); };
  // espina central (arriba y abajo)
  parts.push(thorn([[0, 24], [0, -120], [0, -250], [0, -360]], 40, { pow: 1.3, bulge: 0.15 }));
  parts.push(thorn([[0, -24], [0, 100], [0, 200], [0, 290]], 34, { pow: 1.3, bulge: 0.1 }));
  parts.push('M0 -74L30 -12L0 50L-30 -12Z');
  // puntas interiores de la corona
  add([[8, -40], [70, -120], [150, -170], [118, -300]], 30, { bulge: 0.5 });
  // puntas exteriores de la corona
  add([[16, -26], [150, -58], [300, -110], [292, -250]], 26, { bulge: 0.55 });
  // gran espina horizontal que enmarca el texto
  add([[18, 6], [240, 44], [540, -6], [712, -112]], 24, { pow: 1.0, bulge: 0.6 });
  // gancho inferior
  add([[14, 36], [80, 150], [260, 190], [370, 120]], 22, { bulge: 0.5 });
  // espina inferior larga
  add([[10, 60], [60, 190], [150, 260], [130, 330]], 16, { bulge: 0.5 });
  // detalles finos
  add([[30, -60], [80, -80], [120, -70], [170, -112]], 10, { bulge: 0.3 });
  add([[40, 20], [120, 70], [200, 70], [250, 40]], 9, { bulge: 0.3 });
  return parts;
}

function crownMark() {
  const parts = [];
  const add = (P, w, o) => { parts.push(thorn(P, w, o)); parts.push(thorn(mirror(P), w, o)); };
  parts.push(thorn([[0, -20], [0, -140], [0, -240], [0, -350]], 76, { pow: 1.25, bulge: 0.15 }));
  parts.push(thorn([[0, 10], [0, 90], [0, 170], [0, 250]], 62, { pow: 1.25, bulge: 0.1 }));
  add([[10, -40], [80, -120], [170, -175], [132, -310]], 58, { bulge: 0.45 });
  add([[18, -26], [160, -62], [310, -112], [300, -262]], 50, { bulge: 0.5 });
  add([[18, 6], [170, 34], [320, 4], [404, -66]], 44, { bulge: 0.5 });
  add([[14, 36], [70, 130], [190, 168], [262, 114]], 40, { bulge: 0.45 });
  return parts;
}
function markSVG({ id = 'lvm', bg = null, pad = 40 } = {}) {
  const x0 = -420 - pad, y0 = -360 - pad, w = 840 + pad * 2, h = 620 + pad * 2;
  const side = Math.max(w, h);
  const vb = bg ? `${-side / 2} ${-side / 2 - 50} ${side} ${side}` : `${x0} ${y0} ${w} ${h}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" role="img" aria-label="La Villa">
  <defs><linearGradient id="${id}-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".3" stop-color="#b9c0c3"/><stop offset=".47" stop-color="#3a3f42"/><stop offset=".55" stop-color="#e6f7f5"/><stop offset=".8" stop-color="#9fbfbd"/><stop offset="1" stop-color="#ffffff"/></linearGradient></defs>
  ${bg ? `<rect x="${-side / 2}" y="${-side / 2 - 50}" width="${side}" height="${side}" fill="${bg}"/>` : ''}
  <g fill="url(#${id}-g)">${crownMark().map((d) => `<path d="${d}"/>`).join('')}</g>
  <path d="M0 -150L38 -96L0 -42L-38 -96Z" fill="#22f0e3" stroke="#000" stroke-width="10"/>
</svg>`;
}

/* ---------- letras propias: LA VILLA ---------- */
const H = 300, S = 92;
function glyphL(x) {
  const W = 236;
  return { w: W + 40, d: `M${x} ${-H - 46}L${x + S} ${-H}L${x + S} ${-104}L${x + W - 50} ${-104}L${x + W + 54} 0L${x} 0Z` };
}
function glyphI(x) { return { w: S, d: `M${x} ${-H - 46}L${x + S} ${-H}L${x + S} 0L${x} 0Z` }; }
function glyphA(x) {
  const Wa = 384, cx = x + Wa / 2, sd = 96, top = 30, B = 38, bar = 62;
  const slope = (cx - top - x) / H; // dx por unidad de altura
  const inner = (h) => x + sd + slope * h;
  const innerR = (h) => x + Wa - sd - slope * h;
  const apexH = (cx - x - sd) / slope; // altura a la que se juntan los bordes interiores
  const outer = `M${x} 0L${cx - top} ${-H}L${cx} ${-H - 96}L${cx + top} ${-H}L${x + Wa} 0L${x + Wa - sd} 0L${r1(innerR(B))} ${-B}L${r1(inner(B))} ${-B}L${x + sd} 0Z`;
  const h1 = B + bar, h2 = Math.min(apexH, H) - 4;
  const counter = `M${r1(inner(h1))} ${-h1}L${r1(innerR(h1))} ${-h1}L${cx} ${r1(-apexH)}Z`;
  return { w: Wa, d: outer + counter };
}
function glyphV(x0) {
  const Wv = 372, x = x0 + 30, cx = x + Wv / 2, sd = 98, bot = 30;
  const slope = (cx - bot - x) / H;
  const t = (cx - x - sd) / slope; // altura desde arriba donde se juntan los interiores
  const d = `M${x - 34} ${-H - 50}L${x + sd} ${-H}L${cx} ${r1(-H + t)}L${x + Wv - sd} ${-H}L${x + Wv + 34} ${-H - 50}L${cx + bot} 0L${cx} 96L${cx - bot} 0Z`;
  return { w: Wv + 60, d };
}
function wordmark() {
  const gap = 30, space = 96; let x = 0; const ds = [];
  const seq = [['L'], ['A'], [' '], ['V'], ['I'], ['L'], ['L'], ['A']];
  const fn = { L: glyphL, A: glyphA, V: glyphV, I: glyphI };
  for (const [c] of seq) {
    if (c === ' ') { x += space; continue; }
    const g = fn[c](x); ds.push(g.d); x += g.w + gap;
  }
  return { d: ds.join(''), width: x - gap };
}

/* ---------- subtítulo ---------- */
const { execSync } = require('child_process');
const textPath = (font, text, size, track = 0) => JSON.parse(execSync(`python3 textpath.py node_modules/@fontsource/${font} ${JSON.stringify(text)} ${size} ${track}`).toString());

function build({ id = 'lv', subFont = 'grenze-gotisch/files/grenze-gotisch-latin-900-normal.woff', subSize = 196, subMode = 'aqua', subDy = 104, stroke = 12 } = {}) {
  const wm = wordmark();
  const WS = 0.62;                       // escala del logotipo
  const CS = 1.22;                       // escala de la corona
  const sub = textPath(subFont, 'Masia del Rey', subSize, 4);
  const VB_W = 1800, VB_H = 960, cx = VB_W / 2, cy = 480;
  const wmW = wm.width * WS, wmX = cx - wmW / 2, wmY = cy + (H * WS) / 2;
  const subX = cx - sub.width / 2 + 30, subY = wmY + subDy;
  const defs = `
  <defs>
    <linearGradient id="${id}-g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset=".2" stop-color="#c9cfd2"/>
      <stop offset=".4" stop-color="#6a7275"/>
      <stop offset=".48" stop-color="#202426"/>
      <stop offset=".54" stop-color="#e6f7f5"/>
      <stop offset=".7" stop-color="#8fb3b1"/>
      <stop offset=".88" stop-color="#eef2f2"/>
      <stop offset="1" stop-color="#ffffff"/>
    </linearGradient>
    <filter id="${id}-bevel" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
      <feGaussianBlur in="SourceAlpha" stdDeviation="2.6" result="b"/>
      <feSpecularLighting in="b" surfaceScale="5" specularConstant="1.05" specularExponent="22" lighting-color="#ffffff" result="s">
        <feDistantLight azimuth="235" elevation="50"/>
      </feSpecularLighting>
      <feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/>
      <feComposite in="SourceGraphic" in2="s2" operator="arithmetic" k1="0" k2="1" k3=".8" k4="0"/>
    </filter>
    <filter id="${id}-shadow" x="-10%" y="-20%" width="120%" height="150%" color-interpolation-filters="sRGB">
      <feGaussianBlur in="SourceAlpha" stdDeviation="2" result="b"/>
      <feSpecularLighting in="b" surfaceScale="4" specularConstant="1" specularExponent="24" lighting-color="#fff" result="s"><feDistantLight azimuth="235" elevation="52"/></feSpecularLighting>
      <feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/>
      <feComposite in="SourceGraphic" in2="s2" operator="arithmetic" k1="0" k2="1" k3=".7" k4="0" result="lit"/>
      <feDropShadow in="lit" dx="0" dy="8" stdDeviation="6" flood-color="#000" flood-opacity=".85"/>
    </filter>
  </defs>`;
  const crownG = `<g class="lv-crown" style="transform-origin:${cx}px ${cy}px"><g transform="translate(${cx} ${cy}) scale(${CS})" fill="url(#${id}-g)" filter="url(#${id}-bevel)">${crown().map((d) => `<path d="${d}"/>`).join('')}</g>
  <path class="lv-gem" transform="translate(${cx} ${cy}) scale(${CS})" d="M0 -148L22 -112L0 -76L-22 -112Z" fill="#22f0e3"/></g>`;
  const wmG = `<path class="lv-word" transform="translate(${r1(wmX)} ${r1(wmY)}) scale(${WS})" d="${wm.d}" fill="#e9e0d0" fill-rule="evenodd" stroke="#000" stroke-width="14" stroke-linejoin="miter" paint-order="stroke"/>`;
  const subG = `<g class="lv-sub" transform="rotate(-5 ${cx} ${subY})"><path transform="translate(${r1(subX)} ${r1(subY)})" d="${sub.d}" ${subMode === 'chrome' ? `fill="url(#${id}-g)" filter="url(#${id}-shadow)"` : `fill="#22f0e3"`} ${stroke ? `stroke="#000" stroke-width="${stroke}" stroke-linejoin="round" paint-order="stroke"` : ''}/></g>`;
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VB_W} ${VB_H}" role="img" aria-label="La Villa, Masia del Rey">${defs}${crownG}${wmG}${subG}</svg>`, wm, sub };
}
const variants = {
  v1: { subFont: 'unifrakturcook/files/unifrakturcook-latin-700-normal.woff', subSize: 236, subMode: 'chrome', subDy: 118, stroke: 0 },
  v2: { subFont: 'grenze-gotisch/files/grenze-gotisch-latin-900-normal.woff', subSize: 150, subMode: 'aqua', subDy: 190, stroke: 0 },
  v3: { subFont: 'unifrakturcook/files/unifrakturcook-latin-700-normal.woff', subSize: 236, subMode: 'aqua', subDy: 118, stroke: 7 },
  v4: { subFont: 'unifrakturmaguntia/files/unifrakturmaguntia-latin-400-normal.woff', subSize: 250, subMode: 'chrome', subDy: 118, stroke: 0 },
};
let sheet = '';
for (const [k, v] of Object.entries(variants)) { const b = build({ id: k, ...v }); fs.writeFileSync(`logo-${k}.svg`, b.svg); sheet += `<div style="display:inline-block;width:49%;position:relative"><b style="position:absolute;color:#888;font:14px sans-serif">${k}</b>${b.svg}</div>`; }
fs.writeFileSync('sheet.html', sheet);
const { svg, wm, sub } = build({ id: 'lv', ...variants.v3, subSize: 224, subDy: 128 });
fs.writeFileSync('logo.svg', svg);
fs.writeFileSync('mark.svg', markSVG());
fs.writeFileSync('favicon.svg', markSVG({ id: 'fav', bg: '#000', pad: 60 }));
console.log('wordmark', wm.width, 'sub', sub.width, 'bytes', svg.length);
