/* Ornamentos neotribales: cuchillas curvas espejadas, generadas en SVG */
(() => {
  const NS = "http://www.w3.org/2000/svg";

  // Una cuchilla: de la base B a la punta T, curvada c, con ancho w en la base
  function blade(B, T, c, w) {
    const dx = T[0] - B[0], dy = T[1] - B[1], L = Math.hypot(dx, dy);
    const nx = -dy / L, ny = dx / L;
    const P = (a, off) => [B[0] + dx * a + nx * off, B[1] + dy * a + ny * off];
    const b1 = P(0, w / 2), b2 = P(0, -w / 2);
    const c1 = P(0.3, c + w * 0.55), c2 = P(0.72, c * 0.95);
    const c3 = P(0.68, c * 0.55), c4 = P(0.32, c - w * 0.3);
    const f = (p) => p.map((v) => v.toFixed(1)).join(" ");
    return `M${f(b1)} C${f(c1)} ${f(c2)} ${f(T)} C${f(c3)} ${f(c4)} ${f(b2)} Z`;
  }

  // Diseños: lista de [base, punta, curva, ancho] para la mitad derecha (eje x=200)
  const DESIGNS = {
    emblem: {
      vb: "0 0 400 400",
      spine: true,
      blades: [
        [[206, 150], [372, 32], 48, 30],
        [[208, 200], [390, 214], -40, 26],
        [[206, 236], [330, 372], 34, 22],
        [[204, 112], [262, 8], 16, 14],
        [[214, 176], [300, 128], -20, 10],
        [[212, 260], [262, 300], -14, 8],
      ],
    },
    wing: {
      vb: "0 0 400 160",
      spine: false,
      blades: [
        [[200, 80], [396, 20], 30, 22],
        [[204, 92], [380, 150], -22, 16],
        [[214, 70], [300, 6], 18, 10],
        [[230, 98], [312, 124], -8, 7],
      ],
    },
    thorn: {
      vb: "0 0 400 80",
      spine: false,
      blades: [
        [[200, 40], [398, 40], 14, 18],
        [[230, 44], [300, 76], -10, 6],
        [[240, 36], [320, 4], 10, 6],
      ],
    },
  };

  function build(kind = "emblem", { fill = "url(#chrome)", id = "" } = {}) {
    const d = DESIGNS[kind];
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", d.vb);
    svg.setAttribute("aria-hidden", "true");
    svg.classList.add("tribal", "tribal--" + kind);
    const [, , W, H] = d.vb.split(" ").map(Number);
    const uid = "chr" + Math.random().toString(36).slice(2, 7);
    svg.innerHTML = `
      <defs>
        <linearGradient id="${uid}" x1="0" y1="0" x2="0.15" y2="1">
          <stop offset="0" stop-color="#ffffff"/>
          <stop offset=".28" stop-color="#9da3a6"/>
          <stop offset=".46" stop-color="#2a2d2f"/>
          <stop offset=".52" stop-color="#e9ecec"/>
          <stop offset=".72" stop-color="#7d8386"/>
          <stop offset="1" stop-color="#f6f7f7"/>
        </linearGradient>
      </defs>`;
    const g = document.createElementNS(NS, "g");
    g.setAttribute("fill", fill === "url(#chrome)" ? `url(#${uid})` : fill);
    g.setAttribute("stroke", "#000");
    g.setAttribute("stroke-width", "1.5");
    let paths = "";
    d.blades.forEach(([B, T, c, w]) => {
      const p = blade(B, T, c, w);
      paths += `<path d="${p}"/>`;
      paths += `<path d="${p}" transform="translate(${W} 0) scale(-1 1)"/>`;
    });
    if (d.spine) {
      const cx = W / 2;
      paths += `<path d="M${cx} 4 C${cx + 16} 120 ${cx + 18} 280 ${cx} ${H - 4} C${cx - 18} 280 ${cx - 16} 120 ${cx} 4 Z"/>`;
      paths += `<path d="M${cx} 150 L${cx + 22} 196 L${cx} 242 L${cx - 22} 196 Z" fill="#000"/>`;
    }
    g.innerHTML = paths;
    svg.appendChild(g);
    if (id) svg.id = id;
    return svg;
  }

  window.Tribal = { build };

  // Monta todos los <span data-tribal="emblem|wing|thorn">
  document.querySelectorAll("[data-tribal]").forEach((el) => {
    el.appendChild(build(el.dataset.tribal, { fill: el.dataset.fill || "url(#chrome)" }));
  });
})();
