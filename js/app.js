/* La Villa — montaje de secciones */
(() => {
  const V = window.VILLA;
  const IMG = window.IMG;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

  /* ---------------- intro automática + música ---------------- */
  const intro = $("#intro");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.body.classList.add("intro-on");
  window.Player.autostart(); // intenta sonar ya; si el navegador lo bloquea, arranca con el primer toque
  const endIntro = () => {
    if (!intro.isConnected) return;
    document.body.classList.remove("intro-on");
    intro.remove();
  };
  intro.addEventListener("animationend", (e) => { if (e.target === intro) endIntro(); });
  intro.addEventListener("click", () => { intro.classList.add("is-skip"); setTimeout(endIntro, 350); });
  setTimeout(endIntro, reducedMotion ? 1400 : 3600);

  /* ---------------- cuenta atrás ---------------- */
  const when = $("#hero-when");
  function tickWhen() {
    if (!V.fechas.inicio) return;
    const start = new Date(V.fechas.inicio + "T17:00:00");
    const diff = start - new Date();
    const fmt = (d) => new Date(d + "T12:00:00").toLocaleDateString("es-ES", { day: "numeric", month: "long" });
    if (diff <= 0) { when.textContent = V.fechas.fin ? `Del ${fmt(V.fechas.inicio)} al ${fmt(V.fechas.fin)}` : "¡Ya estamos!"; return; }
    const d = Math.floor(diff / 864e5), h = Math.floor((diff % 864e5) / 36e5), m = Math.floor((diff % 36e5) / 6e4);
    when.textContent = `Faltan ${d} d ${h} h ${m} min`;
  }
  tickWhen(); setInterval(tickWhen, 30000);

  /* ---------------- cinta ---------------- */
  const sep = '<img class="ticker__sep" src="assets/ornament.png" alt="">';
  const run = V.cinta.map((w) => `<span>${esc(w)}</span>${sep}`).join("");
  const track = $("#ticker");
  track.innerHTML = `<div class="ticker__run">${run}</div><div class="ticker__run" aria-hidden="true">${run}</div>`;
  const setSpeed = () => (track.style.animationDuration = Math.max(30, track.scrollWidth / 2 / 70) + "s");
  setSpeed(); addEventListener("load", setSpeed);

  /* ---------------- galería ---------------- */
  const CATS = [["all", "Todas"], ["ext", "Fuera"], ["int", "Dentro"], ["hab", "Habitaciones"], ["dep", "Deporte"]];
  const filters = $("#gallery-filters"), gallery = $("#gallery");
  let current = "all", visible = V.fotos;
  filters.innerHTML = CATS.map(([k, t]) => {
    const n = k === "all" ? V.fotos.length : V.fotos.filter((f) => f.cat === k).length;
    return `<button class="chip" data-cat="${k}" aria-pressed="${k === "all"}">${t}<sup>${n}</sup></button>`;
  }).join("");
  function renderGallery() {
    visible = current === "all" ? V.fotos : V.fotos.filter((f) => f.cat === current);
    gallery.innerHTML = visible.map((f, i) => `
      <button class="ph${i === 0 ? " ph--hero" : ""}" data-i="${i}" aria-label="Ver foto: ${esc(f.t)}">
        <img src="${IMG(f.id, i === 0 ? 1200 : 720)}" alt="${esc(f.t)}" loading="${i < 4 ? "eager" : "lazy"}">
        <span class="ph__cap">${esc(f.t)}</span>
      </button>`).join("");
  }
  filters.addEventListener("click", (e) => {
    const b = e.target.closest(".chip"); if (!b) return;
    current = b.dataset.cat;
    filters.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", c === b));
    renderGallery();
  });
  gallery.addEventListener("click", (e) => { const b = e.target.closest(".ph"); if (b) LB.open(visible, +b.dataset.i, b); });
  renderGallery();

  /* ---------------- visor ---------------- */
  const lb = $("#lightbox"), lbImg = $("#lb-img"), lbCap = $("#lb-cap"), lbCount = $("#lb-count");
  const LB = {
    set: [], i: 0, opener: null,
    open(set, i, opener) {
      this.set = set; this.i = i; this.opener = opener || document.activeElement;
      lb.hidden = false; document.body.classList.add("no-scroll");
      this.show(); lb.querySelector(".lightbox__close").focus();
    },
    show() {
      const f = this.set[this.i];
      lbImg.src = IMG(f.id, 1440); lbImg.alt = f.t;
      lbCap.textContent = f.t; lbCount.textContent = `${this.i + 1} / ${this.set.length}`;
      lb.classList.toggle("single", this.set.length < 2);
    },
    step(d) { this.i = (this.i + d + this.set.length) % this.set.length; this.show(); },
    close() { lb.hidden = true; document.body.classList.remove("no-scroll"); this.opener && this.opener.focus && this.opener.focus(); },
  };
  lb.addEventListener("click", (e) => {
    const a = e.target.closest("[data-lb]")?.dataset.lb;
    if (a === "close" || e.target === lb) LB.close();
    else if (a === "prev") LB.step(-1);
    else if (a === "next") LB.step(1);
  });
  document.addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") LB.close();
    if (e.key === "ArrowLeft") LB.step(-1);
    if (e.key === "ArrowRight") LB.step(1);
    if (e.key === "Tab") { // foco atrapado
      const f = [...lb.querySelectorAll("button")].filter((b) => b.offsetParent);
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });
  let tx = null;
  lb.addEventListener("touchstart", (e) => (tx = e.touches[0].clientX), { passive: true });
  lb.addEventListener("touchend", (e) => {
    if (tx === null) return;
    const dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 50) LB.step(dx < 0 ? 1 : -1);
    tx = null;
  });
  window.Lightbox = {
    openById(id) {
      const set = V.fotos, i = set.findIndex((f) => f.id === id);
      if (i >= 0) LB.open(set, i);
    },
  };

  /* ---------------- habitaciones ---------------- */
  const H = V.habitaciones;
  const camas = H.length * 6;
  const assigned = H.reduce((n, h) => n + h.people.length, 0) + V.extras.people.length;
  $("#cap-text").textContent =
    `${camas} camas en ${H.length} habitaciones para un grupo de ${V.grupo.texto} personas. ` +
    `Si hace falta, ${V.extras.plazas} más en el ${V.extras.donde}.`;

  // medidor: 36 camas + extras, con marcas en min y max
  const cells = [];
  H.forEach((h) => { for (let k = 0; k < 6; k++) cells.push({ room: h, name: h.people[k] }); });
  for (let k = 0; k < V.extras.plazas; k++) cells.push({ extra: true, name: V.extras.people[k] });
  $("#capacity").innerHTML = `
    <div class="cap__cells">${cells.map((c, i) => `<span class="cap__c${c.name ? " on" : ""}${c.extra ? " extra" : ""}${i % 6 === 5 && !c.extra ? " gap" : ""}"></span>`).join("")}</div>
    <div class="cap__marks">
      <span style="--at:${V.grupo.min / cells.length}">${V.grupo.min}</span>
      <span style="--at:${camas / cells.length}">${camas} camas</span>
      <span style="--at:1">+${V.extras.plazas}</span>
    </div>
    <p class="cap__count">${assigned ? `${assigned} personas con sitio asignado` : "Todavía no hay nadie asignado"}</p>`;

  const slot = (name, kind) => `<li class="slot${name ? "" : " free"}"><span class="slot__k">${kind}</span><span class="slot__n">${esc(name || "Libre")}</span></li>`;
  $("#rooms").innerHTML = H.map((h) => {
    const p = h.people;
    return `
    <article class="room" id="room-${h.id}">
      <button class="room__ph" data-photo="${h.foto}" aria-label="Ver foto del ${esc(h.nombre)}">
        <img src="${IMG(h.foto, 720)}" alt="" loading="lazy">
        <span class="room__floor">Planta ${h.planta}</span>
      </button>
      <div class="room__body">
        <h3 class="room__name">${esc(h.nombre)}</h3>
        <p class="room__meta">${p.length}/6 <span>con baño propio</span></p>
        <ul class="room__beds">
          <li class="bed"><span class="bed__lbl">Cama 150</span><ul>${slot(p[0], "A")}${slot(p[1], "B")}</ul></li>
          <li class="bed"><span class="bed__lbl">Cama 150</span><ul>${slot(p[2], "A")}${slot(p[3], "B")}</ul></li>
          <li class="bed"><span class="bed__lbl">Sofá cama</span><ul>${slot(p[4], "A")}${slot(p[5], "B")}</ul></li>
        </ul>
        <button class="room__plan" data-room="${h.id}">Ver en el plano</button>
      </div>
    </article>`;
  }).join("");
  $("#rooms").addEventListener("click", (e) => {
    const ph = e.target.closest("[data-photo]");
    if (ph) window.Lightbox.openById(ph.dataset.photo);
    const r = e.target.closest("[data-room]");
    if (r) window.Plan.focusRoom(r.dataset.room);
  });

  // buscador
  const inp = $("#finder-input"), out = $("#finder-out");
  const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
  inp.addEventListener("input", () => {
    document.querySelectorAll(".room.is-hit").forEach((r) => r.classList.remove("is-hit"));
    const q = norm(inp.value);
    if (!q) { out.textContent = ""; return; }
    if (!assigned) { out.textContent = "Aún no hay reparto. En cuanto esté, aquí te sale tu habitación."; return; }
    const hits = H.filter((h) => h.people.some((n) => norm(n).includes(q)));
    const extra = V.extras.people.some((n) => norm(n).includes(q));
    if (!hits.length && !extra) { out.textContent = "No sale ese nombre. Prueba solo con el nombre, sin apellido."; return; }
    hits.forEach((h) => document.getElementById("room-" + h.id).classList.add("is-hit"));
    out.innerHTML = hits.map((h) => `<a href="#room-${h.id}">${esc(h.nombre)}</a> (planta ${h.planta})`).join(", ") + (extra ? `${hits.length ? ", " : ""}${esc(V.extras.donde[0].toUpperCase() + V.extras.donde.slice(1))}` : "");
  });

  /* ---------------- whitelist ---------------- */
  const W = V.whitelist;
  const quienes = [...W.confirmados].sort((a, b) => a.localeCompare(b, "es", { sensitivity: "base" }));
  const total = W.plazas + W.extra;
  $("#wl-count").innerHTML = `<b>${quienes.length}</b><span>/${W.plazas}</span><em>confirmados</em>`;
  $("#wl").innerHTML = Array.from({ length: total }, (_, i) => {
    const name = quienes[i], extra = i >= W.plazas;
    const cls = name ? "wl__slot is-in" : extra ? "wl__slot is-extra" : "wl__slot";
    return `<li class="${cls}"><span class="wl__n">${String(i + 1).padStart(2, "0")}</span><span class="wl__name">${name ? esc(name) : extra ? "Extra" : "Libre"}</span></li>`;
  }).join("");
  V.estado.forEach((s) => { if (s.d === "auto") s.d = `${quienes.length} confirmados de ${W.plazas}`; });

  /* ---------------- estado ---------------- */
  const EST = { ok: "Hecho", "en-curso": "En marcha", pendiente: "Pendiente" };
  $("#status").innerHTML = V.estado.map((s) => `
    <li class="st st--${s.estado}">
      <span class="st__tag">${EST[s.estado]}</span>
      <span class="st__t">${esc(s.t)}</span>
      <span class="st__d">${esc(s.d)}</span>
    </li>`).join("");

  /* ---------------- barra superior ---------------- */
  const bar = $("#topbar");
  const onScroll = () => bar.classList.toggle("is-solid", scrollY > innerHeight * 0.6);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
})();
