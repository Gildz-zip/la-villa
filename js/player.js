/* MDR-808 — interfaz del reproductor */
(() => {
  const engine = (window.engine = new window.MDR.Engine());
  const root = document.getElementById("mdr");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  let userPaused = false; // si alguien pausa a mano, no volvemos a arrancar solos
  const list = window.VILLA.playlist.map((p, i) => ({
    ...p,
    letter: "ABCDEFGHIJKL"[i],
    code: "MDR-" + String(i + 1).padStart(2, "0"),
  }));
  let idx = 0;

  // Carriles del secuenciador: bandas de frecuencia que se leen de la canción
  const LANES = [
    { n: "KICK", lo: 40, hi: 110, k: 1.05, acc: 1.25 },
    { n: "BASS", lo: 110, hi: 300, k: 1.04, acc: 1.22 },
    { n: "CLAP", lo: 1000, hi: 3500, k: 1.08, acc: 1.3 },
    { n: "HATS", lo: 6000, hi: 14000, k: 1.06, acc: 1.3 },
  ];

  const icon = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4.5v16H6zM13.5 4H18v16h-4.5z"/></svg>',
    prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h3v16H5zM20 4v16L8.5 12z"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 4h3v16h-3zM4 4v16l11.5-8z"/></svg>',
  };

  root.innerHTML = `
    <button class="mdr__pill" data-act="expand" aria-label="Abrir reproductor">
      <canvas class="mdr__miniscope" width="120" height="36"></canvas>
      <span class="mdr__pilltxt"><b class="js-artist"></b><span class="js-title"></span></span>
    </button>
    <button class="mdr__pillplay" data-act="toggle" aria-label="Reproducir">${icon.play}</button>

    <div class="mdr__body">
      <div class="mdr__head">
        <span class="mdr__brand">MDR<span>-808</span></span>
        <span class="mdr__rec" aria-hidden="true">ON AIR</span>
        <button class="mdr__min" data-act="collapse" aria-label="Minimizar reproductor">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11h16v3H4z"/></svg>
        </button>
      </div>

      <div class="mdr__screen">
        <canvas class="mdr__scope" width="640" height="150"></canvas>
        <div class="mdr__lcd">
          <span class="mdr__code"><span class="js-code"></span><span class="js-bpm"></span></span>
          <span class="mdr__title js-title"></span>
          <span class="mdr__meta"><span class="js-artist"></span><span class="mdr__pos js-pos">0:00 / 0:00</span></span>
        </div>
        <div class="mdr__prog" role="slider" tabindex="0" aria-label="Posición de la canción" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
          <span class="mdr__progfill"></span>
        </div>
      </div>

      <div class="mdr__grid" aria-hidden="true">
        ${LANES.map((l, r) => `<div class="lane"><span class="lane__n">${l.n}</span>${Array.from({ length: 16 }, (_, s) => `<span class="pad" data-r="${r}" data-s="${s}"></span>`).join("")}</div>`).join("")}
      </div>
      <p class="mdr__hint">Los pads se encienden con el ritmo de la canción.</p>

      <div class="mdr__ctrl">
        <div class="mdr__transport">
          <button class="key" data-act="prev" aria-label="Canción anterior">${icon.prev}</button>
          <button class="key key--play" data-act="toggle" aria-label="Reproducir">${icon.play}</button>
          <button class="key" data-act="next" aria-label="Canción siguiente">${icon.next}</button>
        </div>
        <div class="knob" role="slider" tabindex="0" aria-label="Volumen" aria-valuemin="0" aria-valuemax="100" aria-valuenow="85">
          <span class="knob__cap"><span class="knob__mark"></span></span>
          <span class="knob__lbl">VOL</span>
        </div>
      </div>

      <div class="mdr__banks" role="group" aria-label="Canciones">
        ${list.map((t, i) => `<button class="bank" data-i="${i}" aria-label="${t.titulo}, ${t.artista}">${t.letter}</button>`).join("")}
      </div>
      <ol class="mdr__list">
        ${list.map((t, i) => `<li><button data-i="${i}"><b>${t.letter}</b><span>${t.titulo}<em>${t.artista}</em></span><i>${Math.round(t.bpm)}</i></button></li>`).join("")}
      </ol>
    </div>`;

  const $ = (s) => root.querySelector(s);
  const $$ = (s) => [...root.querySelectorAll(s)];
  const padCols = Array.from({ length: 16 }, (_, s) => $$(`.pad[data-s="${s}"]`));
  const prog = $(".mdr__prog"), progFill = $(".mdr__progfill"), posEl = $(".js-pos");

  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

  function clearGrid() { $$(".pad").forEach((p) => p.classList.remove("on", "acc", "now")); }

  function select(i, autoplay) {
    idx = (i + list.length) % list.length;
    const t = list[idx];
    $$(".js-code").forEach((e) => (e.textContent = t.code));
    $$(".js-title").forEach((e) => (e.textContent = t.titulo));
    $$(".js-artist").forEach((e) => (e.textContent = t.artista));
    $(".js-bpm").textContent = Math.round(t.bpm) + " BPM";
    $$(".bank").forEach((b, k) => b.classList.toggle("is-on", k === idx));
    $$(".mdr__list button").forEach((b, k) => b.classList.toggle("is-on", k === idx));
    clearGrid(); lastStep = -1; ema = null;
    engine.load(t, autoplay);
    updateTime();
  }

  /* ---- eventos ---- */
  root.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const act = b.dataset.act;
    if (act === "toggle") { userPaused = engine.playing; engine.toggle(); }
    else if (act === "next") select(idx + 1, true);
    else if (act === "prev") (engine.time > 4 ? engine.seek(0) : select(idx - 1, true));
    else if (act === "expand") setView("open");
    else if (act === "collapse") setView("mini");
    else if (b.dataset.i !== undefined) select(+b.dataset.i, true);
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
    if (!on) { document.documentElement.style.setProperty("--beat", 0); padCols.flat().forEach((p) => p.classList.remove("now")); }
    if ("mediaSession" in navigator) navigator.mediaSession.playbackState = on ? "playing" : "paused";
  });
  engine.on("ended", () => select(idx + 1, true));
  engine.on("time", updateTime);

  if ("mediaSession" in navigator) {
    const ms = navigator.mediaSession;
    try {
      ms.setActionHandler("play", () => engine.play());
      ms.setActionHandler("pause", () => { userPaused = true; engine.stop(); });
      ms.setActionHandler("nexttrack", () => select(idx + 1, true));
      ms.setActionHandler("previoustrack", () => select(idx - 1, true));
    } catch (e) {}
  }

  // Barra espaciadora = play/pausa (si no estás escribiendo)
  document.addEventListener("keydown", (e) => {
    if (e.code === "Space" && !e.target.closest("input, textarea, button, [role=slider], #gate")) {
      e.preventDefault(); userPaused = engine.playing; engine.toggle();
    }
  });

  /* ---- progreso ---- */
  function updateTime() {
    const d = engine.duration, t = engine.time;
    posEl.textContent = `${fmt(t)} / ${d ? fmt(d) : "--:--"}`;
    const pct = d ? (t / d) * 100 : 0;
    progFill.style.width = pct + "%";
    prog.setAttribute("aria-valuenow", Math.round(pct));
    prog.setAttribute("aria-valuetext", `${fmt(t)} de ${d ? fmt(d) : "--:--"}`);
  }
  prog.addEventListener("pointerdown", (e) => {
    const seekAt = (ev) => { const r = prog.getBoundingClientRect(); engine.seek((ev.clientX - r.left) / r.width); };
    seekAt(e);
    prog.setPointerCapture(e.pointerId);
    const up = () => { prog.removeEventListener("pointermove", seekAt); prog.removeEventListener("pointerup", up); };
    prog.addEventListener("pointermove", seekAt);
    prog.addEventListener("pointerup", up);
  });
  prog.addEventListener("keydown", (e) => {
    const d = engine.duration; if (!d) return;
    const step = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[e.key];
    if (step) { e.preventDefault(); engine.seek((engine.time + step) / d); }
  });

  /* ---- knob de volumen ---- */
  const knob = $(".knob"), cap = $(".knob__cap");
  let vol = 0.85;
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

  /* ---- bucle visual: osciloscopio, pads a tempo y --beat ---- */
  const scope = $(".mdr__scope"), sctx = scope.getContext("2d");
  const mini = $(".mdr__miniscope"), mctx = mini.getContext("2d");
  const acento = getComputedStyle(document.documentElement).getPropertyValue("--rojo").trim() || "#ff2b2b";
  let wave, freq, bins, lastStep = -1, ema = null;

  function drawWave(ctx, w, h, lw) {
    ctx.clearRect(0, 0, w, h);
    ctx.lineWidth = lw;
    ctx.strokeStyle = acento;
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

  function bandLevels() {
    return bins.map(([a, b]) => { let m = 0; for (let i = a; i <= b; i++) m += freq[i]; return m / (b - a + 1); });
  }

  function loop() {
    requestAnimationFrame(loop);
    const a = engine.analyser;
    if (a) {
      wave ||= new Uint8Array(a.fftSize);
      freq ||= new Uint8Array(a.frequencyBinCount);
      if (!bins) {
        const hz = engine.ctx.sampleRate / a.fftSize;
        bins = LANES.map((l) => [Math.max(1, Math.round(l.lo / hz)), Math.round(l.hi / hz)]);
      }
      a.getByteTimeDomainData(wave);
      a.getByteFrequencyData(freq);
    }
    const open = root.dataset.view === "open";
    if (open) drawWave(sctx, scope.width, scope.height, 3);
    else drawWave(mctx, mini.width, mini.height, 2);
    if (!engine.playing || !freq) return;

    const lv = bandLevels();
    if (!reduced) {
      const e = Math.max(0, (lv[0] - 150) / 105);
      document.documentElement.style.setProperty("--beat", e.toFixed(3));
    }

    // paso actual (semicorchea) según el tempo de la canción
    const t = list[idx];
    const pos = ((engine.time - (t.offset || 0)) * t.bpm) / 15;
    const s = ((Math.floor(pos) % 16) + 16) % 16;
    if (s === lastStep) return;
    ema ||= lv.slice();
    padCols[lastStep]?.forEach((p) => p.classList.remove("now"));
    padCols[s].forEach((p, r) => {
      const L = LANES[r], v = lv[r], m = ema[r];
      p.classList.toggle("on", v > m * L.k + 3);
      p.classList.toggle("acc", v > m * L.acc + 8);
      p.classList.add("now");
      ema[r] = m * 0.9 + v * 0.1;
    });
    lastStep = s;
  }

  select(0, false);
  requestAnimationFrame(loop);

  /* ---- arranque automático ----
     Los navegadores solo dejan sonar audio después de un gesto (toque, clic o tecla).
     Si el navegador lo permite, suena al abrir; si no, suena con el primer toque en la página. */
  function autostart() {
    engine.init();
    const live = () => !engine.el.paused && (!engine.ctx || engine.ctx.state === "running");
    if (!engine.ctx || engine.ctx.state === "running") engine.play();
    const evs = ["pointerup", "click", "touchend", "keydown"];
    const done = () => { root.classList.remove("is-waiting"); evs.forEach((ev) => removeEventListener(ev, kick, true)); };
    function kick(e) {
      if (live() || userPaused) return done();
      if (e.target.closest && e.target.closest('#mdr [data-act="toggle"]')) return; // ese botón ya lo gestiona
      engine.play();
    }
    root.classList.add("is-waiting");
    evs.forEach((ev) => addEventListener(ev, kick, true));
    engine.on("state", (on) => { if (on && live()) done(); });
    engine.el.addEventListener("playing", () => { if (live()) done(); });
    engine.ctx && engine.ctx.addEventListener && engine.ctx.addEventListener("statechange", () => { if (live()) done(); });
    setTimeout(() => { if (live()) done(); }, 1500);
  }

  window.Player = { start: () => engine.play(), autostart, open: () => setView("open"), setView };
})();
