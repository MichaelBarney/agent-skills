// arrastar.md: clique×arrasto, Esc, Alt+setas e sequências sorteadas com invariantes.
UX_TESTES.push({ nome: "arrastar", rodar: async ctx => {
  const RODADAS = Number(new URLSearchParams(location.search).get("rodadas")) || 25;
  const espera = uxEspera;
  const visivel = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const listas = [...ctx.escopo.querySelectorAll("[data-ux-lista]")]
    .filter(l => [...l.children].filter(c => "uxItem" in c.dataset && visivel(c)).length >= 2)
    .map(l => l.dataset.uxLista);
  if (!listas.length) { ctx.avisar("nenhuma lista marcada com data-ux-lista e 2+ itens"); return; }
  const lista = k => ctx.escopo.querySelector(`[data-ux-lista="${CSS.escape(k)}"]`) || document.querySelector(`[data-ux-lista="${CSS.escape(k)}"]`);
  const itens = k => [...lista(k).children].filter(c => "uxItem" in c.dataset);
  const ids = k => itens(k).map(c => c.dataset.uxItem);
  const pe = (alvo, tipo, x, y, extra = {}) => alvo.dispatchEvent(new PointerEvent(tipo, { bubbles: true, cancelable: true, pointerId: 1, pointerType: "mouse", button: 0, clientX: x, clientY: y, ...extra }));
  const centro = el => { const r = el.getBoundingClientRect(); return [r.left + Math.min(40, r.width / 2), r.top + Math.min(20, r.height / 2)]; };
  // Estrutura = o que não é item: títulos, listas e o que a página marcar com data-ux-fixo.
  const estrutura = () => [...ctx.escopo.querySelectorAll("h1, h2, h3, [data-ux-fixo], [data-ux-lista]")]
    .filter(e => visivel(e) && !e.closest("[data-ux-item]"))
    .map(e => e.dataset.uxLista ? "lista:" + e.dataset.uxLista : e.textContent.trim().slice(0, 40)).join(" | ");
  const posicaoNoConteudo = k => itens(k).map(it => {
    const c = it.cloneNode(true); c.querySelectorAll("[data-ux-pos]").forEach(p => p.remove());
    return /^\s*\d+[.)]\s/.test(c.textContent) ? c.textContent.trim().slice(0, 40) : null;
  }).filter(Boolean);
  const numeracao = k => {
    const n = itens(k).map(it => it.querySelector("[data-ux-pos]")).filter(Boolean).map(p => parseInt(p.textContent.match(/\d+/)?.[0]));
    return n.every((v, i) => v === i + 1) ? null : n.join(",");
  };
  // Seguro: só olha o clique sem deixar a página reagir (captura no próprio item, depois do document).
  const contarClique = async (k, el, acao) => {
    let n = 0; const ouvir = e => { n++; e.stopPropagation(); e.preventDefault(); };
    lista(k).addEventListener("click", ouvir, true);
    await acao(); el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    await espera(30); lista(k)?.removeEventListener("click", ouvir, true);
    return n;
  };
  let semente = ctx.semente;
  const sorte = () => { semente |= 0; semente = (semente + 0x6D2B79F5) | 0; let t = Math.imul(semente ^ (semente >>> 15), 1 | semente); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  for (const k of listas) {
    const base = estrutura();
    const conteudo = posicaoNoConteudo(k);
    if (conteudo.length) ctx.falhar(`lista "${k}": posição escrita no conteúdo (${conteudo.join("; ")}): o número sai da posição, com data-ux-pos`);
    // 1. clique sem mover chega ao item
    let el = itens(k)[0]; el.scrollIntoView({ block: "center" }); await espera(20);
    let [x, y] = centro(el);
    const c1 = await contarClique(k, el, async () => { pe(el, "pointerdown", x, y); pe(document, "pointerup", x, y); });
    if (c1 !== 1) ctx.falhar(`lista "${k}": clique sem mover não chegou ao item`);
    // sequência sorteada
    let esperado = ids(k), historico = [];
    for (let r = 0; r < RODADAS; r++) {
      const n = esperado.length, i = Math.floor(sorte() * n), tipo = sorte();
      let j = Math.max(0, Math.min(n - 1, i + (sorte() < .5 ? -1 : 1) * (1 + Math.floor(sorte() * 3))));
      const its = itens(k), src = its[i];
      if (i === j) continue;
      if (tipo < .2) {
        historico.push(`alt ${i}${j > i ? "↓" : "↑"}`);
        src.focus(); src.dispatchEvent(new KeyboardEvent("keydown", { key: j > i ? "ArrowDown" : "ArrowUp", altKey: true, bubbles: true }));
        j = j > i ? i + 1 : i - 1; esperado.splice(j, 0, esperado.splice(i, 1)[0]);
        await espera(350);
      } else {
        src.scrollIntoView({ block: "center" }); await espera(30);
        const dst = its[j]; [x, y] = centro(src); const [x2, y2] = centro(dst);
        if (y2 < 0 || y2 > innerHeight) continue;
        const esc = tipo < .35;
        historico.push(`${esc ? "esc" : "arrasta"} ${i}→${j}`);
        pe(src, "pointerdown", x, y);
        for (let s = 1; s <= 8; s++) { pe(document, "pointermove", x + (x2 - x) * s / 8, y + (y2 - y) * s / 8); await espera(25); }
        if (esc) document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        const c = await contarClique(k, src, async () => { pe(document, "pointerup", x2, y2); });
        if (!esc) esperado.splice(j, 0, esperado.splice(i, 1)[0]);
        if (c) ctx.falhar(`lista "${k}": o clique depois de um arrasto chegou ao item (abriria o item ao soltar)`);
        await espera(400);
      }
      const agora = ids(k), erros = [];
      if (agora.join() !== esperado.join()) erros.push(`ordem ${agora.join(",")} ≠ esperada ${esperado.join(",")}`);
      const num = numeracao(k); if (num) erros.push(`numeração ${num}`);
      if (document.querySelector(".ux-voando")) erros.push("cópia flutuante ficou na tela");
      if (document.body.classList.contains("ux-arrastando")) erros.push("página presa em modo arrastando");
      if (estrutura() !== base) erros.push(`estrutura mudou: "${base}" → "${estrutura()}"`);
      if (erros.length) { ctx.falhar(`lista "${k}", semente ${ctx.semente}, passos [${historico.join("; ")}]: ${erros.join("; ")}`); break; }
    }
    ctx.passar(`lista "${k}": ${historico.length} passos`);
  }
}});
