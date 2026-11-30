/* MDR-808 — interfaz del reproductor */
(() => {
  const { Engine, TRACKS } = window.MDR;
  const engine = (window.engine = new Engine());
  const root = document.getElementById("mdr");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Construye la lista a partir de data.js
  const list = window.VILLA.playlist
    .map((p) => (p.type === "synth" ? TRACKS[p.id] : {
      type: "file", code: "", titulo: p.titulo, estilo: p.artista || "", bpm: p.bpm || "", src: p.src,
      lanes: ["KICK", "LOW", "MID", "HIGH"].map((n) => ({ n, steps: Array(16).fill(0) })),
    }))
    .filter(Boolean);
  list.forEach((t, i) => {
    t.letter = "ABCDEFGHIJKL"[i];
    if (t.type === "file") t.code = "MDR-" + String(i + 1).padStart(2, "0");
  });
  let idx = 0;

  const icon = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4.5v16H6zM13.5 4H18v16h-4.5z"/></svg>',
    prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h3v16H5zM20 4v16L8.5 12z"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 4h3v16h-3zM4 4v16l11.5-8z"/></svg>',
  };

  root.innerHTML = `
    <button class="mdr__pill" data-act="expand" aria-label="Abrir reproductor">
      <canvas class="mdr__miniscope" width="120" height="36"></canvas>
      <span class="mdr__pilltxt"><b class="js-code"></b><span class="js-title"></span></span>
    </button>
    <button class="mdr__pillplay" data-act="toggle" aria-label="Reproducir">${icon.play}</button>

    <div class="mdr__body">
      <div class="mdr__head">
        <span class="mdr__brand">MDR<span>-808</span></span>
        <span class="mdr__rec" aria-hidden="true">REC</span>
        <button class="mdr__min" data-act="collapse" aria-label="Minimizar reproductor">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11h16v3H4z"/></svg>
        </button>
      </div>

      <div class="mdr__screen">
        <canvas class="mdr__scope" width="640" height="150"></canvas>
        <div class="mdr__lcd">
          <span class="mdr__code js-code"></span>
          <span class="mdr__title js-title"></span>
          <span class="mdr__meta"><span class="js-style"></span><span class="js-bpm"></span><span class="mdr__pos js-pos">001.1</span></span>
        </div>
      </div>

      <div class="mdr__grid" role="group" aria-label="Secuenciador: toca un pad para cambiar el ritmo"></div>
      <p class="mdr__hint">Toca los pads para remezclar. Solo cambia en tu pantalla.</p>

      <div class="mdr__ctrl">
        <div class="mdr__transport">
          <button class="key" data-act="prev" aria-label="Pista anterior">${icon.prev}</button>
          <button class="key key--play" data-act="toggle" aria-label="Reproducir">${icon.play}</button>
          <button class="key" data-act="next" aria-label="Pista siguiente">${icon.next}</button>
        </div>
        <div class="knob" role="slider" tabindex="0" aria-label="Volumen" aria-valuemin="0" aria-valuemax="100" aria-valuenow="80">
          <span class="knob__cap"><span class="knob__mark"></span></span>
          <span class="knob__lbl">VOL</span>
        </div>
      </div>

      <div class="mdr__banks" role="group" aria-label="Pistas"></div>
      <ol class="mdr__list"></ol>
    </div>`;

  const $ = (s) => root.querySelector(s);
  const $$ = (s) => [...root.querySelectorAll(s)];
  const grid = $(".mdr__grid");
  const banks = $(".mdr__banks");
  const tl = $(".mdr__list");

  /* ---- pistas ---- */
  banks.innerHTML = list.map((t, i) => `<button class="bank" data-i="${i}" aria-label="${t.titulo}">${t.letter}</button>`).join("");
  tl.innerHTML = list.map((t, i) => `<li><button data-i="${i}"><b>${t.letter}</b><span>${t.titulo}</span><em>${t.estilo}${t.bpm ? " / " + t.bpm : ""}</em></button></li>`).join("");

  function renderGrid() {
    const t = list[idx];
    grid.innerHTML = t.lanes.map((ln, r) => `
      <div class="lane" data-r="${r}">
        <span class="lane__n">${ln.n}</span>
        ${ln.steps.map((v, s) => `<button class="pad${v ? " on" : ""}${v > 1 ? " acc" : ""}" data-r="${r}" data-s="${s}" aria-pressed="${!!v}" aria-label="${ln.n} paso ${s + 1}"></button>`).join("")}
      </div>`).join("");
    padCols = [...Array(16)].map((_, s) => [...grid.querySelectorAll(`.pad[data-s="${s}"]`)]);
  }
  let padCols = [];

  function select(i, autoplay) {
    idx = (i + list.length) % list.length;
    const t = list[idx];
    $$(".js-code").forEach((e) => (e.textContent = t.code));
    $$(".js-title").forEach((e) => (e.textContent = t.titulo));
    $(".js-style").textContent = t.estilo;
    $(".js-bpm").textContent = t.bpm ? t.bpm + " BPM" : "";
    $$(".bank").forEach((b, k) => b.classList.toggle("is-on", k === idx));
    $$(".mdr__list button").forEach((b, k) => b.classList.toggle("is-on", k === idx));
    renderGrid();
    if (engine.track !== t) engine.load(t);
    if (autoplay && !engine.playing) engine.play();
  }

  /* ---- eventos ---- */
  root.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const act = b.dataset.act;
    if (act === "toggle") engine.toggle();
    else if (act === "next") select(idx + 1, true);
    else if (act === "prev") select(idx - 1, true);
    else if (act === "expand") setView("open");
    else if (act === "collapse") setView("mini");
    else if (b.classList.contains("pad")) {
      const ln = list[idx].lanes[+b.dataset.r], s = +b.dataset.s;
      ln.steps[s] = ln.steps[s] ? 0 : 1;
      b.classList.toggle("on", !!ln.steps[s]);
      b.classList.remove("acc");
      b.setAttribute("aria-pressed", !!ln.steps[s]);
    } else if (b.dataset.i !== undefined) select(+b.dataset.i, true);
  });

  function setView(v) {
    root.dataset.view = v;
    if (v === "open") $(".mdr__min").focus({ preventScroll: true });
  }

  engine.on("state", (on) => {
    root.classList.toggle("is-playing", on);
    $$('[data-act="toggle"]').forEach((b) => {
      b.innerHTML = on ? icon.pause : icon.play;
      b.setAttribute("aria-label", on ? "Pausar" : "Reproducir");
    });
    if (!on) document.documentElement.style.setProperty("--beat", 0);
  });
  engine.on("ended", () => select(idx + 1, true));

  // Barra espaciadora = play/pausa (si no estás escribiendo)
  document.addEventListener("keydown", (e) => {
    if (e.code === "Space" && !e.target.closest("input, textarea, button, [role=slider]")) {
      e.preventDefault(); engine.toggle();
    }
  });

  /* ---- knob de volumen ---- */
  const knob = $(".knob"), cap = $(".knob__cap");
  let vol = 0.8;
  function setVol(v) {
    vol = Math.max(0, Math.min(1, v));
    engine.setVolume(vol);
    cap.style.transform = `rotate(${-135 + vol * 270}deg)`;
    knob.setAttribute("aria-valuenow", Math.round(vol * 100));
  }
  setVol(vol);
  knob.addEventListener("pointerdown", (e) => {
    knob.setPointerCapture(e.pointerId);
    const y0 = e.clientY, v0 = vol;
    const mv = (ev) => setVol(v0 + (y0 - ev.clientY) / 160);
    const up = () => { knob.removeEventListener("pointermove", mv); knob.removeEventListener("pointerup", up); };
    knob.addEventListener("pointermove", mv);
    knob.addEventListener("pointerup", up);
  });
  knob.addEventListener("wheel", (e) => { e.preventDefault(); setVol(vol - e.deltaY / 1500); }, { passive: false });
  knob.addEventListener("keydown", (e) => {
    const d = { ArrowUp: 0.05, ArrowRight: 0.05, ArrowDown: -0.05, ArrowLeft: -0.05 }[e.key];
    if (d) { e.preventDefault(); setVol(vol + d); }
  });

  /* ---- bucle visual: osciloscopio, cabezal y --beat ---- */
  const scope = $(".mdr__scope"), sctx = scope.getContext("2d");
  const mini = $(".mdr__miniscope"), mctx = mini.getContext("2d");
  const posEl = $(".js-pos");
  let wave, freq, lastS = -1;
  const css = getComputedStyle(document.documentElement);
  const cloro = css.getPropertyValue("--cloro").trim() || "#22f0e3";

  function drawWave(ctx, w, h, lw) {
    ctx.clearRect(0, 0, w, h);
    ctx.lineWidth = lw;
    ctx.strokeStyle = cloro;
    ctx.beginPath();
    if (wave && engine.playing) {
      const step = wave.length / w;
      for (let x = 0; x < w; x++) {
        const v = wave[Math.floor(x * step)] / 128 - 1;
        const y = h / 2 + v * h * 0.46;
        x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
    } else {
      ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2);
    }
    ctx.stroke();
  }

  function loop() {
    requestAnimationFrame(loop);
    const a = engine.analyser;
    if (a) {
      wave ||= new Uint8Array(a.fftSize);
      freq ||= new Uint8Array(a.frequencyBinCount);
      a.getByteTimeDomainData(wave);
      a.getByteFrequencyData(freq);
    }
    const open = root.dataset.view === "open";
    if (open) drawWave(sctx, scope.width, scope.height, 3);
    else drawWave(mctx, mini.width, mini.height, 2);

    if (!engine.playing) { if (lastS !== -1) { padCols.flat().forEach((p) => p.classList.remove("now")); lastS = -1; } return; }

    // energía de graves → --beat
    if (freq && !reduced) {
      let e = 0; for (let i = 1; i < 8; i++) e += freq[i];
      e = Math.max(0, (e / 7 - 150) / 105);
      document.documentElement.style.setProperty("--beat", e.toFixed(3));
    }

    const t = list[idx];
    if (t.type === "file") {
      // Pads "falsos" según el espectro
      if (freq && open) {
        const s = Math.floor((performance.now() / 125) % 16);
        if (s !== lastS) {
          const bands = [[1, 6], [6, 30], [30, 120], [120, 400]];
          bands.forEach(([a1, b1], r) => {
            let m = 0; for (let i = a1; i < b1; i++) m = Math.max(m, freq[i]);
            const pad = grid.querySelector(`.pad[data-r="${r}"][data-s="${s}"]`);
            pad && pad.classList.toggle("on", m > 170 - r * 15);
          });
          padCols[lastS]?.forEach((p) => p.classList.remove("now"));
          padCols[s]?.forEach((p) => p.classList.add("now"));
          lastS = s;
        }
      }
      return;
    }
    const cur = engine.current();
    if (cur && cur.s !== lastS) {
      padCols[lastS]?.forEach((p) => p.classList.remove("now"));
      padCols[cur.s]?.forEach((p) => p.classList.add("now"));
      lastS = cur.s;
      posEl.textContent = String(cur.bar + 1).padStart(3, "0") + "." + (Math.floor(cur.s / 4) + 1);
      grid.querySelectorAll(".lane").forEach((l, r) => l.classList.toggle("muted", cur.mutes.includes(r)));
    }
  }

  select(0);
  requestAnimationFrame(loop);

  window.Player = { start: () => { engine.play(); }, open: () => setView("open"), setView };
})();
