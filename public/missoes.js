// =====================================================================
// Primeiros passos: missões curtas que ensinam a usar o site.
// Cada missão se completa sozinha quando a pessoa faz a ação de verdade
// (nada de "marcar como feito"). O progresso fica só neste navegador.
// Ao tocar numa missão, um guia destaca onde tocar e diz o que fazer.
// =====================================================================
(() => {
  const CHAVE = 'grade_missoes';
  const q = (s) => document.querySelector(s);
  const temHistorico = () => { try { return !!localStorage.getItem('grade_historico'); } catch { return false; } };
  // um cartão visível na tela (o primeiro que couber), para o guia apontar
  const primeiroVisivel = (sel) => [...document.querySelectorAll(sel)].find((el) => el.offsetParent !== null);

  const MISSOES = [
    {
      id: 'prerequisitos', aba: 'prerequisitos',
      titulo: 'Veja o que precisa cursar antes de uma disciplina',
      dica: 'Em Pré-requisitos, troque a disciplina destacada na frase',
      guia: () => ({ alvo: q('#frase .escolha'), texto: 'Toque aqui e escolha outra disciplina. A resposta mostra tudo o que ela exige antes.' }),
    },
    {
      id: 'libera', aba: 'libera',
      titulo: 'Descubra o que uma disciplina libera',
      dica: 'Em O que libera, escolha uma disciplina',
      guia: () => ({ alvo: q('#frase .escolha'), texto: 'Toque aqui e escolha uma disciplina para ver quais ela libera depois.' }),
    },
    {
      id: 'ementa', aba: 'grade',
      titulo: 'Abra a ementa de uma disciplina',
      dica: 'Na Grade completa, toque numa disciplina',
      guia: () => ({ alvo: primeiroVisivel('.mapa-disc'), texto: 'Toque numa disciplina para abrir o painel com a ementa, a carga horária e o limite de faltas.' }),
    },
    {
      id: 'cursadas', aba: 'disponiveis',
      titulo: 'Marque o que você já cursou',
      dica: 'Importe o histórico do SIGAA, ou toque duas vezes na disciplina',
      guia: () => ({ alvo: q('#zonaHistorico .historico-botao'), texto: 'Envie o PDF do histórico do SIGAA e o site marca sozinho tudo o que você já cursou. Sem o PDF, toque duas vezes numa disciplina.' }),
    },
    {
      id: 'planejar', aba: 'disponiveis',
      titulo: 'Escolha o que vai cursar no próximo semestre',
      dica: 'Importe o histórico e toque uma vez numa disciplina liberada',
      guia: () => (!temHistorico() && !q('#etiquetas .etiqueta.concluida')
        ? { alvo: q('#zonaHistorico .historico-botao'), texto: 'Comece importando o histórico: assim o site sabe exatamente o que está liberado para você. Depois, toque uma vez numa disciplina liberada.' }
        : { alvo: primeiroVisivel('#etiquetas .etiqueta.liberada:not(.planejada)'), texto: 'Toque uma vez numa disciplina liberada para colocá-la no mural do próximo semestre.' }),
    },
    {
      id: 'mural', aba: 'disponiveis',
      titulo: 'Baixe a imagem do seu mural',
      dica: 'No mural, use o botão de baixar no canto de cima',
      guia: () => (q('#baixarMural')
        ? { alvo: q('#baixarMural'), texto: 'Toque aqui para baixar o mural como imagem e guardar ou compartilhar.' }
        : { alvo: primeiroVisivel('#etiquetas .etiqueta.liberada'), texto: 'O mural aparece quando você escolhe o que vai cursar: toque uma vez numa disciplina liberada.' }),
    },
  ];

  const ler = () => {
    try { return { feitas: [], fechado: false, aberto: false, ...JSON.parse(localStorage.getItem(CHAVE)) }; } catch { return { feitas: [], fechado: false, aberto: false }; }
  };
  const estado = ler();
  const gravar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch { /* sem armazenamento */ } };
  const feita = (id) => estado.feitas.includes(id);
  const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const semAnimacao = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  let caixa = null;
  let avisoTempo = null;

  function desenhar(aviso = '') {
    if (!caixa) return;
    if (estado.fechado) { caixa.hidden = true; caixa.innerHTML = ''; return; }
    caixa.hidden = false;
    const total = MISSOES.length;
    const n = MISSOES.filter((m) => feita(m.id)).length;
    const pronto = n === total;
    const proxima = MISSOES.find((m) => !feita(m.id));
    caixa.classList.toggle('pronto', pronto);
    caixa.innerHTML = `
      <div class="missoes-barra">
        <button type="button" class="missoes-resumo" aria-expanded="${estado.aberto}" aria-controls="missoesLista">
          <span class="missoes-titulo">Primeiros passos</span>
          <span class="missoes-progresso" aria-hidden="true"><i style="width:${(n / total) * 100}%"></i></span>
          <span class="missoes-conta">${n} de ${total}</span>
          <span class="missoes-linha" aria-live="polite">${aviso ? `<b>${esc(aviso)}</b>` : pronto ? 'Você já sabe usar tudo por aqui' : `Próxima: ${esc(proxima.titulo)}`}</span>
          <svg class="missoes-seta" viewBox="0 0 24 24" aria-hidden="true"><path d="m8 10 4 4 4-4"/></svg>
        </button>
        <button type="button" class="missoes-fechar" aria-label="Esconder os primeiros passos" data-dica="Esconder os primeiros passos">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg>
        </button>
      </div>
      <ol class="missoes-lista" id="missoesLista" ${estado.aberto ? '' : 'hidden'}>
        ${MISSOES.map((m) => `
          <li><button type="button" class="missao${feita(m.id) ? ' feita' : ''}" data-missao="${m.id}">
            <span class="missao-marca" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m7 12.5 3.2 3.2L17 9"/></svg></span>
            <span class="missao-texto"><b>${esc(m.titulo)}</b><small>${esc(m.dica)}</small></span>
            <span class="visualmente-oculto">${feita(m.id) ? '(feita)' : '(mostrar onde tocar)'}</span>
          </button></li>`).join('')}
      </ol>`;
  }

  function completar(id) {
    if (feita(id) || !MISSOES.some((m) => m.id === id)) return;
    estado.feitas.push(id);
    gravar();
    if (guiaAtual === id) esconderGuia();
    window.registrarUso?.(`acao:missao_${id}`);
    const todas = MISSOES.every((m) => feita(m.id));
    if (todas) window.registrarUso?.('acao:missoes_todas');
    clearTimeout(avisoTempo);
    desenhar(todas ? 'Todas as missões feitas!' : `Feito: ${MISSOES.find((m) => m.id === id).titulo}`);
    caixa?.classList.remove('comemora');
    void caixa?.offsetWidth;   // reinicia a animação
    caixa?.classList.add('comemora');
    avisoTempo = setTimeout(() => desenhar(), 4000);
  }

  // -------------------------------------------------------------------
  // Guia: destaca o lugar exato onde tocar e explica em uma frase
  // -------------------------------------------------------------------
  let guia = null;          // { halo, balao }
  let guiaAtual = null;     // id da missão guiada
  let guiaAlvo = null;
  let guiaQuadro = 0;

  function montarGuia() {
    if (guia) return guia;
    const halo = document.createElement('div');
    halo.className = 'guia-halo';
    halo.setAttribute('aria-hidden', 'true');
    const balao = document.createElement('div');
    balao.className = 'guia-balao';
    balao.setAttribute('role', 'dialog');
    balao.setAttribute('aria-live', 'polite');
    document.body.append(halo, balao);
    balao.addEventListener('click', (e) => { if (e.target.closest('.guia-fechar')) esconderGuia(); });
    guia = { halo, balao };
    return guia;
  }

  function posicionarGuia() {
    if (!guia || !guiaAlvo) return;
    if (!guiaAlvo.isConnected || guiaAlvo.offsetParent === null) { esconderGuia(); return; }
    const r = guiaAlvo.getBoundingClientRect();
    const folga = 6;
    const raio = parseFloat(getComputedStyle(guiaAlvo).borderTopLeftRadius) || 10;
    Object.assign(guia.halo.style, {
      left: `${r.left - folga}px`, top: `${r.top - folga}px`,
      width: `${r.width + folga * 2}px`, height: `${r.height + folga * 2}px`,
      borderRadius: `${raio + folga}px`,
    });
    const b = guia.balao;
    const larg = b.offsetWidth, alt = b.offsetHeight;
    const centro = r.left + r.width / 2;
    const esquerda = Math.min(Math.max(12, centro - larg / 2), innerWidth - larg - 12);
    // abaixo do alvo; sem espaço (ou com a barra de abas do celular), acima
    const barra = innerWidth <= 720 ? 80 : 0;
    const embaixo = r.bottom + folga + 14 + alt <= innerHeight - barra || r.top - folga - 14 - alt < 8;
    b.classList.toggle('acima', !embaixo);
    b.style.left = `${esquerda}px`;
    b.style.top = `${embaixo ? r.bottom + folga + 12 : r.top - folga - 12 - alt}px`;
    b.style.setProperty('--seta', `${Math.min(Math.max(18, centro - esquerda), larg - 18)}px`);
  }
  function acompanhar() {
    cancelAnimationFrame(guiaQuadro);
    const passo = () => { posicionarGuia(); if (guiaAlvo) guiaQuadro = requestAnimationFrame(passo); };
    guiaQuadro = requestAnimationFrame(passo);
  }

  function mostrarGuia(m, tentativas = 0) {
    const { alvo, texto } = m.guia() || {};
    if (!alvo) {
      // a aba ainda está desenhando: tenta de novo por alguns instantes
      if (tentativas < 25) setTimeout(() => mostrarGuia(m, tentativas + 1), 120);
      return;
    }
    const g = montarGuia();
    const ordem = MISSOES.indexOf(m) + 1;
    g.balao.innerHTML = `
      <span class="guia-passo">Missão ${ordem} de ${MISSOES.length}</span>
      <p>${esc(texto)}</p>
      <button type="button" class="guia-fechar">Entendi</button>`;
    guiaAtual = m.id;
    guiaAlvo = alvo;
    alvo.scrollIntoView({ behavior: semAnimacao() ? 'auto' : 'smooth', block: 'center' });
    g.halo.classList.add('visivel');
    g.balao.classList.add('visivel');
    acompanhar();
  }

  function esconderGuia() {
    guiaAtual = null;
    guiaAlvo = null;
    cancelAnimationFrame(guiaQuadro);
    guia?.halo.classList.remove('visivel');
    guia?.balao.classList.remove('visivel');
  }

  // vai até o lugar da missão e mostra onde tocar
  let ignorarProxima = null;   // a resposta que o próprio guia provoca não conta
  function irPara(m) {
    esconderGuia();
    const aba = document.querySelector(`#tipos .tipo[data-tipo="${m.aba}"]`);
    const jaNaAba = aba?.getAttribute('aria-selected') === 'true';
    if (!jaNaAba) { ignorarProxima = m.aba; aba?.click(); }
    setTimeout(() => mostrarGuia(m), jaNaAba ? 0 : 500);
  }

  // ---- o que conta como missão feita ----
  // as respostas só contam depois que a pessoa mexe na página (a primeira
  // tela abre sozinha e não vale); fora da faixa e do balão do guia
  let interagiu = false;
  const marcar = (e) => {
    if (!e.isTrusted || e.target.closest?.('.missoes, .guia-balao')) return;
    interagiu = true;
  };
  document.addEventListener('pointerdown', marcar, true);
  document.addEventListener('keydown', marcar, true);

  document.addEventListener('grade:resposta', (e) => {
    const tipo = e.detail?.tipo;
    if (tipo && tipo === ignorarProxima) { ignorarProxima = null; return; }
    if (!interagiu) return;
    if (tipo === 'prerequisitos' || tipo === 'libera') completar(tipo);
    conferirTela();
  });

  // marcas na linha do tempo do "O que posso cursar"
  function conferirTela() {
    if (q('#etiquetas .etiqueta.concluida')) completar('cursadas');
    if (q('#etiquetas .etiqueta.planejada')) completar('planejar');
  }
  let espera = null;
  const conferirDepois = () => { clearTimeout(espera); espera = setTimeout(conferirTela, 400); };
  document.addEventListener('click', (e) => {
    if (!e.isTrusted) return;
    if (e.target.closest?.('#baixarMural')) completar('mural');
    conferirDepois();
  }, true);
  document.addEventListener('change', conferirDepois, true);
  // a pessoa tocou em algo (não conta rolar a tela): o guia sai da frente.
  // O halo nunca bloqueia o toque, então o toque no alvo já faz a ação.
  document.addEventListener('click', (e) => {
    if (e.isTrusted && guiaAlvo && !e.target.closest?.('.missoes, .guia-balao')) esconderGuia();
  }, true);
  addEventListener('keydown', (e) => { if (e.key === 'Escape') esconderGuia(); });
  addEventListener('resize', posicionarGuia);

  function iniciar() {
    caixa = document.getElementById('missoes');
    if (!caixa) return;
    // quem já importou o histórico antes já marcou o que cursou
    if (temHistorico() && !feita('cursadas')) { estado.feitas.push('cursadas'); gravar(); }
    // tudo feito numa visita anterior: a faixa some (dá para rever pelo rodapé)
    if (MISSOES.every((m) => feita(m.id)) && !estado.fechado) { estado.fechado = true; gravar(); }
    desenhar();

    caixa.addEventListener('click', (e) => {
      if (e.target.closest('.missoes-fechar')) {
        estado.fechado = true; gravar(); esconderGuia(); desenhar();
        return;
      }
      if (e.target.closest('.missoes-resumo')) {
        estado.aberto = !estado.aberto; gravar();
        caixa.querySelector('.missoes-resumo').setAttribute('aria-expanded', estado.aberto);
        caixa.querySelector('.missoes-lista').hidden = !estado.aberto;
        return;
      }
      const item = e.target.closest('[data-missao]');
      if (item) irPara(MISSOES.find((m) => m.id === item.dataset.missao));
    });

    document.getElementById('reverMissoes')?.addEventListener('click', () => window.reverMissoes());

    // o painel da disciplina (ementa) abriu
    const detalhe = document.getElementById('detalhe');
    if (detalhe) {
      new MutationObserver(() => { if (!detalhe.hidden && interagiu) completar('ementa'); })
        .observe(detalhe, { attributes: true, attributeFilter: ['hidden'] });
    }
  }

  // "rever os primeiros passos" pelo rodapé
  window.reverMissoes = () => { estado.fechado = false; estado.aberto = true; gravar(); desenhar(); caixa?.scrollIntoView({ block: 'center' }); };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
