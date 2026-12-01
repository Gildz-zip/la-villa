/* El recinto: ilustración isométrica de la finca (coordenadas = vista de satélite del grupo) */
(() => {
  const root = document.getElementById("recinto-canvas");
  const legend = document.getElementById("recinto-legend");
  if (!root) return;

  const C = 0.866, S = 0.5;
  const P = (x, y, z = 0) => [(x - y) * C, (x + y) * S - z];
  const f = (n) => Math.round(n * 10) / 10;
  const pts = (arr) => arr.map((p) => f(p[0]) + "," + f(p[1])).join(" ");
  const poly = (a3, cls, extra = "") => `<polygon points="${pts(a3.map((q) => P(...q)))}" class="${cls}" ${extra}/>`;
  const line = (a3, cls) => `<polyline points="${pts(a3.map((q) => P(...q)))}" class="${cls}"/>`;

  // Caja con las tres caras visibles (arriba, sur y este)
  function box(x0, y0, x1, y1, h, k = "") {
    return `<g class="il-solid">${poly([[x0, y1, 0], [x1, y1, 0], [x1, y1, h], [x0, y1, h]], "il-s")}${poly([[x1, y0, 0], [x1, y1, 0], [x1, y1, h], [x1, y0, h]], "il-e")}${poly([[x0, y0, h], [x1, y0, h], [x1, y1, h], [x0, y1, h]], "il-t " + k)}</g>`;
  }
  // Tejado a dos aguas con cumbrera este-oeste
  function roofX(x0, y0, x1, y1, h, r) {
    const ym = (y0 + y1) / 2;
    return `<g class="il-roof">${poly([[x0, y0, h], [x1, y0, h], [x1, ym, h + r], [x0, ym, h + r]], "il-rn")}${poly([[x0, y1, h], [x1, y1, h], [x1, ym, h + r], [x0, ym, h + r]], "il-rs-base")}${poly([[x0, y1, h], [x1, y1, h], [x1, ym, h + r], [x0, ym, h + r]], "il-rs")}${poly([[x1, y0, h], [x1, y1, h], [x1, ym, h + r]], "il-e")}</g>`;
  }
  // Ventana sobre la fachada sur (y fija) o este (x fija)
  const winS = (x, y, z, w = 8, h = 8) => poly([[x, y, z], [x + w, y, z], [x + w, y, z + h], [x, y, z + h]], "il-win");
  const winE = (x, y, z, w = 8, h = 8) => poly([[x, y, z], [x, y + w, z], [x, y + w, z + h], [x, y, z + h]], "il-win");

  const circle3 = (cx, cy, r, z = 0, n = 28) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos((i / n) * 2 * Math.PI), cy + r * Math.sin((i / n) * 2 * Math.PI), z]);

  // RNG con semilla para que los árboles salgan siempre igual
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

  function tree(x, y, s = 1) {
    const [bx, by] = P(x, y, 0), [tx, ty] = P(x, y, 12 * s);
    let g = `<line x1="${f(bx)}" y1="${f(by)}" x2="${f(tx)}" y2="${f(ty)}" class="il-trunk"/>`;
    const blobs = [[0, -4, 9], [-7, 1, 7], [7, 0, 7.5], [1, 4, 6.5]];
    g += `<g class="il-canopy">${blobs.map(([dx, dy, r]) => `<circle cx="${f(tx + dx * s)}" cy="${f(ty - 6 * s + dy * s)}" r="${f(r * s)}"/>`).join("")}</g>`;
    return `<ellipse cx="${f(bx)}" cy="${f(by)}" rx="${f(10 * s)}" ry="${f(5 * s)}" class="il-shadow"/>` + g;
  }

  /* ---------- piezas ---------- */
  const parts = {};

  parts.establos = () => {
    let g = box(255, 12, 448, 100, 18) + roofX(255, 12, 448, 100, 18, 12);
    for (let x = 270; x < 440; x += 32) g += winS(x, 100, 0, 14, 13).replace("il-win", "il-door");
    g += line([[175, 30, 0], [175, 100, 0], [240, 100, 0]], "il-fence");
    for (let y = 30; y <= 100; y += 14) g += line([[175, y, 0], [175, y, 7]], "il-fence");
    for (let x = 175; x <= 240; x += 13) g += line([[x, 100, 0], [x, 100, 7]], "il-fence");
    g += line([[175, 30, 7], [175, 100, 7], [240, 100, 7]], "il-fence");
    return g;
  };

  parts.futbol = () => {
    const x0 = 167, y0 = 118, x1 = 472, y1 = 265, xm = (x0 + x1) / 2, ym = (y0 + y1) / 2;
    let g = poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map((q) => [...q, 0]), "il-pitch");
    g += poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map((q) => [...q, 0]), "il-dotsfill");
    g += poly([[x0 + 8, y0 + 8, 0], [x1 - 8, y0 + 8, 0], [x1 - 8, y1 - 8, 0], [x0 + 8, y1 - 8, 0]], "il-mark");
    g += line([[xm, y0 + 8, 0], [xm, y1 - 8, 0]], "il-mark");
    g += `<polygon points="${pts(circle3(xm, ym, 22).map((q) => P(...q)))}" class="il-mark"/>`;
    [[x0 + 8, 1], [x1 - 8, -1]].forEach(([gx, d]) => {
      g += line([[gx, ym - 34, 0], [gx + 30 * d, ym - 34, 0], [gx + 30 * d, ym + 34, 0], [gx, ym + 34, 0]], "il-mark");
      g += line([[gx, ym - 12, 0], [gx, ym - 12, 9], [gx, ym + 12, 9], [gx, ym + 12, 0]], "il-goal");
      g += line([[gx, ym - 12, 9], [gx - 6 * d, ym - 12, 5], [gx - 6 * d, ym + 12, 5], [gx, ym + 12, 9]], "il-net");
    });
    return g;
  };

  parts.padel = () => {
    const x0 = 500, y0 = 142, x1 = 588, y1 = 260, ym = (y0 + y1) / 2;
    let g = poly([[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0]], "il-court");
    g += line([[x0 + 6, y0 + 6, 0], [x1 - 6, y0 + 6, 0], [x1 - 6, y1 - 6, 0], [x0 + 6, y1 - 6, 0], [x0 + 6, y0 + 6, 0]], "il-mark");
    g += line([[(x0 + x1) / 2, y0 + 26, 0], [(x0 + x1) / 2, y1 - 26, 0]], "il-mark");
    g += line([[x0, ym, 0], [x0, ym, 5], [x1, ym, 5], [x1, ym, 0]], "il-goal");
    // cristales y malla
    g += poly([[x0, y0, 0], [x1, y0, 0], [x1, y0, 14], [x0, y0, 14]], "il-glass");
    g += poly([[x0, y0, 0], [x0, y1, 0], [x0, y1, 14], [x0, y0, 14]], "il-glass");
    g += poly([[x1, y0, 0], [x1, y1, 0], [x1, y1, 14], [x1, y0, 14]], "il-glass");
    g += poly([[x0, y1, 0], [x1, y1, 0], [x1, y1, 14], [x0, y1, 14]], "il-glass");
    for (let y = y0; y <= y1; y += 20) g += line([[x1, y, 0], [x1, y, 14]], "il-post");
    for (let x = x0; x <= x1; x += 22) g += line([[x, y1, 0], [x, y1, 14]], "il-post");
    return g;
  };

  parts.casa = () => {
    let g = "";
    // cocina (norte)
    g += box(335, 265, 442, 318, 20) + roofX(335, 265, 442, 318, 20, 10);
    g += winE(442, 280, 6, 10, 8) + winE(442, 298, 6, 10, 8);
    // bloque de habitaciones (2 plantas)
    g += box(215, 318, 338, 440, 40) + roofX(215, 318, 338, 440, 40, 18);
    [228, 256, 284, 312].forEach((x) => { g += winS(x, 440, 8, 10, 10) + winS(x, 440, 26, 10, 9); });
    // salones (1 planta)
    g += box(338, 318, 442, 400, 22) + roofX(338, 318, 442, 400, 22, 11);
    g += winE(442, 334, 6, 14, 10) + winE(442, 362, 6, 14, 10);
    // porche
    g += poly([[338, 400, 0], [442, 400, 0], [442, 440, 0], [338, 440, 0]], "il-floor");
    [344, 391, 438].forEach((x) => (g += line([[x, 438, 0], [x, 438, 18]], "il-post il-post--thick")));
    g += poly([[338, 400, 22], [442, 400, 22], [442, 440, 18], [338, 440, 18]], "il-rs-base");
    g += poly([[338, 400, 22], [442, 400, 22], [442, 440, 18], [338, 440, 18]], "il-rs");
    g += poly([[442, 400, 22], [442, 440, 18], [442, 440, 16], [442, 400, 20]], "il-e");
    return g;
  };

  parts.terraza = () => {
    let g = poly([[230, 440, 0], [442, 440, 0], [442, 525, 0], [230, 525, 0]], "il-tiles");
    for (let x = 245; x < 442; x += 18) g += line([[x, 440, 0], [x, 525, 0]], "il-tile");
    for (let y = 452; y < 525; y += 14) g += line([[230, y, 0], [442, y, 0]], "il-tile");
    [[270, 470], [330, 495], [390, 468]].forEach(([x, y]) => {
      g += box(x - 9, y - 6, x + 9, y + 6, 5);
      g += line([[x, y, 5], [x, y, 20]], "il-post");
      g += `<polygon points="${pts(circle3(x, y, 13, 20, 10).map((q) => P(...q)))}" class="il-parasol"/>`;
    });
    return g;
  };

  const chillPts = [[468, 310], [500, 296], [540, 308], [575, 338], [612, 362], [650, 375], [654, 398], [630, 412], [590, 412], [548, 404], [512, 398], [474, 390], [460, 362], [458, 334]];
  parts.chill = () => {
    let g = poly(chillPts.map((q) => [...q, 0]), "il-grass") + poly(chillPts.map((q) => [...q, 0]), "il-dotsfill");
    [[488, 340], [508, 352], [528, 362], [600, 388], [622, 392]].forEach(([x, y]) => {
      g += poly([[x, y, 1], [x + 8, y, 1], [x + 8, y + 18, 3], [x, y + 18, 3]], "il-bed");
      g += poly([[x, y + 14, 3], [x + 8, y + 14, 3], [x + 8, y + 18, 8], [x, y + 18, 8]], "il-bed");
    });
    [[565, 372], [578, 380], [553, 382]].forEach(([x, y]) => (g += `<ellipse cx="${f(P(x, y, 3)[0])}" cy="${f(P(x, y, 3)[1])}" rx="6" ry="4" class="il-puff"/>`));
    g += line([[520, 330, 0], [520, 330, 22]], "il-post");
    g += `<polygon points="${pts(circle3(520, 330, 16, 22, 10).map((q) => P(...q)))}" class="il-parasol"/>`;
    return g;
  };

  parts.barbacoa = () => {
    let g = box(565, 316, 630, 346, 10);
    g += box(612, 318, 628, 332, 26);
    const [ex, ey] = P(590, 331, 10);
    g += `<ellipse cx="${f(ex)}" cy="${f(ey)}" rx="9" ry="3.4" class="il-ember"/>`;
    for (let i = -2; i <= 2; i++) g += `<line x1="${f(ex - 8)}" y1="${f(ey + i * 1.4)}" x2="${f(ex + 8)}" y2="${f(ey + i * 1.4)}" class="il-grill"/>`;
    const [sx, sy] = P(620, 325, 26);
    [0, 1, 2].forEach((i) => (g += `<path class="il-smoke" style="animation-delay:${i * 1}s" d="M${f(sx)} ${f(sy)} c-6 -10 6 -16 0 -26 s6 -16 0 -26"/>`));
    return g;
  };

  const poolPts = [[502, 428], [525, 421], [552, 424], [578, 434], [596, 452], [603, 476], [602, 502], [594, 528], [576, 548], [556, 554], [538, 550], [526, 534], [516, 514], [505, 498], [495, 476], [492, 452]];
  parts.piscina = () => {
    let g = poly(poolPts.map((q) => [...q, 0]), "il-coping", 'stroke-linejoin="round"');
    const inner = poolPts.map(([x, y]) => [550 + (x - 550) * 0.9, 490 + (y - 490) * 0.9, 0]);
    g += poly(inner, "il-water");
    for (let i = 0; i < 6; i++) {
      const y = 448 + i * 16;
      g += `<polyline class="il-wave" points="${pts([[514, y, 0], [540, y + 4, 0], [566, y, 0], [590, y + 4, 0]].map((q) => P(...q)))}"/>`;
    }
    const [rx, ry] = P(540, 470, 0);
    g += `<line x1="${f(rx - 26)}" y1="${f(ry)}" x2="${f(rx + 26)}" y2="${f(ry)}" class="il-glint"/>`;
    // rocas de la cascada (esquina noreste) y cortina de agua
    g += `<g class="il-rocks">${box(592, 412, 608, 428, 30)}${box(604, 426, 616, 446, 22)}${box(580, 414, 592, 426, 18)}${box(608, 446, 618, 462, 12)}</g>`;
    const top = [[590, 428, 26], [602, 432, 26]], bot = [[582, 446, 0], [596, 450, 0]];
    g += `<polygon class="il-curtain" points="${pts([top[0], top[1], bot[1], bot[0]].map((q) => P(...q)))}"/>`;
    [0, 0.33, 0.66, 1].forEach((t, i) => {
      const a = P(top[0][0] + (top[1][0] - top[0][0]) * t, top[0][1] + (top[1][1] - top[0][1]) * t, 26);
      const b = P(bot[0][0] + (bot[1][0] - bot[0][0]) * t, bot[0][1] + (bot[1][1] - bot[0][1]) * t, 0);
      g += `<line class="il-fall" style="animation-delay:${i * 0.12}s" x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}"/>`;
    });
    const [spx, spy] = P(588, 450, 0);
    g += `<ellipse cx="${f(spx)}" cy="${f(spy)}" rx="13" ry="4.5" class="il-splash"/><ellipse cx="${f(spx)}" cy="${f(spy)}" rx="22" ry="7" class="il-splash il-splash--2"/>`;
    return g;
  };

  /* ---------- etiquetas (clave, ancla 3D, desplazamiento en pantalla, foto) ---------- */
  const LABELS = [
    { k: "establos", t: "Establos", a: [352, 56, 32], d: [0, -62] },
    { k: "futbol", t: "Campo de fútbol", a: [300, 170, 0], d: [-150, -50] },
    { k: "padel", t: "Pádel", a: [544, 160, 16], d: [70, -54], photo: "9a0de32d-6548-4845-86c5-e2e7034adea2" },
    { k: "casa", t: "La masía", a: [276, 379, 58], d: [-120, -84], photo: "a362e40b-6c78-47e0-9487-24d499d6f222" },
    { k: "terraza", t: "Terraza", a: [300, 500, 0], d: [-140, 46], photo: "a362e40b-6c78-47e0-9487-24d499d6f222" },
    { k: "porche", t: "Porche cubierto", a: [390, 420, 20], d: [-26, 110], photo: "062e0d9d-9444-4e17-a995-1274d025ae84", target: "casa" },
    { k: "chill", t: "Zona chill", a: [612, 392, 4], d: [130, 6], photo: "ee509ccf-831b-4cbe-8168-60d571d706e8" },
    { k: "barbacoa", t: "Barbacoa", a: [620, 325, 28], d: [120, -56] },
    { k: "piscina", t: "Piscina con cascada", a: [560, 500, 0], d: [130, 70], photo: "825b58d4-b2c1-42f7-98b3-56d6824e99ca" },
  ];
  LABELS[1].photo = "290a618e-5b0a-4ed3-9880-10d910a8b2f8";

  /* ---------- composición ---------- */
  function build() {
    const VB = mq.matches ? [-350, -90, 900, 720] : [-440, -110, 1060, 780];
    let s = `<svg viewBox="${VB.join(" ")}" class="il-svg" role="img" aria-label="Ilustración de la finca Masia del Rey con la masía, la piscina con cascada, el pádel, el campo de fútbol, los establos, la zona chill y la barbacoa">
    <defs>
      <radialGradient id="il-fade" cx="50%" cy="50%" r="50%"><stop offset=".55" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>
      <mask id="il-mask"><ellipse cx="40" cy="380" rx="560" ry="330" fill="url(#il-fade)"/></mask>
      <pattern id="il-dots" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".9" fill="rgba(214,201,181,.35)"/></pattern>
      <radialGradient id="il-vfade" cx=".5" cy=".12" r=".62"><stop offset=".45" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>
      <mask id="il-skymask"><rect x="${VB[0]}" y="${VB[1]}" width="${VB[2]}" height="${VB[3]}" fill="url(#il-vfade)"/></mask>
      <pattern id="il-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><line x1="0" y1="0" x2="0" y2="6" stroke="rgba(214,201,181,.28)" stroke-width="1.2"/></pattern>
    </defs>`;
    // sol y montañas
    s += `<g class="il-sky" mask="url(#il-skymask)"><circle class="il-sun" cx="300" cy="-10" r="92"/>`;
    const ridge = (y0, amp, seedv, cls) => {
      seed = seedv; const p = [];
      for (let x = VB[0] - 20; x <= VB[0] + VB[2] + 40; x += 34) p.push([x, f(y0 - rnd() * amp - Math.sin(x / 140) * amp * 0.5)]);
      const top = p.map((q) => q.join(" ")).join(" L");
      return `<path d="M${top} L${VB[0] + VB[2] + 40} ${VB[1] + VB[3]} L${VB[0] - 20} ${VB[1] + VB[3]} Z" class="${cls}"/><path d="M${top}" class="il-ridge ${cls}-r"/>`;
    };
    s += ridge(60, 70, 11, "il-mtn il-mtn--far") + ridge(110, 55, 29, "il-mtn il-mtn--mid") + ridge(150, 40, 3, "il-mtn il-mtn--near");
    s += `</g>`;
    // suelo con curvas de nivel
    s += `<g mask="url(#il-mask)"><polygon points="${pts([[-120, -40], [820, -40], [820, 680], [-120, 680]].map((q) => P(q[0], q[1], 0)))}" class="il-ground"/>`;
    for (let i = 1; i <= 7; i++) {
      seed = 100 + i;
      const ring = Array.from({ length: 40 }, (_, j) => {
        const a = (j / 40) * Math.PI * 2, r = 120 + i * 62 + (rnd() - 0.5) * 18;
        return [400 + Math.cos(a) * r * 1.15, 380 + Math.sin(a) * r, 0];
      });
      s += `<polygon points="${pts(ring.map((q) => P(...q)))}" class="il-contour"/>`;
    }
    // caminos
    s += line([[-60, 412, 0], [60, 398, 0], [140, 380, 0], [215, 384, 0]], "il-road");
    s += line([[482, -40, 0], [480, 80, 0], [486, 200, 0], [470, 262, 0], [442, 292, 0]], "il-road");
    s += `</g>`;

    // árboles (detrás / delante)
    const trees = [];
    seed = 42;
    const zones = [[20, 140, 20, 300], [60, 160, 320, 560], [180, 230, 540, 620], [650, 760, 120, 330], [640, 760, 430, 600], [500, 600, 20, 120], [100, 240, 0, 110], [690, 780, 340, 420]];
    zones.forEach(([xa, xb, ya, yb]) => { for (let i = 0; i < 4; i++) trees.push([xa + rnd() * (xb - xa), ya + rnd() * (yb - ya), 0.8 + rnd() * 0.5]); });
    trees.push([420, 300, 0.9], [470, 430, 1], [455, 525, 1.1], [620, 440, 0.9]);
    trees.sort((a, b) => a[0] + a[1] - (b[0] + b[1]));
    const behind = trees.filter((t) => t[0] + t[1] < 560), front = trees.filter((t) => t[0] + t[1] >= 560);

    const grp = (k, inner) => `<g class="il-part" data-k="${k}">${inner}</g>`;
    s += `<g class="il-trees">${behind.map((t) => tree(...t)).join("")}</g>`;
    s += grp("establos", parts.establos());
    s += grp("futbol", parts.futbol());
    s += grp("padel", parts.padel());
    s += grp("barbacoa", parts.barbacoa());
    s += grp("chill", parts.chill());
    s += grp("casa", parts.casa());
    s += grp("terraza", parts.terraza());
    s += grp("piscina", parts.piscina());
    s += `<g class="il-trees">${front.map((t) => tree(...t)).join("")}</g>`;

    // etiquetas
    s += `<g class="il-labels">`;
    LABELS.forEach((l) => {
      const [ax, ay] = P(...l.a), lx = ax + l.d[0], ly = ay + l.d[1];
      const w = l.t.length * 8.4 + 22;
      const bx = l.d[0] < -10 ? lx - w : l.d[0] > 10 ? lx : lx - w / 2;
      s += `<g class="il-lbl" data-k="${l.target || l.k}" data-photo="${l.photo || ""}" tabindex="0" role="button" aria-label="${l.t}">
        <polyline points="${f(ax)},${f(ay)} ${f(lx)},${f(ly)}" class="il-lead"/><circle cx="${f(ax)}" cy="${f(ay)}" r="3" class="il-pin"/>
        <rect x="${f(bx)}" y="${f(ly - 13)}" width="${f(w)}" height="26" class="il-tag"/>
        <text x="${f(bx + w / 2)}" y="${f(ly + 5)}" text-anchor="middle" class="il-txt">${l.t.toUpperCase()}</text></g>`;
    });
    s += `</g></svg>`;
    root.innerHTML = s;

    // leyenda (se usa en móvil)
    legend.innerHTML = LABELS.map((l) => `<li><button data-k="${l.target || l.k}" data-photo="${l.photo || ""}">${l.t}</button></li>`).join("");
  }

  const mq = matchMedia("(max-width: 640px)");
  build();
  mq.addEventListener ? mq.addEventListener("change", build) : mq.addListener(build);

  /* ---------- interacción: resaltar y abrir foto ---------- */
  const hot = (k) => root.querySelectorAll(".il-part, .il-lbl").forEach((el) => el.classList.toggle("is-hot", !!k && el.dataset.k === k));
  const onEnter = (e) => { const t = e.target.closest("[data-k]"); hot(t ? t.dataset.k : null); };
  [root, legend].forEach((el) => {
    el.addEventListener("mouseover", onEnter);
    el.addEventListener("focusin", onEnter);
    el.addEventListener("mouseleave", () => hot(null));
    el.addEventListener("click", (e) => {
      const t = e.target.closest("[data-k]");
      if (!t) return;
      hot(t.dataset.k);
      const lbl = t.dataset.photo !== undefined ? t : root.querySelector(`.il-lbl[data-k="${t.dataset.k}"]`);
      const ph = lbl && lbl.dataset.photo;
      if (ph && window.Lightbox) window.Lightbox.openById(ph);
    });
  });
  root.addEventListener("keydown", (e) => {
    const t = e.target.closest(".il-lbl");
    if (t && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); t.click(); }
  });
})();
