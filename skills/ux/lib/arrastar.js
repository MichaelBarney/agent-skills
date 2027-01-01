// Arrastar para reordenar, direto, sem modo. Princípios em ../arrastar.md.
//
// Marcações (o contrato que os testes em ../testes usam):
//   data-ux-lista="<chave>"  no elemento que contém os itens (cada lista se reordena só por dentro)
//   data-ux-item="<id>"      em cada item, filho direto da lista (posto por UX.arrastavel)
//   data-ux-pos              no elemento que mostra a posição ("3."), renumerado ao vivo
//
// Uso: UX.arrastavel(no, { id, aoMudar: ids => salvarERedesenhar(ids) })
//   aoMudar recebe os ids da lista na ordem nova, depois de soltar ou de Alt+seta.
//   Esc no meio do arrasto devolve a ordem de antes e não chama aoMudar.
(function () {
  const UX = (window.UX = window.UX || {});
  const css = document.createElement("style");
  css.textContent = `[data-ux-item]{position:relative;-webkit-touch-callout:none}
[data-ux-item] img{-webkit-user-drag:none;user-select:none}
[data-ux-item]:focus-visible{outline:2px solid currentColor;outline-offset:4px}
body.ux-arrastando,body.ux-arrastando *{cursor:grabbing!important;user-select:none!important}
.ux-lugar{background:#f4f4f6!important;outline:2px dashed #d6d6de;outline-offset:-2px;box-shadow:none!important}
.ux-lugar>*{visibility:hidden}
.ux-voando{position:fixed!important;z-index:1000;pointer-events:none;margin:0!important;box-shadow:0 24px 60px rgba(20,20,30,.22);background:#fff;scale:1.03;rotate:1deg;transition:scale .15s,rotate .15s}
.ux-segurando{scale:.98;transition:scale .3s}`;
  document.head.append(css);

  const itensDe = lista => [...lista.children].filter(c => "uxItem" in c.dataset);
  // A posição conta só os itens numerados (um item sem data-ux-pos não ocupa número).
  const renumerar = lista => {
    let n = 0;
    itensDe(lista).forEach(item => {
      const ps = item.querySelectorAll("[data-ux-pos]");
      if (!ps.length) return;
      n++;
      ps.forEach(p => { p.textContent = p.textContent.replace(/\d+/, n); });
    });
  };
  const rolavel = no => {
    for (let p = no.parentElement; p && p !== document.body; p = p.parentElement) {
      const o = getComputedStyle(p).overflowY;
      if ((o === "auto" || o === "scroll") && p.scrollHeight > p.clientHeight) return p;
    }
    return window;
  };
  // Move "no" para antes/depois de "ref", animando os vizinhos (FLIP) e renumerando.
  function mover(lista, no, ref, depois) {
    const filhos = [...lista.children];
    const antes = new Map(filhos.map(c => [c, c.getBoundingClientRect()]));
    lista.insertBefore(no, depois ? ref.nextSibling : ref);
    renumerar(lista);
    filhos.forEach(c => {
      if (c === no && c.classList.contains("ux-lugar")) return;
      const a = antes.get(c), b = c.getBoundingClientRect();
      const dx = a.left - b.left, dy = a.top - b.top;
      if (!dx && !dy) return;
      c.style.transition = "none"; c.style.transform = `translate(${dx}px, ${dy}px)`;
      requestAnimationFrame(() => {
        c.style.transition = "transform .22s cubic-bezier(.2,.8,.2,1)"; c.style.transform = "";
        setTimeout(() => { c.style.transition = ""; }, 240);
      });
    });
  }
  let engolirClique = false;
  document.addEventListener("click", e => { if (engolirClique) { e.preventDefault(); e.stopPropagation(); engolirClique = false; } }, true);

  UX.arrastavel = (no, { id, aoMudar = () => {} }) => {
    no.dataset.uxItem = id;
    if (!no.hasAttribute("tabindex")) no.tabIndex = 0;
    if (!no.title) no.title = "Arraste para reordenar · Alt + setas pelo teclado";
    no.querySelectorAll("img, a").forEach(x => { x.draggable = false; });
    let fantasma = null;
    no.addEventListener("contextmenu", e => { if (no.classList.contains("ux-segurando") || fantasma) e.preventDefault(); });
    no.addEventListener("pointerdown", e => {
      if (e.button !== 0 || e.target.closest("button, input, select, textarea")) return;
      const lista = no.parentElement;
      if (!lista?.dataset.uxLista) return;
      const toque = e.pointerType === "touch";
      if (!toque) e.preventDefault(); // sem seleção de texto; o clique continua
      const ordemOriginal = [...lista.children];
      const rolador = rolavel(no);
      let off = null, ultimo = { x: e.clientX, y: e.clientY }, timer = null, quadro = null;
      const alvoSob = (x, y) => itensDe(lista).find(c => {
        if (c === no) return false;
        const r = c.getBoundingClientRect(), t = new DOMMatrix(getComputedStyle(c).transform);
        const l = r.left - t.e, tp = r.top - t.f; // posição final, sem a animação em curso
        return x >= l && x <= l + r.width && y >= tp && y <= tp + r.height;
      });
      const travarRolagem = ev => ev.preventDefault();
      const posicionar = (x, y) => {
        fantasma.style.left = x - off.x + "px";
        fantasma.style.top = y - off.y + "px";
        const alvo = alvoSob(x, y);
        if (alvo && !alvo.style.transform) {
          const f = [...lista.children];
          mover(lista, no, alvo, f.indexOf(no) < f.indexOf(alvo));
        }
      };
      const rolarNaBorda = () => {
        const v = ultimo.y < 80 ? -12 : ultimo.y > innerHeight - 80 ? 12 : 0;
        if (v) { rolador.scrollBy(0, v); posicionar(ultimo.x, ultimo.y); }
        quadro = requestAnimationFrame(rolarNaBorda);
      };
      const iniciar = () => {
        const r0 = no.getBoundingClientRect();
        off = { x: e.clientX - r0.left, y: e.clientY - r0.top };
        no.classList.remove("ux-segurando");
        fantasma = no.cloneNode(true);
        fantasma.removeAttribute("title"); delete fantasma.dataset.uxItem;
        fantasma.classList.add("ux-voando");
        Object.assign(fantasma.style, { width: r0.width + "px", height: r0.height + "px", left: r0.left + "px", top: r0.top + "px" });
        document.body.append(fantasma);
        document.body.classList.add("ux-arrastando");
        no.classList.add("ux-lugar");
        try { no.setPointerCapture(e.pointerId); } catch {}
        if (toque) { document.addEventListener("touchmove", travarRolagem, { passive: false }); navigator.vibrate?.(10); }
        posicionar(ultimo.x, ultimo.y);
        quadro = requestAnimationFrame(rolarNaBorda);
      };
      const aoMover = ev => {
        ultimo = { x: ev.clientX, y: ev.clientY };
        const dist = Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY);
        if (!fantasma) {
          if (toque) { if (dist > 8) encerrar(false); return; } // mexeu antes de segurar: é rolagem
          if (dist >= 6) iniciar();
          return;
        }
        posicionar(ev.clientX, ev.clientY);
      };
      const aoTeclar = ev => { if (ev.key === "Escape" && fantasma) { ev.stopPropagation(); encerrar(true); } };
      const aoSoltar = () => {
        if (fantasma) {
          const a = alvoSob(ultimo.x, ultimo.y);
          if (a) { const f = [...lista.children]; lista.insertBefore(no, f.indexOf(no) < f.indexOf(a) ? a.nextSibling : a); }
        }
        encerrar(false);
      };
      const aoCancelar = () => encerrar(!!fantasma);
      const encerrar = cancelar => {
        clearTimeout(timer); cancelAnimationFrame(quadro);
        no.classList.remove("ux-segurando");
        document.removeEventListener("pointermove", aoMover);
        document.removeEventListener("pointerup", aoSoltar);
        document.removeEventListener("pointercancel", aoCancelar);
        document.removeEventListener("keydown", aoTeclar, true);
        document.removeEventListener("touchmove", travarRolagem);
        if (!fantasma) return;
        engolirClique = true; setTimeout(() => { engolirClique = false; }, 0);
        if (cancelar) ordemOriginal.forEach(c => lista.append(c));
        [...lista.children].forEach(c => { c.style.transition = ""; c.style.transform = ""; });
        renumerar(lista);
        const r = no.getBoundingClientRect(), f = fantasma; fantasma = null;
        Object.assign(f.style, { transition: "left .18s ease, top .18s ease, scale .18s ease, rotate .18s ease", left: r.left + "px", top: r.top + "px", scale: "1", rotate: "0deg" });
        setTimeout(() => {
          f.remove(); no.classList.remove("ux-lugar"); document.body.classList.remove("ux-arrastando");
          if (!cancelar) aoMudar(itensDe(lista).map(c => c.dataset.uxItem));
        }, 190);
      };
      document.addEventListener("pointermove", aoMover);
      document.addEventListener("pointerup", aoSoltar);
      document.addEventListener("pointercancel", aoCancelar);
      document.addEventListener("keydown", aoTeclar, true);
      if (toque) { no.classList.add("ux-segurando"); timer = setTimeout(iniciar, 350); }
    });
    no.addEventListener("keydown", e => {
      const delta = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key];
      if (!e.altKey || !delta || e.target !== no) return;
      e.preventDefault();
      const lista = no.parentElement, irmaos = itensDe(lista);
      const ref = irmaos[irmaos.indexOf(no) + delta];
      if (!ref) return;
      mover(lista, no, ref, delta > 0);
      no.focus();
      aoMudar(itensDe(lista).map(c => c.dataset.uxItem));
    });
    return no;
  };
})();
