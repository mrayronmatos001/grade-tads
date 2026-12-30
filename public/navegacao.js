// =====================================================================
// Por onde as pessoas navegam e onde clicam (contagem anônima).
// Cada clique em algo clicável vira "clique:<aba>|<zona>|<alvo>"; a troca
// de aba vira "caminho:<de>><para>"; ao sair, "saida:<aba>". Os eventos
// são somados aqui e enviados juntos a cada 15 s ou ao fechar a página.
// Nada de texto digitado, posição do mouse, IP, cookie ou identificador.
// =====================================================================
(() => {
  const fila = new Map();
  let abaAtual = null;

  const slug = (t) => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 40);

  const ZONAS = [
    ['.inicio-caixa', 'inicio'], ['.balao', 'balao'], ['.broto-area', 'missoes'], ['.escolha-painel', 'lacuna'],
    ['#plano', 'mural'], ['#desempenho', 'desempenho'], ['#etiquetas', 'trilha'],
    ['#zonaHistorico, #avisoHistorico', 'historico'], ['.detalhe', 'detalhe'],
    ['#frase', 'pergunta'], ['#extra', 'extra'],
    // dentro do resultado: lista de optativas da grade e a disciplina escolhida (verde/azul)
    ['#secao-optativas', 'optativas'], ['#secao-complementares', 'complementares'],
    ['.no-alvo, .no-fonte', 'escolhida'], ['#resultado', 'resposta'],
    ['#tipos', 'abas'], ['#modoCadeia', 'modo'], ['.topo', 'topo'], ['.rodape', 'rodape'],
  ];
  const zonaDe = (el) => (ZONAS.find(([sel]) => el.closest(sel)) || [null, 'pagina'])[1];

  // o que foi clicado, em poucas palavras e sem nada que a pessoa digitou
  function alvoDe(el) {
    const missao = el.closest('[data-missao]');
    if (missao) return `missao:${slug(missao.dataset.missao)}`;
    // o que abre o painel da disciplina (ementa): mural, optativas, Buscar, escolhida, chips do painel
    const ementa = el.closest('[data-ver], [data-ver-opt], [data-ver-detalhe], .detalhe [data-ir]');
    if (ementa) return `ementa:${slug(ementa.dataset.ver || ementa.dataset.verOpt || ementa.dataset.verDetalhe || ementa.dataset.ir)}`;
    const cod = el.closest('[data-codigo], [data-cod], [data-ver-prereq]');
    if (cod) return `disciplina:${slug(cod.dataset.codigo || cod.dataset.cod || cod.dataset.verPrereq)}`;
    const curso = el.closest('.inicio-opcao[data-curso]');   // (o <html> também tem data-curso)
    if (curso) return `curso:${slug(curso.dataset.curso.replace(/^ufrn-/, ''))}`;
    if (el.closest('[data-pedido]')) return 'pedido_de_curso';
    const escolha = el.closest('.escolha[data-nome]');
    if (escolha) return `lacuna:${slug(escolha.dataset.nome)}`;
    const opcao = el.closest('.escolha-painel [role="option"]');
    if (opcao) return 'opcao_da_lacuna';
    const area = el.closest('[data-area]');
    if (area) return `area:${slug(area.dataset.area)}`;
    // seções que abrem e fecham (optativas da grade, áreas do desempenho...)
    const resumo = el.closest('summary');
    if (resumo) {
      const det = resumo.closest('details');
      // o título fica em .comp-titulo (o primeiro span pode ser só o ícone)
      return `abrir:${slug(det?.id || det?.dataset.area || resumo.querySelector('.comp-titulo')?.textContent
        || [...resumo.querySelectorAll('span')].find((s) => s.textContent.trim())?.textContent || resumo.textContent)}`;
    }
    const chip = el.closest('.carga');
    if (chip) return `chip:${slug(chip.dataset.progresso || chip.dataset.ir || 'grade')}`;
    const comId = el.closest('[id]:is(button, a, label, input, select, summary)');
    if (comId) return `#${slug(comId.id)}`;
    const link = el.closest('a[href]');
    if (link) {
      const url = new URL(link.href, location.href);
      return url.origin === location.origin ? `link:${slug(url.pathname) || 'inicio'}` : `link_externo:${slug(url.hostname)}`;
    }
    const botao = el.closest('button, summary, label, [role="button"], [role="tab"], [role="radio"]');
    if (botao) return `botao:${slug(botao.getAttribute('aria-label') || botao.dataset.dica || botao.textContent) || 'sem_nome'}`;
    return null;
  }

  function somar(evento) {
    if (!evento || evento.length > 80) return;
    fila.set(evento, (fila.get(evento) || 0) + 1);
    if (fila.size >= 25) enviar();
  }

  function enviar() {
    if (!fila.size) return;
    // navegador do administrador: não conta (marcado ao entrar no painel)
    try { if (localStorage.getItem('grade_sem_metricas') === '1') { fila.clear(); return; } } catch { /* segue */ }
    const eventos = Object.fromEntries(fila);
    fila.clear();
    try {
      const aparelho = matchMedia('(pointer: coarse)').matches ? 'celular' : 'computador';
      fetch('/api/uso', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventos, aparelho, curso: window.CURSO?.codigo?.toLowerCase() || '' }), keepalive: true,
      }).catch(() => {});
    } catch { /* contagem nunca atrapalha a página */ }
  }

  // a aba em uso, lida da própria página
  const abaDaPagina = () => document.querySelector('#tipos [aria-selected="true"]')?.dataset.tipo || null;

  document.addEventListener('click', (e) => {
    if (!e.isTrusted) return;   // cliques que o próprio site dispara não contam
    const el = e.target;
    if (!(el instanceof Element)) return;
    const tab = el.closest('#tipos [role="tab"], .barra-celular [data-tipo]');
    if (tab) {
      const para = tab.dataset.tipo;
      const de = abaAtual || 'inicio';
      if (para && para !== abaAtual) somar(`caminho:${slug(de)}>${slug(para)}`);
      abaAtual = para;
      return;
    }
    const alvo = alvoDe(el);
    if (!alvo) return;
    somar(`clique:${slug(abaDaPagina() || abaAtual || 'inicio')}|${zonaDe(el)}|${alvo}`);
  }, true);

  // a primeira aba que aparece também conta como passo do caminho
  const vigia = setInterval(() => {
    const aba = abaDaPagina();
    if (!aba) return;
    clearInterval(vigia);
    if (!abaAtual) { abaAtual = aba; somar(`caminho:inicio>${slug(aba)}`); }
  }, 500);

  setInterval(enviar, 15000);
  addEventListener('pagehide', () => {
    somar(`saida:${slug(abaDaPagina() || abaAtual || 'inicio')}`);
    enviar();
  });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') enviar(); });
})();
