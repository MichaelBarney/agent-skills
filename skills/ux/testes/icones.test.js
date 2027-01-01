// icones.md: ícone dentro de controle é SVG centrado; nunca caractere de texto.
UX_TESTES.push({ nome: "ícones", rodar: async ctx => {
  const visivel = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  let medidos = 0;
  for (const b of ctx.escopo.querySelectorAll("button")) {
    if (!visivel(b)) continue;
    const texto = b.textContent.trim();
    if (!b.querySelector("[data-ux-icone]") && texto && /^[^\p{L}\p{N}\s]{1,2}$/u.test(texto))
      ctx.falhar(`botão com caractere "${texto}" como ícone (${b.title || b.getAttribute("aria-label") || b.className}): use UX.icone()`);
  }
  for (const ic of ctx.escopo.querySelectorAll("[data-ux-icone]")) {
    const b = ic.closest("button, [role=checkbox], [role=button]");
    if (!b || !visivel(ic)) continue;
    const r1 = b.getBoundingClientRect(), r2 = ic.getBoundingClientRect();
    const dx = (r1.left + r1.width / 2) - (r2.left + r2.width / 2), dy = (r1.top + r1.height / 2) - (r2.top + r2.height / 2);
    medidos++;
    if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5)
      ctx.falhar(`ícone "${ic.dataset.uxIcone}" fora do centro do botão em ${dx.toFixed(1)}, ${dy.toFixed(1)} px`);
  }
  ctx.passar(`${medidos} ícones medidos`);
}});
