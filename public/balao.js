// =====================================================================
// Balão de dica no visual do site, para TODO elemento com dica: [data-dica]
// ou title (o title é convertido na primeira vez, para o navegador não
// mostrar a caixinha dele por cima). Um balão só na tela por vez.
// Usado pela página principal e pelo painel do administrador.
// =====================================================================
(() => {
  const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let balao = null;
  let alvoBalao = null;
  function alvoComDica(el) {
    const a = el?.closest?.('[data-dica], [title]');
    if (!a || a.closest('svg') && a.tagName.toLowerCase() !== 'svg' && !a.dataset.dica) return null;
    if (a.hasAttribute('title')) {
      const t = a.getAttribute('title').trim();
      a.removeAttribute('title');
      if (t) {
        a.dataset.dica = t;
        // sem texto visível (botão só com ícone), o title era o nome acessível
        if (!a.getAttribute('aria-label') && !a.textContent.trim()) a.setAttribute('aria-label', t);
      }
    }
    return a.dataset.dica ? a : null;
  }
  function mostrarBalao(alvo, xPonteiro) {
    if (!balao) {
      balao = document.createElement('div');
      balao.className = 'balao';
      balao.setAttribute('role', 'tooltip');
      document.body.appendChild(balao);
    }
    alvoBalao = alvo;
    balao.classList.remove('fixo');
    balao.innerHTML = `${esc(alvo.dataset.dica)}${alvo.dataset.dicaExtra ? `<b>${esc(alvo.dataset.dicaExtra)}</b>` : ''}`;
    balao.classList.remove('acima');
    balao.classList.add('visivel');
    const r = alvo.getBoundingClientRect();
    const largura = balao.offsetWidth, altura = balao.offsetHeight;
    // elemento largo (como o cabeçalho): o balão segue o ponteiro, não o meio dele
    const centro = r.width > 260 && xPonteiro != null ? xPonteiro : r.left + r.width / 2;
    const esquerda = Math.min(Math.max(8, centro - largura / 2), innerWidth - largura - 8);
    // sem espaço embaixo, abre em cima
    const acima = r.bottom + altura + 14 > innerHeight && r.top - altura - 14 > 0;
    balao.classList.toggle('acima', acima);
    balao.style.left = `${esquerda + scrollX}px`;
    balao.style.top = `${(acima ? r.top - altura - 8 : r.bottom + 8) + scrollY}px`;
    balao.style.setProperty('--seta', `${centro - esquerda}px`);
  }
  function esconderBalao() { alvoBalao = null; balao?.classList.remove('visivel'); }
  document.addEventListener('mouseover', (e) => {
    const a = alvoComDica(e.target);
    if (a && a !== alvoBalao) mostrarBalao(a, e.clientX);
    else if (!a && alvoBalao) esconderBalao();
  });
  document.addEventListener('mouseleave', esconderBalao);
  document.addEventListener('focusin', (e) => { const a = alvoComDica(e.target); if (a && a.matches(':focus-visible')) mostrarBalao(a); });
  document.addEventListener('focusout', esconderBalao);
  document.addEventListener('pointerdown', esconderBalao, true);
  // o "i" de informação também abre o balão ao tocar (no celular não há "passar o mouse")
  document.addEventListener('click', (e) => {
    const info = e.target.closest?.('.info-botao');
    if (!info) return;
    e.preventDefault();
    if (balao?.classList.contains('visivel') && alvoBalao === info) { esconderBalao(); return; }
    mostrarBalao(info);
    balao.classList.add('fixo');
  });
  addEventListener('scroll', esconderBalao, { passive: true, capture: true });
})();
