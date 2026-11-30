/* Planos estimados: planta baja, planta alta y exterior (SVG interactivo) */
(() => {
  const V = window.VILLA;
  const roomById = Object.fromEntries(V.habitaciones.map((h) => [h.id, h]));
  const dorm = (id) => ({ kind: "room", dorm: id, name: roomById[id].nombre, photos: [roomById[id].foto] });

  const FLOORS = {
    baja: {
      label: "Planta baja",
      def: "gransalon",
      outline: [[60, 60, 420, 480], [480, 160, 440, 260]],
      items: [
        { id: "cocina", name: "Cocina", r: [60, 60, 170, 180], photos: ["212823ce-1d27-41d9-91bd-ce09ed047cdb"], txt: "Cocina completa con fogones de gas, horno y campana. Paredes de azulejo verde." },
        { id: "comedor", name: "Comedor", r: [230, 60, 250, 180], photos: ["3c004db2-65e2-436c-81da-9d8926d11e0f"], txt: "Mesa larga de madera entre muros de piedra. Da para comer muchos a la vez." },
        { id: "d1", r: [60, 240, 170, 150], bath: [60, 240, 56, 64], ...dorm("d1") },
        { id: "hall", name: "Escalera", r: [230, 240, 110, 150], kind: "stair", txt: "Recibidor y escalera a la planta alta." },
        { id: "billar", name: "Billar", r: [340, 240, 140, 150], photos: ["f3068246-88a1-45e3-8895-b40905c30e8e"], txt: "Segundo comedor con mesa de billar y sillas de mimbre." },
        { id: "d2", r: [60, 390, 170, 150], bath: [60, 476, 56, 64], ...dorm("d2") },
        { id: "aseo", name: "Aseo", r: [230, 390, 80, 70], kind: "bath", txt: "Aseo común de la planta baja." },
        { id: "entrada", name: "Entrada", r: [230, 460, 80, 80], kind: "hall", txt: "Puerta principal, sale a la terraza delantera." },
        { id: "salon", name: "Salón", r: [310, 390, 170, 150], photos: ["c6ba5e07-7a5b-4c74-ae6a-1a606591ed9b"], txt: "Salón de piedra con sofás claros y vigas de madera." },
        { id: "gransalon", name: "Gran salón", r: [480, 160, 440, 260], photos: ["5d95cdf4-c2e1-4e22-8e31-d3cb7043d27c", "f3a39791-4363-4884-9938-f1c23bb8f1ae"], txt: "La nave: techo a dos aguas con vigas, ventanales al porche, futbolín y un sofá XXL. El sitio para juntarse todos.", glyph: "lounge" },
        { id: "porche", name: "Porche", r: [480, 420, 440, 100], kind: "porch", photos: ["062e0d9d-9444-4e17-a995-1274d025ae84", "1f3cadad-df70-484b-9f85-8d686ace0e05"], txt: "Porche cubierto con mesas y sofás de exterior, mirando a la terraza." },
      ],
    },
    alta: {
      label: "Planta alta",
      def: "d4",
      outline: [[60, 60, 420, 480]],
      items: [
        { id: "d3", r: [60, 60, 210, 200], bath: [200, 190, 70, 70], ...dorm("d3") },
        { id: "d4", r: [270, 60, 210, 200], bath: [270, 190, 70, 70], ...dorm("d4") },
        { id: "pasillo", name: "Distribuidor", r: [60, 260, 340, 80], kind: "stair", txt: "Pasillo que reparte las cuatro habitaciones de arriba, con la escalera." },
        { id: "banoalta", name: "Baño", r: [400, 260, 80, 80], kind: "bath", txt: "Baño común de la planta alta." },
        { id: "d5", r: [60, 340, 210, 200], bath: [200, 340, 70, 70], ...dorm("d5") },
        { id: "d6", r: [270, 340, 210, 200], bath: [270, 340, 70, 70], ...dorm("d6") },
        { id: "cubierta", name: "Cubierta de la nave", r: [480, 160, 440, 260], kind: "void", txt: "Aquí no hay planta alta: el gran salón ocupa toda la altura, con el techo de vigas a la vista." },
        { id: "cubporche", name: "Tejado del porche", r: [480, 420, 440, 100], kind: "void", txt: "Tejado del porche." },
      ],
    },
  };

  const EXT = {
    label: "Exterior",
    def: "piscina",
    items: [
      { id: "parking", name: "Parking", shape: "rect", r: [160, 96, 130, 70], kind: "parking", txt: "Aparcamiento dentro de la finca, al final del camino de tierra." },
      { id: "padel", name: "Pádel", shape: "rect", r: [56, 210, 76, 150], kind: "court", approx: true, photos: ["9a0de32d-6548-4845-86c5-e2e7034adea2", "4e5942e8-93ac-437e-a256-8f8277f867fe"], txt: "Pista de pádel nueva, con cristal y red. Su posición en el plano es aproximada." },
      { id: "masia", name: "Masía", shape: "rect", r: [320, 190, 120, 140], kind: "house", txt: "La masía de piedra, de dos plantas. Mira las pestañas de planta baja y alta.", go: "baja" },
      { id: "nave", name: "Nave", shape: "rect", r: [440, 222, 150, 80], kind: "house", txt: "La nave de una planta con el gran salón.", go: "baja", goId: "gransalon" },
      { id: "porchex", name: "Porche", shape: "rect", r: [440, 302, 150, 30], kind: "porch", photos: ["062e0d9d-9444-4e17-a995-1274d025ae84"], txt: "Porche cubierto delante del gran salón." },
      { id: "terraza", name: "Terraza", shape: "rect", r: [300, 330, 160, 70], kind: "tiles", photos: ["a362e40b-6c78-47e0-9487-24d499d6f222", "1f3cadad-df70-484b-9f85-8d686ace0e05"], txt: "Terraza enlosada delante de la masía, con mesas y sillones." },
      { id: "cesped", name: "Césped y tumbonas", shape: "path", d: "M612 170 C700 140 840 150 880 210 C920 270 900 400 840 430 C770 466 660 450 620 410 C590 380 580 330 596 290 C606 260 590 200 612 170 Z", kind: "grass", photos: ["ee509ccf-831b-4cbe-8168-60d571d706e8", "3afdc79a-9c50-4e06-b0ce-7cd5b9fcf947"], txt: "Césped con tumbonas, sombrillas y puffs alrededor de la piscina.", lbl: [760, 190] },
      { id: "piscina", name: "Piscina infinita", shape: "path", d: "M660 250 C690 222 770 214 812 240 C846 262 850 320 826 352 C800 384 730 392 690 372 C662 358 676 330 662 312 C646 292 640 268 660 250 Z", kind: "water", photos: ["825b58d4-b2c1-42f7-98b3-56d6824e99ca", "8b4ecf12-c2ee-4fe1-85fd-aca67e856ef6", "6f2ae339-2119-455f-8428-781c8f1fc768"], txt: "Piscina infinita con rocas y una zona de playa para entrar andando. El borde desborda hacia el valle.", lbl: [748, 305] },
      { id: "barbacoa", name: "Barbacoa", shape: "rect", r: [612, 410, 64, 34], kind: "bbq", txt: "Zona de barbacoa junto a la piscina." },
      { id: "olivo", name: "Olivo", shape: "circle", c: [560, 150, 30], kind: "tree", photos: ["a22f75dc-3f30-47af-97c2-de63d96c2b4e"], txt: "Mesa de madera a la sombra del olivo." },
      { id: "futbol", name: "Fútbol 7", shape: "rect", r: [120, 420, 300, 150], kind: "pitch", approx: true, photos: ["290a618e-5b0a-4ed3-9880-10d910a8b2f8", "ffc67724-52dc-466d-96ab-33c984ad528b"], txt: "Campo de fútbol 7 de césped, con porterías. Su posición en el plano es aproximada." },
      { id: "vistas", name: "Vistas al valle", shape: "arrow", p: [870, 470], kind: "view", photos: ["6932db69-2c1c-47aa-a0c3-69e508f93574", "82cc8815-ba66-40a3-a2d3-f931c49f50ba"], txt: "La casa está en lo alto del monte: hacia el sureste solo se ven montes y olivos." },
    ],
  };

  /* ---------------- dibujo ---------------- */
  const defs = `
    <defs>
      <pattern id="p-hatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="10" class="hatch-line"/></pattern>
      <pattern id="p-tiles" width="16" height="16" patternUnits="userSpaceOnUse">
        <rect width="16" height="16" class="tile-bg"/><path d="M16 0H0V16" class="tile-line"/></pattern>
      <pattern id="p-grass" width="14" height="14" patternUnits="userSpaceOnUse">
        <circle cx="3" cy="3" r="1.1" class="grass-dot"/><circle cx="10" cy="10" r="1.1" class="grass-dot"/></pattern>
      <pattern id="p-water" width="40" height="14" patternUnits="userSpaceOnUse">
        <rect width="40" height="14" class="water-bg"/><path d="M0 7 Q10 2 20 7 T40 7" class="water-line"/></pattern>
    </defs>`;

  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

  function label(x, y, name, size = 15) {
    return `<text x="${x}" y="${y}" class="pl-lbl" font-size="${size}" text-anchor="middle">${esc(name.toUpperCase())}</text>`;
  }

  function beds(x, y, w, h) {
    // dos camas de 150 y un sofá cama, centrados en la parte baja
    const bw = 34, bh = 46, gap = 12, total = bw * 2 + gap + 26;
    const x0 = x + w / 2 - total / 2, y0 = y + h - bh - 16;
    let s = "";
    [0, 1].forEach((k) => {
      const bx = x0 + k * (bw + gap);
      s += `<rect x="${bx}" y="${y0}" width="${bw}" height="${bh}" class="pl-furn"/><line x1="${bx + 3}" y1="${y0 + 10}" x2="${bx + bw - 3}" y2="${y0 + 10}" class="pl-furn-l"/>`;
    });
    const sx = x0 + 2 * (bw + gap) - gap + 10;
    s += `<rect x="${sx}" y="${y0 + 8}" width="16" height="38" class="pl-furn"/>`;
    return s;
  }

  function stairs(x, y, w, h) {
    let s = "";
    const n = 8, sw = Math.min(w, 90) * 0.7, sx = x + w / 2 - sw / 2, sh = Math.min(h - 40, 96);
    const y0 = y + h - sh - 12;
    for (let i = 0; i <= n; i++) s += `<line x1="${sx}" y1="${y0 + (i * sh) / n}" x2="${sx + sw}" y2="${y0 + (i * sh) / n}" class="pl-furn-l"/>`;
    s += `<rect x="${sx}" y="${y0}" width="${sw}" height="${sh}" class="pl-furn" fill="none"/>`;
    return s;
  }

  function lounge(x, y, w, h) {
    // sofá en L + futbolín + ventanales al sur
    return `
      <path d="M${x + 40} ${y + 70} h150 v26 h-124 v90 h-26 z" class="pl-furn"/>
      <rect x="${x + 280}" y="${y + 60}" width="90" height="46" class="pl-furn"/>
      <line x1="${x + 290}" y1="${y + 83}" x2="${x + 360}" y2="${y + 83}" class="pl-furn-l"/>
      <line x1="${x + 30}" y1="${y + h - 3}" x2="${x + w - 30}" y2="${y + h - 3}" class="pl-window"/>`;
  }

  function floorSVG(key) {
    const F = FLOORS[key];
    let s = `<svg viewBox="0 0 980 600" class="pl-svg" role="img" aria-label="Plano estimado, ${F.label}">${defs}`;
    s += `<g class="pl-items">`;
    F.items.forEach((it) => {
      const [x, y, w, h] = it.r;
      const cls = `pl-item k-${it.kind || "room"}${it.dorm ? " is-dorm" : ""}`;
      s += `<g class="${cls}" data-id="${it.id}" tabindex="0" role="button" aria-label="${esc(it.name)}">`;
      s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="pl-shape"/>`;
      if (it.bath) { const [bx, by, bw, bh] = it.bath; s += `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" class="pl-bath"/><text x="${bx + bw / 2}" y="${by + bh / 2 + 4}" class="pl-mini" text-anchor="middle">BAÑO</text>`; }
      if (it.dorm) s += beds(x, y, w, h);
      if (it.kind === "stair") s += stairs(x + (it.id === "pasillo" ? 140 : 0), y, it.id === "pasillo" ? 110 : w, h);
      if (it.glyph === "lounge") s += lounge(x, y, w, h);
      const big = w > 200 && h > 120;
      const ly = it.dorm ? y + 34 : it.kind === "stair" ? y + 24 : y + h / 2 + 5;
      s += label(x + w / 2 + (it.bath && it.bath[0] === x && it.dorm ? 22 : 0), ly, it.name, big ? 18 : w < 100 ? 11 : 14);
      if (it.dorm) {
        const n = roomById[it.dorm].people.length;
        s += `<text x="${x + w / 2}" y="${ly + 18}" class="pl-sub" text-anchor="middle">${n ? n + "/6 asignados" : "6 plazas"}</text>`;
      }
      s += `</g>`;
    });
    s += `</g>`;
    // muros exteriores
    F.outline.forEach(([x, y, w, h]) => (s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="pl-wall"/>`));
    // norte y nota
    s += compass(930, 60);
    s += `<text x="60" y="580" class="pl-note">${F.label.toUpperCase()}  /  ESTIMADO, SIN ESCALA</text>`;
    s += `</svg>`;
    return s;
  }

  function compass(x, y) {
    return `<g class="pl-compass" transform="translate(${x} ${y})" aria-hidden="true"><path d="M0 -26 L9 10 L0 4 L-9 10 Z"/><text y="30" text-anchor="middle">N</text></g>`;
  }

  function extSVG() {
    let s = `<svg viewBox="0 0 980 600" class="pl-svg" role="img" aria-label="Plano estimado del exterior">${defs}`;
    s += `<path d="M20 60 C120 20 820 10 950 60 C990 200 980 470 950 560 C700 600 200 600 30 570 C0 420 0 200 20 60 Z" class="pl-finca"/>`;
    s += `<path d="M0 132 C60 128 110 126 160 130" class="pl-road"/><path d="M290 130 C330 130 330 180 322 190" class="pl-road pl-road--thin"/>`;
    s += `<text x="28" y="118" class="pl-note">CAMINO DE TIERRA</text>`;
    s += `<g class="pl-items">`;
    EXT.items.forEach((it) => {
      s += `<g class="pl-item k-${it.kind}${it.approx ? " is-approx" : ""}" data-id="${it.id}" tabindex="0" role="button" aria-label="${esc(it.name)}">`;
      let cx, cy, fs = 13;
      if (it.shape === "rect") {
        const [x, y, w, h] = it.r;
        s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="pl-shape"/>`;
        if (it.kind === "pitch") s += `<line x1="${x + w / 2}" y1="${y}" x2="${x + w / 2}" y2="${y + h}" class="pl-field"/><circle cx="${x + w / 2}" cy="${y + h / 2}" r="22" class="pl-field"/><rect x="${x}" y="${y + h / 2 - 30}" width="30" height="60" class="pl-field"/><rect x="${x + w - 30}" y="${y + h / 2 - 30}" width="30" height="60" class="pl-field"/>`;
        if (it.kind === "court") s += `<line x1="${x}" y1="${y + h / 2}" x2="${x + w}" y2="${y + h / 2}" class="pl-field pl-field--net"/><line x1="${x + w / 2}" y1="${y + 30}" x2="${x + w / 2}" y2="${y + h - 30}" class="pl-field"/>`;
        cx = x + w / 2; cy = y + h / 2 + 5;
        if (it.kind === "court") { cy = y - 10; }
        if (it.kind === "pitch") { cy = y + h + 22; fs = 15; }
        if (it.kind === "porch") { fs = 10; }
        if (it.kind === "bbq") { cy = y + h + 16; fs = 11; }
      } else if (it.shape === "path") {
        s += `<path d="${it.d}" class="pl-shape"/>`;
        [cx, cy] = it.lbl;
        if (it.kind === "water") s += `<path d="M812 240 C846 262 850 320 826 352" class="pl-infinity"/>`;
      } else if (it.shape === "circle") {
        const [x, y, r] = it.c;
        s += `<circle cx="${x}" cy="${y}" r="${r}" class="pl-shape"/><rect x="${x - 22}" y="${y + 6}" width="44" height="14" class="pl-furn"/>`;
        cx = x; cy = y - r - 8;
      } else if (it.shape === "arrow") {
        const [x, y] = it.p;
        s += `<path d="M${x - 70} ${y - 50} L${x} ${y} M${x - 22} ${y - 2} L${x} ${y} L${x - 4} ${y - 22}" class="pl-arrow"/><rect x="${x - 110}" y="${y - 90}" width="120" height="110" class="pl-hit"/>`;
        cx = x - 70; cy = y + 26;
      }
      s += label(cx, cy, it.name, fs);
      if (it.approx) s += `<text x="${cx}" y="${cy + 15}" class="pl-sub" text-anchor="middle">posición aprox.</text>`;
      s += `</g>`;
    });
    s += `</g>`;
    s += compass(930, 100);
    s += `<g class="pl-scale" transform="translate(760 560)"><line x1="0" y1="0" x2="80" y2="0"/><line x1="0" y1="-5" x2="0" y2="5"/><line x1="80" y1="-5" x2="80" y2="5"/><text x="40" y="-9" text-anchor="middle">≈ 20 m</text></g>`;
    s += `<text x="60" y="590" class="pl-note">EXTERIOR  /  ESTIMADO. LA FINCA SIGUE: 250.000 m²</text>`;
    s += `</svg>`;
    return s;
  }

  /* ---------------- interacción ---------------- */
  const canvas = document.getElementById("plan-canvas");
  const info = document.getElementById("plan-info");
  const tabs = [...document.querySelectorAll(".tab")];
  let floor = "baja", selected = null;

  function itemsOf(f) { return f === "ext" ? EXT.items : FLOORS[f].items; }
  function find(id) {
    for (const f of ["baja", "alta", "ext"]) { const it = itemsOf(f).find((i) => i.id === id); if (it) return [f, it]; }
    return [];
  }

  function render(f) {
    floor = f;
    canvas.innerHTML = f === "ext" ? extSVG() : floorSVG(f);
    tabs.forEach((t) => t.setAttribute("aria-selected", t.dataset.floor === f));
  }

  function select(id) {
    const it = itemsOf(floor).find((i) => i.id === id);
    if (!it) return;
    selected = id;
    canvas.querySelectorAll(".pl-item").forEach((g) => g.classList.toggle("is-sel", g.dataset.id === id));
    const where = floor === "ext" ? "Exterior" : FLOORS[floor].label;
    let html = `<p class="pi__where">${where}</p><h3 class="pi__name">${esc(it.name)}</h3>`;
    if (it.dorm) {
      const h = roomById[it.dorm];
      html += `<p class="pi__txt">Dos camas de 150 y un sofá cama. Baño dentro de la habitación. Caben 6.</p>`;
      html += `<ul class="pi__people">${[0, 1, 2, 3, 4, 5].map((k) => `<li class="${h.people[k] ? "" : "free"}">${esc(h.people[k] || "Libre")}</li>`).join("")}</ul>`;
      html += `<a class="pi__link" href="#room-${h.id}">Ver en el reparto</a>`;
    } else if (it.txt) html += `<p class="pi__txt">${esc(it.txt)}</p>`;
    if (it.photos && it.photos.length) {
      html += `<div class="pi__photos">${it.photos.map((p) => `<button class="pi__ph" data-photo="${p}" aria-label="Ver foto de ${esc(it.name)}"><img src="${window.IMG(p, 480)}" alt="" loading="lazy"></button>`).join("")}</div>`;
    } else html += `<p class="pi__nophoto">Sin foto en el anuncio.</p>`;
    if (it.go) html += `<button class="pi__link" data-go="${it.go}" data-goid="${it.goId || ""}">Ver por dentro</button>`;
    info.innerHTML = html;
  }

  canvas.addEventListener("click", (e) => {
    const g = e.target.closest(".pl-item");
    if (g) select(g.dataset.id);
  });
  canvas.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && e.target.closest(".pl-item")) { e.preventDefault(); select(e.target.closest(".pl-item").dataset.id); }
  });
  info.addEventListener("click", (e) => {
    const ph = e.target.closest("[data-photo]");
    if (ph) window.Lightbox && window.Lightbox.openById(ph.dataset.photo);
    const go = e.target.closest("[data-go]");
    if (go) show(go.dataset.go, go.dataset.goid || null);
  });
  tabs.forEach((t) => t.addEventListener("click", () => show(t.dataset.floor)));
  tabs.forEach((t, i) => t.addEventListener("keydown", (e) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); show(n.dataset.floor); }
  }));

  function show(f, id) {
    if (!id && !f) return;
    if (!f) [f] = find(id);
    render(f);
    select(id || (f === "ext" ? EXT.def : FLOORS[f].def));
  }

  window.Plan = {
    show,
    focusRoom(id) {
      const [f] = find(id);
      show(f, id);
      document.getElementById("plano").scrollIntoView({ behavior: "smooth", block: "start" });
    },
  };

  show("baja");
})();
