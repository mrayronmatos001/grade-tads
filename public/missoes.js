// =====================================================================
// Primeiros passos: missões curtas que ensinam a usar o site.
// Cada missão se completa sozinha quando a pessoa faz a ação de verdade
// (nada de "marcar como feito"). O progresso fica só neste navegador.
// =====================================================================
(() => {
  const CHAVE = 'grade_missoes';
  const MISSOES = [
    { id: 'prerequisitos', aba: 'prerequisitos', titulo: 'Veja o que precisa cursar antes de uma disciplina', dica: 'Em Pré-requisitos, troque a disciplina destacada na frase' },
    { id: 'libera', aba: 'libera', titulo: 'Descubra o que uma disciplina libera', dica: 'Em O que libera, escolha uma disciplina' },
    { id: 'ementa', aba: 'grade', titulo: 'Abra a ementa de uma disciplina', dica: 'Na Grade completa, toque numa disciplina' },
    { id: 'cursadas', aba: 'disponiveis', titulo: 'Marque o que você já cursou', dica: 'Toque duas vezes na disciplina, ou importe o histórico do SIGAA' },
    { id: 'planejar', aba: 'disponiveis', titulo: 'Escolha o que vai cursar no próximo semestre', dica: 'Um toque numa disciplina liberada a põe no mural' },
    { id: 'mural', aba: 'disponiveis', ancora: 'plano', titulo: 'Baixe a imagem do seu mural', dica: 'No mural, use o botão de baixar no canto de cima' },
  ];

  const ler = () => {
    try { return { feitas: [], fechado: false, aberto: false, ...JSON.parse(localStorage.getItem(CHAVE)) }; } catch { return { feitas: [], fechado: false, aberto: false }; }
  };
  const estado = ler();
  const gravar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch { /* sem armazenamento */ } };
  const feita = (id) => estado.feitas.includes(id);
  const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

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
            <span class="visualmente-oculto">${feita(m.id) ? '(feita)' : '(ir até lá)'}</span>
          </button></li>`).join('')}
      </ol>`;
  }

  function completar(id) {
    if (feita(id) || !MISSOES.some((m) => m.id === id)) return;
    estado.feitas.push(id);
    gravar();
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

  // vai até o lugar da missão (os cliques do site não contam como "fez a missão")
  function irPara(m) {
    const aba = document.querySelector(`#tipos .tipo[data-tipo="${m.aba}"]`);
    const jaNaAba = aba?.getAttribute('aria-selected') === 'true';
    if (!jaNaAba) aba?.click();
    const rolar = () => {
      const alvo = (m.ancora && document.getElementById(m.ancora)) || document.getElementById('formulario');
      alvo?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    };
    setTimeout(rolar, jaNaAba ? 0 : 700);
  }

  // ---- o que conta como missão feita ----
  // uma resposta só conta se veio de algo que a pessoa fez (a primeira tela
  // abre sozinha com uma disciplina e não vale)
  let mexeu = false;
  const marcarMexeu = (e) => { if (e.isTrusted && !e.target.closest?.('.missoes')) mexeu = true; };
  document.addEventListener('pointerdown', marcarMexeu, true);
  document.addEventListener('keydown', marcarMexeu, true);

  document.addEventListener('grade:resposta', (e) => {
    if (!mexeu) return;
    mexeu = false;   // a próxima resposta precisa de outra ação da pessoa
    if (e.detail?.tipo === 'prerequisitos') completar('prerequisitos');
    if (e.detail?.tipo === 'libera') completar('libera');
    conferirTela();
  });

  // marcas na linha do tempo do "O que posso cursar"
  function conferirTela() {
    if (document.querySelector('#etiquetas .etiqueta.concluida')) completar('cursadas');
    if (document.querySelector('#etiquetas .etiqueta.planejada')) completar('planejar');
  }
  let espera = null;
  document.addEventListener('click', (e) => {
    if (!e.isTrusted) return;
    if (e.target.closest?.('#baixarMural')) completar('mural');
    clearTimeout(espera);
    espera = setTimeout(conferirTela, 400);
  }, true);
  document.addEventListener('change', () => { clearTimeout(espera); espera = setTimeout(conferirTela, 400); }, true);

  function iniciar() {
    caixa = document.getElementById('missoes');
    if (!caixa) return;
    // quem já importou o histórico antes já marcou o que cursou
    try { if (localStorage.getItem('grade_historico')) completar('cursadas'); } catch { /* segue */ }
    // tudo feito numa visita anterior: a faixa some (dá para rever pelo rodapé)
    if (MISSOES.every((m) => feita(m.id)) && !estado.fechado) { estado.fechado = true; gravar(); }
    desenhar();
    clearTimeout(avisoTempo);

    caixa.addEventListener('click', (e) => {
      if (e.target.closest('.missoes-fechar')) {
        estado.fechado = true; gravar(); desenhar();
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
      new MutationObserver(() => { if (!detalhe.hidden && mexeu) completar('ementa'); })
        .observe(detalhe, { attributes: true, attributeFilter: ['hidden'] });
    }
  }

  // "rever os primeiros passos" pelo rodapé
  window.reverMissoes = () => { estado.fechado = false; estado.aberto = true; gravar(); desenhar(); caixa?.scrollIntoView({ block: 'center' }); };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
