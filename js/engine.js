/* =====================================================================
   MDR-808 — motor de audio. Todas las pistas "synth" se generan en
   directo con Web Audio: no hay archivos de música, nada que descargar.
   ===================================================================== */
(() => {
  const N = (semi, base = 55) => base * Math.pow(2, semi / 12); // A1 = 55 Hz

  class Engine {
    constructor() {
      this.ctx = null;
      this.track = null;
      this.playing = false;
      this.step = 0;
      this.bar = 0;
      this.queue = [];
      this.vol = 0.8;
      this.listeners = {};
      this.fileEl = null;
    }

    on(ev, fn) { (this.listeners[ev] ||= []).push(fn); }
    emit(ev, d) { (this.listeners[ev] || []).forEach((f) => f(d)); }

    init() {
      if (this.ctx) return;
      const ctx = (this.ctx = new (window.AudioContext || window.webkitAudioContext)());
      this.out = ctx.createGain();
      this.out.gain.value = this.vol;
      this.comp = ctx.createDynamicsCompressor();
      this.comp.threshold.value = -16;
      this.comp.knee.value = 8;
      this.comp.ratio.value = 4;
      this.comp.attack.value = 0.004;
      this.comp.release.value = 0.16;
      this.analyser = ctx.createAnalyser();
      this.analyser.fftSize = 2048;
      this.analyser.smoothingTimeConstant = 0.7;
      this.bus = ctx.createGain();
      this.bus.gain.value = 0.9;
      this.bus.connect(this.comp);
      this.comp.connect(this.out);
      this.out.connect(this.analyser);
      this.analyser.connect(ctx.destination);

      // Delay (envío)
      this.dly = ctx.createDelay(2);
      this.dlyFb = ctx.createGain();
      this.dlyFilt = ctx.createBiquadFilter();
      this.dlyFilt.type = "bandpass";
      this.dlyFilt.frequency.value = 1400;
      this.dlyFilt.Q.value = 0.6;
      this.dlySend = ctx.createGain();
      this.dlyWet = ctx.createGain();
      this.dlyWet.gain.value = 0.55;
      this.dlySend.connect(this.dly);
      this.dly.connect(this.dlyFilt);
      this.dlyFilt.connect(this.dlyFb);
      this.dlyFb.connect(this.dly);
      this.dlyFilt.connect(this.dlyWet);
      this.dlyWet.connect(this.bus);

      // Reverb (envío)
      this.rev = ctx.createConvolver();
      this.rev.buffer = this.impulse(2.6, 2.4);
      this.revSend = ctx.createGain();
      this.revWet = ctx.createGain();
      this.revWet.gain.value = 0.35;
      this.revSend.connect(this.rev);
      this.rev.connect(this.revWet);
      this.revWet.connect(this.bus);

      // Ruido
      const len = ctx.sampleRate * 2;
      this.noise = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

      this.shapers = {};
    }

    impulse(sec, decay) {
      const ctx = this.ctx, len = ctx.sampleRate * sec;
      const b = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let c = 0; c < 2; c++) {
        const d = b.getChannelData(c);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
      }
      return b;
    }

    shaper(k) {
      if (this.shapers[k]) return this.shapers[k];
      const ctx = this.ctx, n = 2048, curve = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const x = (i * 2) / n - 1;
        curve[i] = ((1 + k) * x) / (1 + k * Math.abs(x));
      }
      const ws = ctx.createWaveShaper();
      ws.curve = curve;
      ws.oversample = "2x";
      ws.connect(this.bus);
      return (this.shapers[k] = ws);
    }

    setVolume(v) {
      this.vol = v;
      if (this.out) this.out.gain.setTargetAtTime(v, this.ctx.currentTime, 0.03);
      if (this.fileEl && !this.fileNode) this.fileEl.volume = v;
    }

    /* ---------------- instrumentos ---------------- */
    env(g, t, peak, a, d) {
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + a);
      g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
    }
    noiseSrc(t, dur) {
      const s = this.ctx.createBufferSource();
      s.buffer = this.noise;
      s.start(t, Math.random() * 1.5, dur + 0.05);
      return s;
    }
    pan(v) {
      const p = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
      if (p) p.pan.value = v;
      return p;
    }

    kick(t, o = {}) {
      const { f = 48, start = 160, decay = 0.42, gain = 1, drive = 0, sweep = 0.075 } = o;
      const ctx = this.ctx, osc = ctx.createOscillator(), g = ctx.createGain();
      osc.frequency.setValueAtTime(start, t);
      osc.frequency.exponentialRampToValueAtTime(f, t + sweep);
      g.gain.setValueAtTime(gain, t);
      g.gain.setTargetAtTime(gain * 0.6, t + 0.02, 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
      osc.connect(g).connect(drive ? this.shaper(drive) : this.bus);
      osc.start(t);
      osc.stop(t + decay + 0.02);
      // click
      const n = this.noiseSrc(t, 0.01), hp = ctx.createBiquadFilter(), ng = ctx.createGain();
      hp.type = "highpass"; hp.frequency.value = 3500;
      this.env(ng, t, 0.25 * gain, 0.001, 0.012);
      n.connect(hp).connect(ng).connect(this.bus);
    }

    rumble(t, o = {}) {
      const { f = 46, dur = 0.12, gain = 0.5 } = o;
      const ctx = this.ctx, osc = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(f * 1.4, t);
      osc.frequency.exponentialRampToValueAtTime(f, t + 0.03);
      lp.type = "lowpass"; lp.frequency.value = 180; lp.Q.value = 2;
      this.env(g, t, gain, 0.008, dur);
      osc.connect(lp).connect(g);
      g.connect(this.shaper(6));
      g.connect(this.revSend);
      osc.start(t); osc.stop(t + dur + 0.05);
    }

    hat(t, o = {}) {
      const { open = false, gain = 0.22, tone = 8000, p = 0 } = o;
      const ctx = this.ctx, dur = open ? 0.22 : 0.045;
      const n = this.noiseSrc(t, dur), hp = ctx.createBiquadFilter(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
      hp.type = "highpass"; hp.frequency.value = tone;
      bp.type = "peaking"; bp.frequency.value = 10000; bp.gain.value = 6;
      this.env(g, t, gain, 0.001, dur);
      const pn = this.pan(p);
      n.connect(hp).connect(bp).connect(g);
      if (pn) g.connect(pn).connect(this.bus); else g.connect(this.bus);
    }

    clap(t, o = {}) {
      const { gain = 0.55, rev = 0.4 } = o;
      const ctx = this.ctx, n = this.noiseSrc(t, 0.3), bp = ctx.createBiquadFilter(), g = ctx.createGain();
      bp.type = "bandpass"; bp.frequency.value = 1250; bp.Q.value = 1.1;
      g.gain.setValueAtTime(0.0001, t);
      [0, 0.011, 0.022].forEach((o2) => {
        g.gain.setValueAtTime(gain, t + o2);
        g.gain.exponentialRampToValueAtTime(gain * 0.25, t + o2 + 0.009);
      });
      g.gain.setValueAtTime(gain, t + 0.031);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      n.connect(bp).connect(g);
      g.connect(this.bus);
      const s = ctx.createGain(); s.gain.value = rev; g.connect(s).connect(this.revSend);
    }

    snare(t, o = {}) {
      const { gain = 0.5, tone = 185, dur = 0.16, rev = 0.25 } = o;
      const ctx = this.ctx, n = this.noiseSrc(t, dur), hp = ctx.createBiquadFilter(), g = ctx.createGain();
      hp.type = "highpass"; hp.frequency.value = 1400;
      this.env(g, t, gain, 0.001, dur);
      n.connect(hp).connect(g).connect(this.bus);
      const osc = ctx.createOscillator(), og = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(tone * 1.3, t);
      osc.frequency.exponentialRampToValueAtTime(tone, t + 0.03);
      this.env(og, t, gain * 0.7, 0.001, 0.09);
      osc.connect(og).connect(this.bus);
      osc.start(t); osc.stop(t + 0.15);
      const s = ctx.createGain(); s.gain.value = rev; g.connect(s).connect(this.revSend);
    }

    rim(t, o = {}) {
      const { gain = 0.3, f = 1700, p = 0, dly = 0 } = o;
      const ctx = this.ctx, osc = ctx.createOscillator(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
      osc.type = "square"; osc.frequency.value = f;
      bp.type = "bandpass"; bp.frequency.value = f; bp.Q.value = 4;
      this.env(g, t, gain, 0.001, 0.035);
      const pn = this.pan(p);
      osc.connect(bp).connect(g);
      (pn ? g.connect(pn) : g).connect(this.bus);
      if (dly) { const s = ctx.createGain(); s.gain.value = dly; g.connect(s).connect(this.dlySend); }
      osc.start(t); osc.stop(t + 0.06);
    }

    tom(t, o = {}) {
      const { f = 110, gain = 0.6, decay = 0.32, p = 0 } = o;
      const ctx = this.ctx, osc = ctx.createOscillator(), g = ctx.createGain();
      osc.frequency.setValueAtTime(f * 1.7, t);
      osc.frequency.exponentialRampToValueAtTime(f, t + 0.06);
      this.env(g, t, gain, 0.002, decay);
      const pn = this.pan(p);
      osc.connect(g);
      (pn ? g.connect(pn) : g).connect(this.bus);
      const s = ctx.createGain(); s.gain.value = 0.25; g.connect(s).connect(this.revSend);
      osc.start(t); osc.stop(t + decay + 0.05);
    }

    shaker(t, o = {}) {
      const { gain = 0.12, p = 0.2 } = o;
      const ctx = this.ctx, n = this.noiseSrc(t, 0.08), bp = ctx.createBiquadFilter(), g = ctx.createGain();
      bp.type = "bandpass"; bp.frequency.value = 6500; bp.Q.value = 1.5;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
      const pn = this.pan(p);
      n.connect(bp).connect(g);
      (pn ? g.connect(pn) : g).connect(this.bus);
    }

    sub(t, o = {}) {
      const { f = 55, from = 0, dur = 0.5, gain = 0.6, drive = 3, glide = 0.09 } = o;
      const ctx = this.ctx, osc = ctx.createOscillator(), g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(from || f, t);
      if (from) osc.frequency.exponentialRampToValueAtTime(f, t + glide);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain, t + 0.006);
      g.gain.setValueAtTime(gain, t + dur * 0.6);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g).connect(this.shaper(drive));
      osc.start(t); osc.stop(t + dur + 0.02);
    }

    chord(t, freqs, o = {}) {
      const { dur = 0.25, gain = 0.12, cutoff = 1800, type = "sawtooth", dly = 0, rev = 0, attack = 0.004, res = 2, detune = 9 } = o;
      const ctx = this.ctx, lp = ctx.createBiquadFilter(), g = ctx.createGain();
      lp.type = "lowpass"; lp.frequency.value = cutoff; lp.Q.value = res;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain, t + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t + attack + dur);
      freqs.forEach((f) => [-detune, detune].forEach((dt) => {
        const o2 = ctx.createOscillator();
        o2.type = type; o2.frequency.value = f; o2.detune.value = dt;
        o2.connect(lp); o2.start(t); o2.stop(t + attack + dur + 0.05);
      }));
      lp.connect(g).connect(this.bus);
      if (dly) { const s = ctx.createGain(); s.gain.value = dly; g.connect(s).connect(this.dlySend); }
      if (rev) { const s = ctx.createGain(); s.gain.value = rev; g.connect(s).connect(this.revSend); }
    }

    pluck(t, f, o = {}) {
      const { gain = 0.16, dur = 0.35, rev = 0.3, dly = 0.2 } = o;
      const ctx = this.ctx, a = ctx.createOscillator(), b = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
      a.type = "triangle"; b.type = "sine";
      a.frequency.value = f; b.frequency.value = f * 2.005;
      lp.type = "lowpass"; lp.frequency.setValueAtTime(f * 8, t); lp.frequency.exponentialRampToValueAtTime(f * 1.5, t + dur);
      this.env(g, t, gain, 0.002, dur);
      a.connect(lp); b.connect(lp); lp.connect(g).connect(this.bus);
      if (rev) { const s = ctx.createGain(); s.gain.value = rev; g.connect(s).connect(this.revSend); }
      if (dly) { const s = ctx.createGain(); s.gain.value = dly; g.connect(s).connect(this.dlySend); }
      a.start(t); b.start(t); a.stop(t + dur + 0.05); b.stop(t + dur + 0.05);
    }

    riser(t, dur, gain = 0.18) {
      const ctx = this.ctx, n = this.noiseSrc(t, dur), bp = ctx.createBiquadFilter(), g = ctx.createGain();
      bp.type = "bandpass"; bp.Q.value = 3;
      bp.frequency.setValueAtTime(300, t);
      bp.frequency.exponentialRampToValueAtTime(9000, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain, t + dur * 0.95);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.02);
      n.connect(bp).connect(g).connect(this.bus);
      const s = ctx.createGain(); s.gain.value = 0.5; g.connect(s).connect(this.revSend);
    }

    // Voz mono tipo 303 (acid)
    acidStart() {
      const ctx = this.ctx;
      this.acid = { osc: ctx.createOscillator(), f: ctx.createBiquadFilter(), v: ctx.createGain() };
      const a = this.acid;
      a.osc.type = "sawtooth";
      a.f.type = "lowpass"; a.f.Q.value = 17; a.f.frequency.value = 400;
      a.v.gain.value = 0;
      a.osc.connect(a.f).connect(a.v).connect(this.shaper(2.5));
      const s = ctx.createGain(); s.gain.value = 0.18; a.v.connect(s).connect(this.dlySend);
      a.osc.start();
    }
    acidNote(t, f, { accent = false, slide = false, prevSlide = false, len = 0.1, cutoff = 500, env = 2200 } = {}) {
      const a = this.acid; if (!a) return;
      if (prevSlide) a.osc.frequency.setTargetAtTime(f, t, 0.025);
      else a.osc.frequency.setValueAtTime(f, t);
      const peak = cutoff + env * (accent ? 1.7 : 1);
      a.f.frequency.cancelScheduledValues(t);
      a.f.frequency.setValueAtTime(peak, t);
      a.f.frequency.setTargetAtTime(cutoff, t + 0.005, accent ? 0.09 : 0.06);
      if (!prevSlide) a.v.gain.setTargetAtTime(accent ? 0.42 : 0.28, t, 0.002);
      if (!slide) a.v.gain.setTargetAtTime(0, t + len, 0.012);
    }
    acidStop() {
      if (!this.acid) return;
      try { this.acid.v.gain.setTargetAtTime(0, this.ctx.currentTime, 0.01); this.acid.osc.stop(this.ctx.currentTime + 0.1); } catch (e) {}
      this.acid = null;
    }

    // Crujido de vinilo
    crackleStart(gain = 0.05) {
      const ctx = this.ctx, len = ctx.sampleRate * 3, b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < len; i++) {
        d[i] = (Math.random() * 2 - 1) * 0.02;
        if (Math.random() < 0.0006) { const amp = Math.random(); for (let j = 0; j < 30 && i + j < len; j++) d[i + j] += (Math.random() * 2 - 1) * amp * (1 - j / 30); }
      }
      const s = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = b; s.loop = true;
      lp.type = "lowpass"; lp.frequency.value = 5000;
      g.gain.value = gain;
      s.connect(lp).connect(g).connect(this.bus);
      s.start();
      this.crackle = s;
    }
    crackleStop() { try { this.crackle && this.crackle.stop(); } catch (e) {} this.crackle = null; }

    /* ---------------- secuenciador ---------------- */
    load(track) {
      const wasPlaying = this.playing;
      this.stop(true);
      this.track = track;
      this.step = 0; this.bar = 0;
      this.emit("load", track);
      if (wasPlaying) this.play();
    }

    play() {
      this.init();
      if (this.ctx.state === "suspended") this.ctx.resume();
      if (!this.track) return;
      if (this.track.type === "file") return this.playFile();
      const tr = this.track;
      const beat = 60 / tr.bpm;
      this.dly.delayTime.setValueAtTime(tr.delay ? tr.delay * beat : beat * 0.75, this.ctx.currentTime);
      this.dlyFb.gain.setValueAtTime(tr.feedback ?? 0.42, this.ctx.currentTime);
      tr.setup && tr.setup(this);
      this.playing = true;
      this.nextTime = this.ctx.currentTime + 0.06;
      this.timer = setInterval(() => this.tick(), 25);
      this.tick();
      this.emit("state", true);
    }

    stop(silent) {
      clearInterval(this.timer);
      if (this.track && this.track.type === "file" && this.fileEl) this.fileEl.pause();
      if (this.track && this.track.teardown && this.ctx) this.track.teardown(this);
      this.acidStop(); this.crackleStop();
      this.queue = [];
      const was = this.playing;
      this.playing = false;
      if (!silent || was) this.emit("state", false);
    }

    toggle() { this.playing ? this.stop() : this.play(); }

    tick() {
      const tr = this.track, sp = 60 / tr.bpm / 4;
      while (this.nextTime < this.ctx.currentTime + 0.12) {
        const s = this.step, t = this.nextTime + (s % 2 ? (tr.swing || 0) * sp : 0);
        const mutes = tr.mutes ? tr.mutes(this.bar) : [];
        tr.lanes.forEach((ln, i) => {
          const v = ln.steps[s];
          if (v && !mutes.includes(i)) ln.play(this, t, v, s, this.bar);
        });
        tr.extra && tr.extra(this, t, s, this.bar, mutes);
        this.queue.push({ s, t, bar: this.bar, mutes });
        this.nextTime += sp;
        this.step = (s + 1) % 16;
        if (this.step === 0) this.bar++;
      }
    }

    // Devuelve el último paso que ya ha sonado (para pintar la UI)
    current() {
      if (!this.ctx) return null;
      const now = this.ctx.currentTime;
      let cur = null;
      while (this.queue.length && this.queue[0].t <= now) cur = this.queue.shift();
      return cur;
    }

    /* ---------------- canciones en archivo ---------------- */
    playFile() {
      const tr = this.track;
      if (!this.fileEl) {
        this.fileEl = new Audio();
        this.fileEl.crossOrigin = "anonymous";
        this.fileEl.addEventListener("ended", () => this.emit("ended"));
        try {
          this.fileNode = this.ctx.createMediaElementSource(this.fileEl);
          this.fileNode.connect(this.bus);
        } catch (e) { this.fileNode = null; }
      }
      if (this.fileEl.dataset.src !== tr.src) { this.fileEl.src = tr.src; this.fileEl.dataset.src = tr.src; }
      this.fileEl.play().catch(() => {});
      this.playing = true;
      this.emit("state", true);
    }
  }

  /* =================================================================
     PISTAS — 4 carriles visibles (16 pasos) + extras ocultos
     ================================================================= */
  const four = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];
  const rnd = (a, b) => a + Math.random() * (b - a);

  const TRACKS = {
    rumble: {
      id: "rumble", code: "MDR-01", titulo: "Rumble en la masía", estilo: "Hard techno", bpm: 142, swing: 0,
      lanes: [
        { n: "KICK", steps: [...four], play: (e, t) => e.kick(t, { f: 46, start: 190, decay: 0.38, drive: 4, gain: 0.95 }) },
        { n: "RUMB", steps: [0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1], play: (e, t, v, s) => e.rumble(t, { f: 46, gain: s % 4 === 1 ? 0.55 : 0.38 }) },
        { n: "HATS", steps: [1, 0, 2, 1, 1, 0, 2, 1, 1, 0, 2, 1, 1, 0, 2, 1], play: (e, t, v, s) => e.hat(t, { open: v === 2, gain: v === 2 ? 0.2 : 0.09, p: s % 4 === 3 ? 0.35 : -0.15 }) },
        { n: "CLAP", steps: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0], play: (e, t) => e.clap(t, { gain: 0.5, rev: 0.5 }) },
      ],
      mutes: (bar) => {
        const p = bar % 32;
        if (bar < 4) return [1, 3];
        if (p >= 24 && p < 28) return [0, 1];
        return [];
      },
      extra: (e, t, s, bar) => {
        const p = bar % 32;
        if (s === 14 && bar % 2 === 1 && bar >= 8) e.chord(t, [N(3, 110), N(10, 110), N(15, 110)], { dur: 0.16, gain: 0.07, cutoff: 1400, dly: 0.5, rev: 0.3 });
        if (p === 26 && s === 0) e.riser(t, (60 / 142) * 8, 0.2);
      },
    },

    acid: {
      id: "acid", code: "MDR-02", titulo: "Cloro ácido", estilo: "Acid techno", bpm: 132, swing: 0.06, feedback: 0.35,
      lanes: [
        { n: "KICK", steps: [...four], play: (e, t) => e.kick(t, { f: 50, start: 150, decay: 0.42, drive: 1.5 }) },
        { n: "HATS", steps: [0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 1, 0, 0, 1, 1, 1], play: (e, t, v, s) => e.hat(t, { open: s % 4 === 2, gain: s % 4 === 2 ? 0.16 : 0.08 }) },
        { n: "CLAP", steps: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1], play: (e, t, v, s) => e.clap(t, { gain: s === 15 ? 0.2 : 0.45 }) },
        { n: "303", steps: [2, 0, 1, 1, 1, 2, 0, 1, 2, 1, 1, 0, 1, 1, 2, 1], play: () => {} },
      ],
      semis: [0, 0, 12, 0, 3, 15, 0, 10, 0, 0, 12, 7, 0, 3, 19, 12],
      slides: [0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0],
      setup: (e) => e.acidStart(),
      teardown: (e) => e.acidStop(),
      mutes: (bar) => (bar < 2 ? [0, 2] : bar % 16 >= 12 && bar % 16 < 14 ? [0] : []),
      extra(e, t, s, bar, mutes) {
        const lane = this.lanes[3];
        const v = lane.steps[s];
        if (!v || mutes.includes(3)) return;
        const prev = lane.steps[(s + 15) % 16] && this.slides[(s + 15) % 16];
        const sweep = 260 + 900 * (0.5 + 0.5 * Math.sin((bar * 16 + s) / 64));
        e.acidNote(t, N(this.semis[s]), { accent: v === 2, slide: !!this.slides[s], prevSlide: !!prev, len: (60 / 132 / 4) * 0.55, cutoff: sweep, env: 1800 + sweep });
      },
    },

    tribu: {
      id: "tribu", code: "MDR-03", titulo: "Tribu del Rey", estilo: "Tribal hardgroove", bpm: 136, swing: 0.12,
      lanes: [
        { n: "KICK", steps: [...four], play: (e, t) => e.kick(t, { f: 52, start: 140, decay: 0.36, drive: 2 }) },
        { n: "TOMS", steps: [0, 0, 3, 0, 0, 2, 0, 3, 0, 0, 2, 0, 3, 0, 1, 2], play: (e, t, v) => e.tom(t, { f: [0, 88, 132, 196][v], gain: 0.5, p: [0, -0.4, 0.1, 0.45][v] }) },
        { n: "RIM", steps: [0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], play: (e, t, v, s) => e.rim(t, { gain: 0.22, f: 1650, p: s < 8 ? -0.5 : 0.5, dly: 0.35 }) },
        { n: "SHKR", steps: [1, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1], play: (e, t, v) => e.shaker(t, { gain: v === 2 ? 0.16 : 0.07, p: 0.3 }) },
      ],
      delay: 0.5, feedback: 0.4,
      mutes: (bar) => (bar < 4 ? [0] : bar % 16 >= 14 ? [0] : []),
      extra: (e, t, s, bar) => {
        if (s % 4 === 2 && bar >= 4 && bar % 16 < 14) e.sub(t, { f: 49, dur: 0.14, gain: 0.45, drive: 4 });
        if ((s === 4 || s === 12) && bar >= 8) e.clap(t, { gain: 0.38, rev: 0.6 });
        if (s === 0 && bar % 8 === 7) e.chord(t, [N(10, 220), N(15, 220)], { dur: 1.2, gain: 0.05, type: "square", cutoff: 900, attack: 0.2, rev: 0.7, res: 6 });
      },
    },

    dembow: {
      id: "dembow", code: "MDR-04", titulo: "Dembow 250.000", estilo: "Dembow · urbano", bpm: 96, swing: 0,
      lanes: [
        { n: "KICK", steps: [...four], play: (e, t) => e.kick(t, { f: 55, start: 120, decay: 0.3, gain: 0.85 }) },
        { n: "SNR", steps: [0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 0], play: (e, t) => e.snare(t, { gain: 0.42, tone: 210, dur: 0.12, rev: 0.15 }) },
        { n: "HATS", steps: [1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1], play: (e, t, v, s) => e.hat(t, { gain: s % 2 ? 0.06 : 0.1, tone: 7000 }) },
        { n: "808", steps: [1, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 1, 0], play: (e, t, v, s, bar) => {
          const root = [0, -4, 3, -2][bar % 4]; // Am F C G
          e.sub(t, { f: N(root - 12 + 12, 55), dur: s === 0 ? 0.55 : 0.28, gain: 0.55, drive: 2.5 });
        } },
      ],
      mutes: (bar) => (bar < 2 ? [0, 3] : []),
      extra: (e, t, s, bar) => {
        const chords = [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5]][bar % 4];
        if ([0, 3, 6, 10, 12].includes(s)) chords.forEach((c, i) => e.pluck(t + i * 0.004, N(c + 12, 220), { gain: 0.07, dur: 0.28, rev: 0.25, dly: 0.12 }));
        if (s === 0 && bar % 8 === 0 && bar > 0) e.chord(t, [N(0, 440), N(7, 440)], { dur: 0.6, gain: 0.03, type: "triangle", cutoff: 3000, rev: 0.8 });
      },
    },

    drill: {
      id: "drill", code: "MDR-05", titulo: "Drill de madrugada", estilo: "Drill", bpm: 142, swing: 0, delay: 1, feedback: 0.3,
      lanes: [
        { n: "KICK", steps: [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0], play: (e, t) => e.kick(t, { f: 50, start: 130, decay: 0.25, gain: 0.8 }) },
        { n: "SNR", steps: [0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1], play: (e, t, v, s) => e.snare(t, { gain: s === 15 ? 0.18 : 0.5, tone: 230, dur: 0.2, rev: 0.35 }) },
        { n: "HATS", steps: [1, 0, 1, 2, 1, 0, 1, 0, 1, 0, 2, 1, 1, 0, 1, 2], play: (e, t, v) => {
          const sp = 60 / 142 / 4;
          if (v === 2) [0, 1, 2].forEach((k) => e.hat(t + (k * sp) / 3, { gain: 0.05 + k * 0.02, tone: 8500 }));
          else e.hat(t, { gain: 0.08, tone: 8500 });
        } },
        { n: "808", steps: [1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0], play: (e, t, v, s, bar) => {
          const notes = { 0: [-3, 0], 3: [-3, 4], 6: [2, -3], 10: [-5, 0], 13: [0, -5] }[s] || [-3, 0];
          const prog = [0, 0, -2, -4][bar % 4];
          e.sub(t, { f: N(notes[0] + prog, 55), from: notes[1] ? N(notes[0] + prog + notes[1], 55) : 0, dur: 0.45, gain: 0.62, drive: 3, glide: 0.07 });
        } },
      ],
      mutes: (bar) => (bar < 2 ? [0, 3] : []),
      extra: (e, t, s, bar) => {
        // Melodía oscura de campana
        const mel = [9, null, 12, null, 8, null, 9, null, 5, null, 8, null, 3, null, 5, null];
        const prog = [0, 0, -2, -4][bar % 4];
        if (mel[s] !== null && s % 2 === 0) e.pluck(t, N(mel[s] + prog, 440), { gain: 0.045, dur: 0.5, rev: 0.6, dly: 0.25 });
        if (s === 0 && bar % 2 === 0) e.chord(t, [N(prog - 3, 220), N(prog, 220), N(prog + 4, 220)], { dur: 2.8, gain: 0.025, cutoff: 700, attack: 0.6, rev: 0.6, type: "sawtooth" });
      },
    },

    dub: {
      id: "dub", code: "MDR-06", titulo: "Dub al amanecer", estilo: "Dub techno", bpm: 120, swing: 0.05, delay: 0.75, feedback: 0.58,
      lanes: [
        { n: "KICK", steps: [...four], play: (e, t) => e.kick(t, { f: 48, start: 110, decay: 0.5, gain: 0.8 }) },
        { n: "HATS", steps: [0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 1, 0, 0, 0, 1, 0], play: (e, t, v, s) => e.hat(t, { gain: 0.07, tone: 6500, p: s % 8 === 7 ? 0.5 : 0 }) },
        { n: "CHRD", steps: [0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0], play: (e, t, v, s, bar) => {
          const cut = 500 + 700 * (0.5 + 0.5 * Math.sin(bar / 3));
          e.chord(t, [N(3, 220), N(7, 220), N(10, 220), N(14, 220)], { dur: 0.14, gain: 0.09, cutoff: cut, dly: 0.8, rev: 0.4, res: 3 });
        } },
        { n: "RIM", steps: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0], play: (e, t) => e.rim(t, { gain: 0.12, f: 1100, dly: 0.5 }) },
      ],
      setup: (e) => e.crackleStart(0.06),
      teardown: (e) => e.crackleStop(),
      mutes: (bar) => (bar < 4 ? [0] : []),
      extra: (e, t, s, bar) => {
        if (s === 0) e.sub(t, { f: N(3, 55), dur: 0.9, gain: 0.32, drive: 1.2 });
        if (s === 8) e.sub(t, { f: N(3, 55), dur: 0.4, gain: 0.22, drive: 1.2 });
      },
    },
  };

  window.MDR = { Engine, TRACKS };
})();
