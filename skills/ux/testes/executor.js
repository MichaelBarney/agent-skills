// Roda os testes registrados em UX_TESTES em cada cena da página e grava o resultado no <body>.
// A página pode declarar window.uxCenas = [{ nome, abrir: async () => {}, escopo: () => elemento }].
window.UX_TESTES = window.UX_TESTES || [];
window.uxEspera = ms => new Promise(r => setTimeout(r, ms));
(function () {
  const erros = [];
  addEventListener("error", e => erros.push(`${e.message} (${(e.filename || "").split("/").pop()}:${e.lineno})`));
  addEventListener("unhandledrejection", e => erros.push(String(e.reason)));
  addEventListener("load", async () => {
    const resultado = { falhas: [], avisos: [], ok: [] };
    try {
      await uxEspera(400);
      const cenas = window.uxCenas?.length ? window.uxCenas : [{ nome: "página", abrir: async () => {} }];
      for (const cena of cenas) {
        await cena.abrir(); await uxEspera(300);
        for (const teste of UX_TESTES) {
          const ctx = {
            cena: cena.nome, escopo: cena.escopo ? cena.escopo() : document,
            semente: Number(new URLSearchParams(location.search).get("semente")) || 1,
            falhar: m => resultado.falhas.push(`[${cena.nome}] ${teste.nome}: ${m}`),
            avisar: m => resultado.avisos.push(`[${cena.nome}] ${teste.nome}: ${m}`),
            passar: m => resultado.ok.push(`[${cena.nome}] ${teste.nome}: ${m}`),
          };
          try { await teste.rodar(ctx); } catch (err) { ctx.falhar("o teste quebrou: " + err.message + " " + (err.stack || "").split("\n")[1]); }
          await cena.abrir(); await uxEspera(200);
        }
      }
    } catch (err) { resultado.falhas.push("executor: " + err.message); }
    erros.forEach(m => resultado.falhas.push("erro de JavaScript na página: " + m));
    document.body.setAttribute("data-ux-resultado", JSON.stringify(resultado));
  });
})();
