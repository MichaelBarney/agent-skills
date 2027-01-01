// Ícones em SVG, centrados pela geometria e não pela fonte. Princípios em ../icones.md.
// Uso: UX.icone("check" | "seta-baixo" | "mais" | "fechar", { tamanho: 16 })
(function () {
  const UX = (window.UX = window.UX || {});
  const NS = "http://www.w3.org/2000/svg";
  const DESENHOS = {
    check: [["polyline", { points: "4.5 12.5 9.5 17.5 19.5 6.5" }]],
    "seta-baixo": [["line", { x1: 12, y1: 4.5, x2: 12, y2: 19 }], ["polyline", { points: "6 13 12 19 18 13" }]],
    mais: [["circle", { cx: 5, cy: 12, r: 1.7, fill: "currentColor", stroke: "none" }], ["circle", { cx: 12, cy: 12, r: 1.7, fill: "currentColor", stroke: "none" }], ["circle", { cx: 19, cy: 12, r: 1.7, fill: "currentColor", stroke: "none" }]],
    fechar: [["line", { x1: 6, y1: 6, x2: 18, y2: 18 }], ["line", { x1: 18, y1: 6, x2: 6, y2: 18 }]],
  };
  UX.icone = (nome, { tamanho = 16, traco = 2.2 } = {}) => {
    const partes = DESENHOS[nome];
    if (!partes) throw new Error(`UX.icone: não existe o ícone "${nome}" (há: ${Object.keys(DESENHOS).join(", ")})`);
    const svg = document.createElementNS(NS, "svg");
    for (const [k, v] of Object.entries({ viewBox: "0 0 24 24", width: tamanho, height: tamanho, fill: "none", stroke: "currentColor",
      "stroke-width": traco, "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" })) svg.setAttribute(k, v);
    svg.dataset.uxIcone = nome;
    for (const [tag, attrs] of partes) {
      const p = document.createElementNS(NS, tag);
      for (const [k, v] of Object.entries(attrs)) p.setAttribute(k, v);
      svg.append(p);
    }
    return svg;
  };
  const css = document.createElement("style");
  css.textContent = `[data-ux-icone]{display:block;flex:none}
button:has(> [data-ux-icone]:only-child){display:inline-grid;place-items:center;padding:0;line-height:0}`;
  document.head.append(css);
})();
