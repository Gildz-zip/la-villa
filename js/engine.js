/* =====================================================================
   MDR-808 — motor de audio: reproduce las canciones de la lista y
   expone un analizador para el osciloscopio, los pads y el pulso.
   ===================================================================== */
(() => {
  class Engine {
    constructor() {
      this.ctx = null;
      this.track = null;
      this.playing = false;
      this.vol = 0.85;
      this.listeners = {};
      const el = (this.el = new Audio());
      el.preload = "auto";
      el.crossOrigin = "anonymous";
      el.addEventListener("ended", () => this.emit("ended"));
      el.addEventListener("timeupdate", () => this.emit("time"));
      el.addEventListener("loadedmetadata", () => this.emit("time"));
      el.addEventListener("pause", () => { if (this.playing && !el.ended) { this.playing = false; this.emit("state", false); } });
      el.addEventListener("play", () => { if (!this.playing) { this.playing = true; this.emit("state", true); } });
    }

    on(ev, fn) { (this.listeners[ev] ||= []).push(fn); }
    emit(ev, d) { (this.listeners[ev] || []).forEach((f) => f(d)); }

    // Se llama dentro de un clic: los navegadores solo dejan sonar audio tras un gesto
    init() {
      if (this.ctx) return;
      try {
        const ctx = (this.ctx = new (window.AudioContext || window.webkitAudioContext)());
        this.src = ctx.createMediaElementSource(this.el);
        this.out = ctx.createGain();
        this.out.gain.value = this.vol;
        this.analyser = ctx.createAnalyser();
        this.analyser.fftSize = 2048;
        this.analyser.smoothingTimeConstant = 0.45;
        this.src.connect(this.out);
        this.out.connect(this.analyser);
        this.analyser.connect(ctx.destination);
      } catch (e) {
        this.ctx = null; // sin Web Audio: suena igual, sin visualizador
        this.el.volume = this.vol;
      }
    }

    load(track, autoplay) {
      this.track = track;
      if (this.el.dataset.src !== track.src) {
        this.el.src = track.src;
        this.el.dataset.src = track.src;
      }
      this.emit("load", track);
      this.mediaSession(track);
      if (autoplay) this.play();
    }

    play() {
      this.init();
      if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
      this.playing = true;
      this.emit("state", true);
      const p = this.el.play();
      if (p && p.catch) p.catch(() => { this.playing = false; this.emit("state", false); });
    }

    stop() {
      this.el.pause();
      this.playing = false;
      this.emit("state", false);
    }

    toggle() { this.playing ? this.stop() : this.play(); }

    setVolume(v) {
      this.vol = v;
      if (this.out) this.out.gain.setTargetAtTime(v, this.ctx.currentTime, 0.03);
      else this.el.volume = v;
    }

    seek(frac) {
      if (isFinite(this.el.duration)) this.el.currentTime = Math.max(0, Math.min(0.999, frac)) * this.el.duration;
    }

    get time() { return this.el.currentTime || 0; }
    get duration() { return isFinite(this.el.duration) ? this.el.duration : 0; }

    // Controles en la pantalla de bloqueo del móvil
    mediaSession(t) {
      if (!("mediaSession" in navigator) || !window.MediaMetadata) return;
      navigator.mediaSession.metadata = new MediaMetadata({
        title: t.titulo, artist: t.artista, album: "La Villa · Masia del Rey",
        artwork: [{ src: new URL("assets/favicon.svg", location.href).href, sizes: "512x512", type: "image/svg+xml" }],
      });
    }
  }

  window.MDR = { Engine };
})();
