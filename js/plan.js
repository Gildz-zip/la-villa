/* Planos aproximados (según la distribución que marcó el grupo sobre el satélite):
   planta baja, planta alta y exterior, en SVG interactivo */
(() => {
  const V = window.VILLA;
  const roomById = Object.fromEntries(V.habitaciones.map((h) => [h.id, h]));
  const roomsOf = (planta) => V.habitaciones.filter((h) => h.planta === planta).map((h) => h.id);

  // Huella de la casa (misma en las dos plantas)
  const ZONA = [[240, 131], [390, 131], [390, 249], [511, 249], [511, 399], [240, 399]];
  const ESCALERA = [390, 131, 121, 118];

  const FLOORS = {
    baja: {
      label: "Planta baja",
      def: "habbaja",
      walls: [[[240, 131], [504, 131], [504, 14], [739, 14], [739, 399], [240, 399]]],
      items: [
        { id: "cocina", name: "Cocina", r: [504, 14, 235, 117], glyph: "kitchen", photos: ["212823ce-1d27-41d9-91bd-ce09ed047cdb"], txt: "Cocina completa con fogones de gas, horno y campana." },
        { id: "escalera", name: "Escalera", r: ESCALERA, kind: "stair", txt: "Sube a la planta de arriba, donde está la otra zona de habitaciones." },
        { id: "habbaja", name: "Zona de\nhabitaciones", pts: ZONA, lbl: [375, 318], zone: "baja", sub: "3 habitaciones con baño" },
        { id: "salon1", name: "Salón 1", r: [511, 131, 143, 107], glyph: "sofa", photos: ["c6ba5e07-7a5b-4c74-ae6a-1a606591ed9b", "3c004db2-65e2-436c-81da-9d8926d11e0f"], txt: "Uno de los dos salones, con muros de piedra y vigas de madera." },
        { id: "salon2", name: "Salón 2", pts: [[511, 238], [654, 238], [654, 131], [739, 131], [739, 346], [511, 346]], lbl: [625, 296], photos: ["5d95cdf4-c2e1-4e22-8e31-d3cb7043d27c", "f3a39791-4363-4884-9938-f1c23bb8f1ae"], txt: "El otro salón, abierto a la zona del billar, con futbolín y un sofá XXL." },
        { id: "billar", name: "Billar", r: [654, 131, 85, 107], kind: "open", glyph: "pool", photos: ["f3068246-88a1-45e3-8895-b40905c30e8e"], txt: "Mesa de billar y mesa grande con sillas de mimbre." },
        { id: "porche", name: "Porche", r: [511, 346, 228, 53], kind: "porch", photos: ["062e0d9d-9444-4e17-a995-1274d025ae84", "1f3cadad-df70-484b-9f85-8d686ace0e05"], txt: "Porche cubierto, con mesas, que da a la terraza." },
        { id: "terraza", name: "Terraza", r: [273, 399, 466, 187], kind: "tiles", photos: ["a362e40b-6c78-47e0-9487-24d499d6f222"], txt: "Terraza grande delante de la casa, con mesas, sillones y vistas." },
      ],
    },
    alta: {
      label: "Planta alta",
      def: "habalta",
      walls: [[[240, 131], [511, 131], [511, 399], [240, 399]]],
      items: [
        { id: "habalta", name: "Zona de\nhabitaciones", pts: ZONA, lbl: [375, 318], zone: "alta", sub: "3 habitaciones con baño" },
        { id: "escalera2", name: "Escalera", r: ESCALERA, kind: "stair", txt: "Baja a la planta baja." },
        { id: "sinalta", name: "Sin planta alta", pts: [[504, 14], [739, 14], [739, 399], [511, 399], [511, 131], [504, 131]], lbl: [625, 270], kind: "void", txt: "Encima de la cocina, los salones y el billar no hay planta alta." },
      ],
    },
  };

  // Exterior: coordenadas sobre la vista de satélite que marcó el grupo (794 × 606)
  const EXT = {
    label: "Exterior",
    def: "piscina",
    items: [
      { id: "establos", name: "Establos", r: [255, 12, 193, 88], kind: "stable", txt: "Los establos, en la parte de arriba de la finca." },
      { id: "futbol", name: "Campo de fútbol", r: [167, 118, 305, 147], kind: "pitch", photos: ["290a618e-5b0a-4ed3-9880-10d910a8b2f8", "ffc67724-52dc-466d-96ab-33c984ad528b"], txt: "Campo de fútbol de césped con porterías." },
      { id: "padel", name: "Pádel", r: [496, 140, 96, 122], kind: "court", photos: ["9a0de32d-6548-4845-86c5-e2e7034adea2", "4e5942e8-93ac-437e-a256-8f8277f867fe"], txt: "Pista de pádel con cristal y red." },
      { id: "casa", name: "Casa", pts: [[215, 318], [335, 318], [335, 265], [442, 265], [442, 440], [215, 440]], lbl: [328, 384], kind: "house", txt: "La masía. Mira las pestañas de planta baja y alta para ver por dentro.", go: "baja" },
      { id: "terrazaext", name: "Terraza", r: [230, 440, 212, 85], kind: "tiles", photos: ["a362e40b-6c78-47e0-9487-24d499d6f222", "062e0d9d-9444-4e17-a995-1274d025ae84"], txt: "Terraza grande delante de la casa, con mesas, sillones y vistas." },
      { id: "chill", name: "Zona chill", d: "M468 310 C500 292 545 312 575 340 C610 362 660 372 652 398 C645 418 590 414 548 404 C512 398 470 392 462 362 C457 340 455 320 468 310 Z", lbl: [540, 382], fs: 12, kind: "grass", photos: ["ee509ccf-831b-4cbe-8168-60d571d706e8", "3afdc79a-9c50-4e06-b0ce-7cd5b9fcf947", "a22f75dc-3f30-47af-97c2-de63d96c2b4e"], txt: "Césped con tumbonas, puffs y sombra, al lado de la piscina." },
      { id: "barbacoa", name: "Barbacoa", r: [557, 310, 80, 42], fs: 9, kind: "bbq", txt: "Zona de barbacoa, junto a la zona chill." },
      { id: "piscina", name: "Piscina\ncon cascada", d: "M502 428 C540 420 590 436 600 468 C610 508 596 548 556 554 C524 558 522 524 508 504 C494 484 482 440 502 428 Z", lbl: [550, 495], fs: 12, kind: "water", photos: ["825b58d4-b2c1-42f7-98b3-56d6824e99ca", "8b4ecf12-c2ee-4fe1-85fd-aca67e856ef6", "6f2ae339-2119-455f-8428-781c8f1fc768"], txt: "Piscina con cascada entre rocas y una zona de playa para entrar andando." },
      { id: "vistas", name: "Vistas", arrow: [[650, 520], [720, 575]], lbl: [628, 585], kind: "view", photos: ["6932db69-2c1c-47aa-a0c3-69e508f93574", "82cc8815-ba66-40a3-a2d3-f931c49f50ba"], txt: "La casa está en lo alto del monte: alrededor solo hay montañas y olivos." },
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

  // En móvil se recorta el lienzo a la zona útil y se agrandan las etiquetas
  const mq = matchMedia("(max-width: 640px)");
  const VB = () => (mq.matches ? { baja: [215, 0, 545, 600], alta: [215, 0, 545, 600], ext: [238, 0, 572, 600] } : null);
  const viewBox = (k) => (VB() ? VB()[k].join(" ") : "0 0 980 600");
  const LS = () => (mq.matches ? 1.4 : 1);

  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const poly = (pts) => pts.map((p) => p.join(",")).join(" ");

  function label(x, y, name, size = 15) {
    const lines = name.toUpperCase().split("\n");
    const y0 = y - ((lines.length - 1) * size * 1.1) / 2;
    return `<text x="${x}" y="${y0}" class="pl-lbl" font-size="${size}" text-anchor="middle">${lines.map((l, i) => `<tspan x="${x}" dy="${i ? size * 1.1 : 0}">${esc(l)}</tspan>`).join("")}</text>`;
  }

  function shape(it) {
    if (it.r) { const [x, y, w, h] = it.r; return `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="pl-shape"/>`; }
    if (it.pts) return `<polygon points="${poly(it.pts)}" class="pl-shape"/>`;
    if (it.d) return `<path d="${it.d}" class="pl-shape"/>`;
    if (it.arrow) {
      const [[x1, y1], [x2, y2]] = it.arrow;
      return `<path d="M${x1} ${y1} L${x2} ${y2} M${x2 - 20} ${y2 - 2} L${x2} ${y2} L${x2 - 6} ${y2 - 20}" class="pl-arrow"/><rect x="${x1 - 40}" y="${y1 - 20}" width="${x2 - x1 + 60}" height="${y2 - y1 + 40}" class="pl-hit"/>`;
    }
    return "";
  }
  function center(it) {
    if (it.lbl) return it.lbl;
    if (it.r) return [it.r[0] + it.r[2] / 2, it.r[1] + it.r[3] / 2];
    return [0, 0];
  }

  function glyph(it) {
    if (!it.r) return "";
    const [x, y, w, h] = it.r;
    if (it.kind === "stair") {
      let s = ""; const n = 7, sw = w * 0.6, sx = x + (w - sw) / 2, sh = h * 0.5, y0 = y + h - sh - 12;
      for (let i = 0; i <= n; i++) s += `<line x1="${sx}" y1="${y0 + (i * sh) / n}" x2="${sx + sw}" y2="${y0 + (i * sh) / n}" class="pl-furn-l"/>`;
      return s + `<rect x="${sx}" y="${y0}" width="${sw}" height="${sh}" class="pl-furn" fill="none"/>`;
    }
    if (it.glyph === "pool") {
      const tw = 34, th = 54, tx = x + w / 2 - tw / 2, ty = y + h - th - 12;
      let s = `<rect x="${tx}" y="${ty}" width="${tw}" height="${th}" class="pl-furn"/>`;
      [[tx, ty], [tx + tw, ty], [tx, ty + th / 2], [tx + tw, ty + th / 2], [tx, ty + th], [tx + tw, ty + th]].forEach(([cx, cy]) => (s += `<circle cx="${cx}" cy="${cy}" r="3" class="pl-dot"/>`));
      return s;
    }
    if (it.glyph === "kitchen") return `<path d="M${x + 14} ${y + h - 14} V${y + 14} H${x + w - 14}" class="pl-counter"/>`;
    if (it.glyph === "sofa") return `<path d="M${x + 22} ${y + h - 16} h${w - 44} v-12 h-${w - 68} v-24 h-${24}z" class="pl-furn"/>`;
    return "";
  }

  function itemSVG(it) {
    let s = `<g class="pl-item k-${it.kind || "room"}" data-id="${it.id}" tabindex="0" role="button" aria-label="${esc(it.name.replace("\n", " "))}">`;
    s += shape(it);
    if (it.kind === "pitch") {
      const [x, y, w, h] = it.r;
      s += `<line x1="${x + w / 2}" y1="${y}" x2="${x + w / 2}" y2="${y + h}" class="pl-field"/><circle cx="${x + w / 2}" cy="${y + h / 2}" r="20" class="pl-field"/><rect x="${x}" y="${y + h / 2 - 28}" width="26" height="56" class="pl-field"/><rect x="${x + w - 26}" y="${y + h / 2 - 28}" width="26" height="56" class="pl-field"/>`;
    }
    if (it.kind === "court") {
      const [x, y, w, h] = it.r;
      s += `<line x1="${x}" y1="${y + h / 2}" x2="${x + w}" y2="${y + h / 2}" class="pl-field pl-field--net"/><line x1="${x + w / 2}" y1="${y + 24}" x2="${x + w / 2}" y2="${y + h - 24}" class="pl-field"/>`;
    }
    s += glyph(it);
    let [cx, cy] = center(it);
    if (it.kind === "stair") cy = it.r[1] + 26;
    if (it.kind === "pitch") cy = it.r[1] + 30;
    if (it.kind === "court") cy = it.r[1] + 22;
    if (it.glyph === "pool" || it.glyph === "sofa") cy = it.r[1] + 30;
    const w = it.r ? it.r[2] : 999;
    s += label(cx, cy + 5, it.name, (it.fs || (it.zone ? 17 : w < 90 ? 10 : w < 100 ? 12 : 14)) * LS());
    if (it.sub) s += `<text x="${cx}" y="${cy + 40 * LS()}" class="pl-sub" text-anchor="middle">${esc(it.sub)}</text>`;
    return s + `</g>`;
  }

  function compass(x, y) {
    return `<g class="pl-compass" transform="translate(${x} ${y})" aria-hidden="true"><path d="M0 -26 L9 10 L0 4 L-9 10 Z"/><text y="30" text-anchor="middle">N</text></g>`;
  }

  function floorSVG(key) {
    const F = FLOORS[key];
    let s = `<svg viewBox="${viewBox(key)}" class="pl-svg" role="img" aria-label="Plano aproximado, ${F.label}">${defs}`;
    s += `<g class="pl-items">${F.items.map(itemSVG).join("")}</g>`;
    F.walls.forEach((w) => (s += `<polygon points="${poly(w)}" class="pl-wall"/>`));
    s += mq.matches ? compass(244, 548) : compass(920, 70);
    s += `<text x="40" y="40" class="pl-note">${F.label.toUpperCase()}  /  APROXIMADO</text>`;
    return s + `</svg>`;
  }

  function extSVG() {
    let s = `<svg viewBox="${viewBox("ext")}" class="pl-svg" role="img" aria-label="Plano aproximado del exterior">${defs}`;
    s += `<g transform="translate(100 6) scale(.97)">`;
    s += `<path d="M0 405 C60 398 140 380 215 384" class="pl-road"/><path d="M482 0 C480 80 486 200 470 262 C464 284 452 292 442 292" class="pl-road pl-road--thin"/>`;
    s += `<g class="pl-items">${EXT.items.map(itemSVG).join("")}</g>`;
    s += `<g class="pl-scale" transform="translate(${mq.matches ? 170 : 40} 585)"><line x1="0" y1="0" x2="110" y2="0"/><line x1="0" y1="-5" x2="0" y2="5"/><line x1="110" y1="-5" x2="110" y2="5"/><text x="55" y="-9" text-anchor="middle">≈ 20 m</text></g>`;
    s += `</g>`;
    s += mq.matches ? compass(780, 60) : compass(930, 70);
    s += `<text x="40" y="34" class="pl-note">EXTERIOR  /  APROXIMADO</text>`;
    return s + `</svg>`;
  }

  /* ---------------- interacción ---------------- */
  const canvas = document.getElementById("plan-canvas");
  const info = document.getElementById("plan-info");
  const tabs = [...document.querySelectorAll(".tab")];
  let floor = "baja", current = null;

  const itemsOf = (f) => (f === "ext" ? EXT.items : FLOORS[f].items);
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
    current = id;
    canvas.querySelectorAll(".pl-item").forEach((g) => g.classList.toggle("is-sel", g.dataset.id === id));
    const where = floor === "ext" ? "Exterior" : FLOORS[floor].label;
    let html = `<p class="pi__where">${where}</p><h3 class="pi__name">${esc(it.name.replace("\n", " "))}</h3>`;
    let photos = it.photos || [];
    if (it.zone) {
      const ids = roomsOf(it.zone);
      html += `<p class="pi__txt">${ids.length} habitaciones, cada una con dos camas de 150, un sofá cama y baño propio.</p>`;
      html += `<ul class="pi__rooms">${ids.map((r) => { const h = roomById[r]; return `<li><a href="#room-${h.id}">${esc(h.nombre)}</a><span>${h.people.length}/6</span></li>`; }).join("")}</ul>`;
      photos = ids.map((r) => roomById[r].foto);
    } else if (it.txt) html += `<p class="pi__txt">${esc(it.txt)}</p>`;
    if (photos.length) html += `<div class="pi__photos">${photos.map((p) => `<button class="pi__ph" data-photo="${p}" aria-label="Ver foto"><img src="${window.IMG(p, 480)}" alt="" loading="lazy"></button>`).join("")}</div>`;
    else html += `<p class="pi__nophoto">Sin foto en el anuncio.</p>`;
    if (it.go) html += `<button class="pi__link" data-go="${it.go}">Ver por dentro</button>`;
    info.innerHTML = html;
  }

  canvas.addEventListener("click", (e) => { const g = e.target.closest(".pl-item"); if (g) select(g.dataset.id); });
  canvas.addEventListener("keydown", (e) => {
    const g = e.target.closest(".pl-item");
    if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); select(g.dataset.id); }
  });
  info.addEventListener("click", (e) => {
    const ph = e.target.closest("[data-photo]");
    if (ph) window.Lightbox && window.Lightbox.openById(ph.dataset.photo);
    const go = e.target.closest("[data-go]");
    if (go) show(go.dataset.go);
  });
  tabs.forEach((t) => t.addEventListener("click", () => show(t.dataset.floor)));
  tabs.forEach((t, i) => t.addEventListener("keydown", (e) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); show(n.dataset.floor); }
  }));

  function show(f, id) {
    if (!f) [f] = find(id);
    if (!f) return;
    render(f);
    select(id || (f === "ext" ? EXT.def : FLOORS[f].def));
  }

  window.Plan = {
    show,
    focusRoom(roomId) {
      const planta = roomById[roomId] ? roomById[roomId].planta : "baja";
      show(planta, planta === "alta" ? "habalta" : "habbaja");
      document.getElementById("plano").scrollIntoView({ behavior: "smooth", block: "start" });
    },
  };

  show("baja");
  mq.addEventListener ? mq.addEventListener("change", () => show(floor, current)) : mq.addListener(() => show(floor, current));
})();
