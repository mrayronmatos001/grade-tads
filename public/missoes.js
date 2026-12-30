// =====================================================================
// Primeiros passos: um broto no canto da tela cresce a cada missão feita
// e, no fim, vira a árvore do logotipo do TADS (no BTI, a lâmpada da logo,
// que ganha cor a cada missão e acende no fim). As missões surgem uma de
// cada vez num cartão; um ponto discreto mostra onde tocar. Cada missão
// se completa sozinha quando a pessoa faz a ação de verdade. O progresso
// fica só neste navegador.
// =====================================================================
(() => {
  const CHAVE = 'grade_missoes';
  const CHAVE_SESSAO = 'grade_missoes_recolhido';
  const q = (s) => document.querySelector(s);
  const temHistorico = () => { try { return !!localStorage.getItem((window.chaveCurso || ((c) => c))('grade_historico')); } catch { return false; } };
  // a árvore do fim é a do logotipo do TADS; nos outros cursos, só uma árvore
  const ARVORE = (window.CURSO?.codigo || 'TADS') === 'TADS' ? 'a árvore do TADS' : 'uma árvore';
  // no BTI, no lugar do broto, a lâmpada da logo do BTI, que ganha cor e no fim acende
  const LAMPADA = window.CURSO?.codigo === 'BTI';
  const visivel = (el) => !!el && el.offsetParent !== null;
  // o primeiro que aparece na tela (senão, o primeiro da página)
  const naTela = (sel) => {
    const todos = [...document.querySelectorAll(sel)].filter(visivel);
    return todos.find((el) => { const r = el.getBoundingClientRect(); return r.top > 60 && r.bottom < innerHeight - 90; }) || todos[0];
  };
  // liberada, com turma no semestre e sem choque: dá para pôr no mural
  const PLANEJAVEL = '#etiquetas .etiqueta.liberada:not(.planejada):not(.sem-turma):not(.conflito)';
  const NOME_ABA = { prerequisitos: 'Pré-requisitos', grade: 'Grade e horas', disponiveis: 'O que posso cursar' };
  // modo da aba de pré-requisitos: 'prerequisitos' (precisa antes) ou 'libera'
  const modoCadeia = () => q('#modoCadeia [aria-checked="true"]')?.dataset.modo;
  // seção recolhível da grade (optativas, complementares): o título, se fechada
  const secaoFechada = (id, dica, aberta) => {
    const sec = document.getElementById(id);
    if (!sec) return { alvo: naTela('.mapa-disc'), dica: 'Role a grade até o fim.' };
    return sec.open ? { alvo: sec.querySelector('.opt-corpo'), dica: aberta } : { alvo: sec.querySelector('summary'), dica };
  };

  // cada missão: onde acontece e, conforme a tela, a dica e o lugar do ponto
  const MISSOES = [
    {
      id: 'prerequisitos', aba: 'prerequisitos', nome: 'pré-requisitos',
      texto: 'veja o que precisa cursar antes de uma disciplina.',
      onde: () => (modoCadeia() === 'libera'
        ? { alvo: q('#modoCadeia [data-modo="prerequisitos"]'), dica: 'Toque em “Precisa antes”.' }
        : { alvo: q('#frase .escolha'), dica: 'Toque no nome da disciplina na frase e escolha outra.' }),
    },
    {
      id: 'libera', aba: 'prerequisitos', nome: 'libera',
      texto: 'descubra quais disciplinas uma matéria libera depois.',
      onde: () => (modoCadeia() !== 'libera'
        ? { alvo: q('#modoCadeia [data-modo="libera"]'), dica: 'Toque em “Libera depois” para ver o que ela libera.' }
        : { alvo: q('#frase .escolha'), dica: 'Toque no nome da disciplina e escolha uma.' }),
    },
    {
      id: 'ementa', aba: 'grade', nome: 'ementa',
      texto: 'abra uma disciplina e leia a ementa dela.',
      onde: () => {
        const painel = q('#detalhe');
        if (painel && !painel.hidden) {
          if (painel.classList.contains('recolhido')) return { alvo: q('#detalhe .detalhe-expandir'), dica: 'Toque em "Ver mais" para abrir a ementa.' };
          return { alvo: secaoEmenta()?.querySelector('h3'), dica: 'Role o painel até a ementa.' };
        }
        return { alvo: naTela('.mapa-disc'), dica: 'Toque numa disciplina da grade e abra a ementa no painel.' };
      },
    },
    {
      id: 'optativas', aba: 'grade', nome: 'optativas',
      texto: 'veja as optativas que você pode escolher.',
      onde: () => secaoFechada('secao-optativas', 'Abra as optativas, logo abaixo da grade.', 'Toque numa optativa para ver a ementa.'),
    },
    {
      id: 'complementares', aba: 'grade', nome: 'horas complementares',
      texto: 'descubra o que conta como hora complementar.',
      onde: () => secaoFechada('secao-complementares', 'Abra as horas complementares, abaixo das optativas.', 'Procure uma atividade, como monitoria ou estágio.'),
    },
    {
      id: 'cursadas', aba: 'disponiveis', nome: 'histórico',
      texto: 'marque as disciplinas que você já cursou.',
      onde: () => ({ alvo: q('#zonaHistorico:not(.importado) .historico-botao') || naTela('#etiquetas .etiqueta'), dica: 'Importe o PDF do histórico do SIGAA e tudo é marcado sozinho. Sem ele, toque duas vezes numa disciplina.' }),
    },
    {
      id: 'planejar', aba: 'disponiveis', nome: 'próximo semestre',
      texto: 'escolha o que vai cursar no próximo semestre.',
      onde: () => (!temHistorico() && !q('#etiquetas .etiqueta.concluida')
        ? { alvo: q('#zonaHistorico .historico-botao'), dica: 'Importe o histórico primeiro: assim o site sabe exatamente o que está liberado para você. Depois, toque uma vez numa disciplina liberada.' }
        : { alvo: naTela(PLANEJAVEL), dica: 'Toque uma vez numa disciplina liberada para colocá-la no mural.' }),
    },
    {
      id: 'mural', aba: 'disponiveis', nome: 'mural',
      texto: 'baixe a imagem do seu mural da matrícula.',
      onde: () => (q('#baixarMural')
        ? { alvo: q('#baixarMural'), dica: 'Toque no botão de baixar, no canto de cima do mural.' }
        : { alvo: naTela(PLANEJAVEL), dica: 'O mural aparece quando você escolhe o que vai cursar: toque uma vez numa disciplina liberada.' }),
    },
  ];
  const TOTAL = MISSOES.length;

  const ler = () => {
    try { return { feitas: [], fechado: false, ...JSON.parse(localStorage.getItem(CHAVE)) }; } catch { return { feitas: [], fechado: false }; }
  };
  const estado = ler();
  const gravar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch { /* sem armazenamento */ } };
  const feita = (id) => estado.feitas.includes(id);
  const feitas = () => MISSOES.filter((m) => feita(m.id)).length;
  const atual = () => MISSOES.find((m) => !feita(m.id));
  const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const semAnimacao = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  let recolhido = (() => { try { return sessionStorage.getItem(CHAVE_SESSAO) === '1'; } catch { return false; } })();
  const recolher = (sim) => { recolhido = sim; try { sessionStorage.setItem(CHAVE_SESSAO, sim ? '1' : '0'); } catch { /* segue */ } };

  // -------------------------------------------------------------------
  // O broto: caule que cresce, folhas que se abrem e, no fim, a árvore
  // -------------------------------------------------------------------
  // folhas laterais: altura a partir do chão e lado (uma por missão)
  const FOLHAS = [[7, 1], [12, -1], [17, 1], [22, -1], [27, 1]];
  const folha = (lado) => (lado > 0
    ? '<path d="M0 0C2.4-3.8 7.6-5.2 11.2-3.4 8.6-.1 4.2 1.3 0 0Z"/><path class="nervura" d="M.8-.4C4-2 7-2.8 9.6-3"/>'
    : '<path d="M0 0C-2.4-3.8-7.6-5.2-11.2-3.4-8.6-.1-4.2 1.3 0 0Z"/><path class="nervura" d="M-.8-.4C-4-2-7-2.8-9.6-3"/>');
  const SVG_BROTO = `
    <svg class="broto-planta" viewBox="0 0 48 48" aria-hidden="true">
      <ellipse class="broto-terra" cx="24" cy="42.8" rx="10.5" ry="2.6"/>
      <g class="broto-corpo">
        <line class="broto-caule" x1="24" y1="42" x2="24" y2="9"/>
        ${FOLHAS.map(([y, lado], i) => `<g transform="translate(24 ${42 - y})"><g class="broto-folha ${lado > 0 ? 'dir' : 'esq'}" data-i="${i}">${folha(lado)}</g></g>`).join('')}
        <g class="broto-topo"><g class="broto-topo-escala">
          <g class="broto-cotiledone esq"><path d="M0 0C-1.6-3.4-5.4-5-8.6-4.2-7.4-1.2-3.6.4 0 0Z"/></g>
          <g class="broto-cotiledone dir"><path d="M0 0C1.6-3.4 5.4-5 8.6-4.2 7.4-1.2 3.6.4 0 0Z"/></g>
          <circle class="broto-gema" cx="0" cy="-1.4" r="1.5"/>
        </g></g>
      </g>
    </svg>
    <span class="broto-arvore" aria-hidden="true"></span>
    <span class="broto-brilho" aria-hidden="true"></span>`;

  // a lâmpada da logo do BTI, vetorizada: aparece apagada (bem clara, sem cor) e, a
  // cada missão, ganha cor de baixo para cima; no fim, acende (vidro amarelo e raios)
  const RAIOS = '<path d="M12.0 25.0L7.0 25.0" pathLength="10"/><path d="M14.5 15.5L10.2 13.0" pathLength="10"/><path d="M21.5 8.5L19.0 4.2" pathLength="10"/><path d="M31.0 6.0L31.0 1.0" pathLength="10"/><path d="M40.5 8.5L43.0 4.2" pathLength="10"/><path d="M47.5 15.5L51.8 13.0" pathLength="10"/><path d="M50.0 25.0L55.0 25.0" pathLength="10"/>';
  const LAMP_TODA = 'M26.5 94.0C25.3 93.7 24.3 92.8 23.7 91.7C23.5 91.3 23.3 91.0 23.3 91.0C23.3 90.9 26.3 90.9 30.0 90.9C33.7 90.9 36.7 90.9 36.7 91.0C36.7 91.3 36.0 92.4 35.5 92.8C34.3 94.0 33.8 94.1 30.0 94.1C28.0 94.1 26.9 94.0 26.5 94.0ZM19.9 88.5C19.0 88.2 18.5 87.0 19.0 86.2C19.1 86.0 19.4 85.8 19.5 85.7C19.8 85.5 19.8 85.5 30.0 85.5C40.1 85.5 40.2 85.5 40.5 85.7C41.0 86.0 41.2 86.4 41.2 87.0C41.2 87.7 40.9 88.0 40.3 88.4L39.9 88.6L30.0 88.6C24.6 88.6 20.0 88.5 19.9 88.5ZM18.6 83.0C17.7 82.9 17.3 82.3 17.3 81.4C17.4 80.7 17.6 80.3 18.1 80.1C18.4 79.9 19.6 79.9 30.0 79.9L41.5 79.9L41.9 80.1C43.0 80.7 43.0 82.3 41.9 82.9C41.6 83.0 40.8 83.1 30.3 83.1C24.1 83.1 18.9 83.0 18.6 83.0ZM18.4 77.0C17.6 76.8 16.8 76.1 16.4 75.3C16.3 74.9 16.2 74.5 16.1 73.4C15.8 69.7 14.9 66.8 13.1 64.0C12.1 62.6 11.3 61.6 8.0 57.9C3.4 52.8 1.4 48.7 0.6 43.0C0.4 41.4 0.4 41.2 0.3 26.3L0.3 11.3L2.1 11.3L4.0 11.3L4.0 7.7L4.0 4.0L2.1 4.0L0.3 4.0L0.3 2.2L0.4 0.4L2.2 0.3L4.0 0.3L4.0 2.1L4.0 4.0L7.7 4.0L11.3 4.0L11.3 5.8L11.3 7.6L27.9 7.6C44.2 7.7 44.5 7.7 45.8 7.9C53.1 9.1 57.3 12.7 58.9 19.1C59.6 21.8 59.7 23.7 59.7 32.4C59.7 39.8 59.6 41.7 59.2 44.0C58.3 49.5 56.2 53.3 50.6 59.4C46.0 64.4 44.4 67.7 43.9 73.4C43.7 75.5 43.3 76.1 42.1 76.8L41.7 77.1L30.2 77.1C23.8 77.1 18.6 77.0 18.4 77.0ZM34.1 73.3C34.1 73.2 34.1 72.5 34.2 71.9C34.7 66.3 36.1 61.8 38.5 58.1C39.5 56.6 40.1 55.9 43.4 52.1C46.0 49.1 47.4 46.7 48.1 43.9C48.6 41.7 48.7 41.6 48.7 33.6C48.7 26.2 48.6 26.1 48.4 25.1C47.6 21.6 45.9 19.7 42.5 18.9C41.4 18.7 41.1 18.7 38.2 18.6L35.1 18.6L35.1 32.7L35.1 46.9L29.6 46.9L24.2 46.9L24.2 32.8L24.2 18.6L17.7 18.6L11.3 18.6L11.3 30.1C11.4 40.4 11.4 41.6 11.5 42.4C12.4 46.5 13.6 48.8 17.8 53.4C21.4 57.5 23.0 60.1 24.3 64.1C25.0 66.2 25.6 69.3 25.8 72.2L25.9 73.5L30.0 73.5L34.1 73.5L34.1 73.3ZM11.3 14.9L11.2 11.4L7.7 11.4L4.0 11.4L4.0 14.9L4.0 18.5L7.7 18.5L11.3 18.5L11.3 14.9Z';
  const SVG_LAMPADA = `
    <span class="lamp-halo" aria-hidden="true"></span>
    <svg class="lamp-raios" viewBox="0 0 62 62" aria-hidden="true">${RAIOS}</svg>
    <svg class="lamp-svg lamp-apagada" viewBox="0 0 60 94.2" aria-hidden="true"><path d="${LAMP_TODA}"/></svg>
    <svg class="lamp-svg lamp-cor" viewBox="0 0 60 94.2" aria-hidden="true">
      <path class="lamp-vidro" d="M17.4 76.0C16.7 75.2 16.6 74.9 16.5 73.3C16.2 69.6 15.3 66.6 13.4 63.8C12.4 62.3 11.7 61.4 8.3 57.6C4.4 53.3 2.7 50.2 1.5 45.6C0.8 42.8 0.8 42.4 0.7 30.8L0.7 20.4L6.9 20.4C12.4 20.4 13.2 20.3 13.3 20.2C13.4 20.1 13.4 17.6 13.4 13.9C13.4 10.5 13.4 7.7 13.4 7.7C13.4 7.7 13.6 7.8 13.8 7.8C14.1 7.9 17.9 8.0 29.3 8.0C44.0 8.1 44.5 8.1 45.8 8.3C49.4 8.9 52.1 10.0 54.3 12.0C57.4 14.7 58.8 18.3 59.2 24.1C59.3 26.1 59.3 38.5 59.2 40.7C58.8 47.9 56.7 52.1 50.3 59.1C45.6 64.2 44.0 67.6 43.5 73.3C43.3 75.0 43.2 75.3 42.5 76.1L42.0 76.6L29.9 76.6L17.9 76.6L17.4 76.0Z"/>
      <path fill="#01cafc" d="${LAMP_TODA}"/>
      <path fill="#023fbc" d="M26.1 76.6C26.1 76.3 26.1 75.5 26.0 74.8L26.0 73.5L30.0 73.5L34.1 73.5L34.1 73.3C34.1 73.2 34.1 72.5 34.2 71.9C34.7 66.3 36.1 61.8 38.5 58.1C39.5 56.6 40.1 55.9 43.4 52.1C46.0 49.1 47.4 46.7 48.1 43.9C48.6 41.7 48.7 41.6 48.7 33.6C48.7 26.2 48.6 26.1 48.4 25.1C47.5 21.1 45.4 19.3 41.1 18.7C40.4 18.6 44.1 18.6 45.0 18.7C51.9 19.5 56.5 22.9 58.6 29.0C59.4 31.3 59.6 33.0 59.7 36.2C59.9 46.7 58.1 51.3 50.6 59.4C46.0 64.4 44.4 67.7 43.9 73.4C43.7 75.5 43.3 76.1 42.1 76.8L41.7 77.1L33.9 77.1L26.1 77.1L26.1 76.6ZM25.0 67.7C24.2 65.5 23.0 63.6 21.4 62.1C19.7 60.4 18.1 59.5 13.7 57.6C8.7 55.6 6.9 54.5 4.7 52.3C3.6 51.1 2.8 50.0 2.1 48.4C1.5 47.1 1.4 47.0 1.1 45.6C0.8 44.5 0.8 44.2 1.1 45.0C2.7 49.2 6.5 52.4 11.0 53.1C12.3 53.3 12.4 53.3 12.4 53.0C12.0 51.8 11.6 48.8 11.4 46.9C11.3 45.3 11.3 40.1 11.4 41.3C11.9 45.7 13.3 48.4 17.8 53.4C21.3 57.4 22.8 59.9 24.2 63.8C24.7 65.3 25.4 68.5 25.3 68.5C25.3 68.5 25.1 68.1 25.0 67.7ZM24.2 32.7L24.2 18.6L24.6 18.7C26.4 18.9 28.5 19.9 30.0 21.1C32.3 22.9 34.0 25.9 34.6 28.9C35.1 31.1 35.1 32.0 35.1 39.6L35.1 46.9L29.6 46.9L24.2 46.9L24.2 32.7Z"/>
      <path fill="#0285ce" d="M26.5 94.0C25.3 93.7 24.3 92.8 23.7 91.7C23.5 91.3 23.3 91.0 23.3 91.0C23.3 90.9 26.3 90.9 30.0 90.9C33.7 90.9 36.7 90.9 36.7 91.0C36.7 91.3 36.0 92.4 35.5 92.8C34.3 94.0 33.8 94.1 30.0 94.1C28.0 94.1 26.9 94.0 26.5 94.0ZM19.9 88.5C19.0 88.2 18.5 87.0 19.0 86.2C19.1 86.0 19.4 85.8 19.5 85.7C19.8 85.5 19.8 85.5 30.0 85.5C40.1 85.5 40.2 85.5 40.5 85.7C41.0 86.0 41.2 86.4 41.2 87.0C41.2 87.7 40.9 88.0 40.3 88.4L39.9 88.6L30.0 88.6C24.6 88.6 20.0 88.5 19.9 88.5ZM18.6 83.0C17.7 82.9 17.3 82.3 17.3 81.4C17.4 80.7 17.6 80.3 18.1 80.1C18.4 79.9 19.6 79.9 30.0 79.9L41.5 79.9L41.9 80.1C43.0 80.7 43.0 82.3 41.9 82.9C41.6 83.0 40.8 83.1 30.3 83.1C24.1 83.1 18.9 83.0 18.6 83.0ZM11.2 42.9C11.2 41.4 11.3 40.8 11.3 41.5C11.3 42.3 11.3 43.5 11.3 44.3C11.3 45.0 11.2 44.4 11.2 42.9ZM59.6 33.6C59.5 33.0 59.4 32.1 59.5 32.4C59.5 32.6 59.5 32.6 59.6 32.5C59.7 32.3 59.7 32.6 59.7 33.1C59.7 34.1 59.7 34.2 59.6 33.6ZM41.1 18.5C41.6 18.5 42.4 18.5 42.9 18.5C43.4 18.5 43.0 18.6 42.0 18.6C41.0 18.6 40.6 18.5 41.1 18.5ZM4.0 7.7L4.0 4.0L2.1 4.0L0.3 4.0L0.3 2.2L0.4 0.4L2.2 0.3L4.0 0.3L4.0 2.1L4.0 4.0L7.7 4.0L11.3 4.0L11.3 7.7L11.3 11.4L7.7 11.4L4.0 11.4L4.0 7.7Z"/>
    </svg>
    <span class="broto-brilho" aria-hidden="true"></span>`;

  let area = null, broto = null, cartao = null, ponto = null, rolar = null, foco = null;

  function montar() {
    area = document.createElement('div');
    area.className = 'broto-area';
    area.innerHTML = `
      <section class="missao-cartao" aria-live="polite" aria-label="Missão" hidden></section>
      <button type="button" class="broto" id="broto">
        <svg class="broto-anel" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="28"/><circle class="broto-anel-cheio" cx="30" cy="30" r="28" pathLength="100"/></svg>
        ${LAMPADA ? SVG_LAMPADA : SVG_BROTO}
      </button>`;
    document.body.append(area);
    broto = area.querySelector('.broto');
    broto.classList.toggle('lampada', LAMPADA);
    cartao = area.querySelector('.missao-cartao');
    ponto = document.createElement('span');
    ponto.className = 'missao-ponto';
    ponto.setAttribute('aria-hidden', 'true');
    // o lugar está fora da tela: um aviso no rodapé indica rolar até ele
    rolar = document.createElement('button');
    rolar.type = 'button';
    rolar.className = 'missao-rolar';
    rolar.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6.5 13.5 12 19l5.5-5.5"/></svg><span></span>';
    rolar.addEventListener('click', mostrarOnde);
    // a tela escurece e só o lugar da dica fica aceso (não bloqueia o toque)
    foco = document.createElement('div');
    foco.className = 'missao-foco';
    foco.setAttribute('aria-hidden', 'true');
    document.body.append(foco, ponto, rolar);

    broto.addEventListener('click', () => {
      if (feitas() === TOTAL) { if (cartao.hidden) mostrarFim(); else esconderCartao(); return; }
      if (cartao.hidden || !missaoNoCartao) { recolher(false); mostrarMissao(); }
      else if (cartao.classList.contains('compacto')) compactar(false);
      else { recolher(true); esconderCartao(); }
    });
    cartao.addEventListener('click', (e) => {
      if (cartao.classList.contains('compacto') && !e.target.closest('.missao-fechar')) { compactar(false); return; }
      if (e.target.closest('.missao-fechar')) { recolher(true); esconderCartao(); broto.focus(); }
      if (e.target.closest('.missao-mostrar')) mostrarOnde();
      if (e.target.closest('.missao-guardar')) desligar();
    });
  }

  // desenha o broto no estágio n (0 a 6)
  function crescer(n) {
    if (!broto) return;
    // s vai de 0 a 5 ao longo das missões (a última vira a árvore)
    const s5 = (Math.min(n, TOTAL - 1) * 5) / (TOTAL - 1);
    broto.style.setProperty('--h', (8 + s5 * 4.8).toFixed(1));
    broto.style.setProperty('--topo', (0.8 + s5 * 0.07).toFixed(2));
    broto.style.setProperty('--grossura', (1.7 + s5 * 0.22).toFixed(2));
    // lâmpada: quanto dela já tem cor, de baixo para cima (0 a 1)
    broto.style.setProperty('--p', (s5 / 5).toFixed(3));
    broto.querySelectorAll('.broto-folha').forEach((f) => f.classList.toggle('on', Number(f.dataset.i) < Math.round(s5)));
    broto.querySelector('.broto-anel-cheio').style.strokeDasharray = `${(Math.min(n, TOTAL) / TOTAL) * 100} 100`;
    broto.dataset.n = n;
    broto.classList.toggle('arvore', n >= TOTAL);
    broto.setAttribute('aria-label', n >= TOTAL
      ? (LAMPADA ? 'Primeiros passos completos: a lâmpada acendeu' : `Primeiros passos completos: o broto virou ${ARVORE}`)
      : `Primeiros passos: ${n} de ${TOTAL} missões. Toque para ver a missão.`);
    broto.dataset.dica = n >= TOTAL ? 'Primeiros passos completos' : `Primeiros passos · ${n} de ${TOTAL}`;
  }

  // folhinhas que saltam do broto ao crescer (e muitas na virada para árvore)
  function faiscas(qtd, longe) {
    if (semAnimacao() || !broto) return;
    for (let i = 0; i < qtd; i++) {
      const f = document.createElement('span');
      f.className = `broto-faisca${i % 3 === 0 ? ' ponto' : ''}`;
      const ang = (-160 + (140 / Math.max(1, qtd - 1)) * i + (Math.random() * 16 - 8)) * (Math.PI / 180);
      const dist = (longe ? 46 : 28) + Math.random() * (longe ? 22 : 10);
      f.style.setProperty('--x', `${Math.cos(ang) * dist}px`);
      f.style.setProperty('--y', `${Math.sin(ang) * dist}px`);
      f.style.setProperty('--giro', `${Math.random() * 300 - 150}deg`);
      f.style.animationDelay = `${Math.random() * 120}ms`;
      broto.append(f);
      setTimeout(() => f.remove(), 1500);
    }
  }

  // a seção da ementa do painel está aberta e aparece na tela
  const secaoEmenta = () => [...document.querySelectorAll('#detalhe section')].find((sec) => /Ementa/.test(sec.querySelector('h3')?.textContent || ''));
  function viuEmenta() {
    const painel = q('#detalhe');
    if (!painel || painel.hidden || painel.classList.contains('recolhido')) return false;
    const sec = secaoEmenta();
    if (!visivel(sec)) return false;
    const r = sec.getBoundingClientRect(), rp = painel.getBoundingClientRect();
    return r.top < Math.min(rp.bottom, innerHeight) - 50 && r.bottom > Math.max(rp.top, 0);
  }

  // -------------------------------------------------------------------
  // O cartão da missão e o ponto que mostra onde tocar
  // -------------------------------------------------------------------
  let quadro = 0;
  let missaoNoCartao = null;

  const abaAtual = () => q('#tipos [aria-selected="true"]')?.dataset.tipo;

  // onde tocar agora: a aba certa primeiro, depois o lugar na tela
  function ondeAgora(m) {
    // com o painel da disciplina aberto, a ementa já está ali (vale de qualquer aba)
    if (m.id === 'ementa' && q('#detalhe') && !q('#detalhe').hidden) return m.onde() || {};
    if (abaAtual() !== m.aba) {
      return { alvo: q(`#tipos .tipo[data-tipo="${m.aba}"]`), dica: `Abra a aba ${NOME_ABA[m.aba]}.` };
    }
    return m.onde() || {};
  }

  function mostrarMissao() {
    const m = atual();
    if (!m || estado.fechado) return;
    clearTimeout(proximaTempo);
    missaoNoCartao = m;
    ultimaDica = '';
    const ordem = MISSOES.indexOf(m) + 1;
    cartao.className = 'missao-cartao';
    cartao.innerHTML = `
      <p class="missao-linha" aria-hidden="true"><b>Missão ${esc(m.nome)}</b><span>toque para ver a dica</span></p>
      <div class="missao-cabeca">
        <span class="missao-rotulo">Primeiros passos · ${ordem} de ${TOTAL}</span>
        <button type="button" class="missao-fechar" aria-label="Recolher a missão" data-dica="Recolher">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg></button>
      </div>
      <p class="missao-titulo"><b>Missão ${esc(m.nome)}:</b> ${esc(m.texto)}</p>
      <p class="missao-dica"></p>
      <button type="button" class="missao-mostrar" hidden>Mostrar onde
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6.5 13.5 12 19l5.5-5.5"/></svg></button>`;
    abrirCartao();
    atualizarDica();
    acompanhar();
  }

  function compactar(sim) {
    if (!cartao) return;
    cartao.classList.toggle('compacto', sim);
  }

  function abrirCartao() {
    cartao.hidden = false;
    cartao.classList.remove('visivel');
    void cartao.offsetWidth;
    cartao.classList.add('visivel');
  }
  function esconderCartao() {
    cartao.classList.remove('visivel');
    missaoNoCartao = null;
    esconderPonto();
    setTimeout(() => { if (!cartao.classList.contains('visivel')) cartao.hidden = true; }, 260);
  }

  let alvoPonto = null;
  let ultimaDica = '';
  // com o balão aberto, a tela rola sozinha até o lugar da dica (uma vez por lugar)
  let ultimoRolado = null;
  function trazerParaTela(alvo) {
    if (!alvo || alvo === ultimoRolado || cartao.classList.contains('compacto')) return;
    if (alvo.closest('#tipos') && getComputedStyle(q('#tipos')).position === 'fixed') return;
    const r = alvo.getBoundingClientRect();
    const baixo = innerHeight - (innerWidth <= 720 ? 80 : 8);
    ultimoRolado = alvo;
    if (r.top >= 8 && r.bottom <= baixo && !atrasDoBalao(r)) return;
    rolarAte(alvo);
  }

  // o balão aberto cobre a parte de baixo da tela (no celular, quase a largura toda)
  function atrasDoBalao(r) {
    if (!cartao || cartao.hidden || cartao.classList.contains('compacto')) return false;
    const c = cartao.getBoundingClientRect();
    return r.bottom > c.top - 8 && r.top < c.bottom && r.right > c.left && r.left < c.right;
  }
  // põe o alvo no terço de cima da tela, longe do balão
  function rolarAte(alvo) {
    const r = alvo.getBoundingClientRect();
    window.scrollTo({ top: Math.max(0, scrollY + r.top - innerHeight * 0.26), behavior: semAnimacao() ? 'auto' : 'smooth' });
  }

  function atualizarDica() {
    if (!missaoNoCartao) return;
    const { alvo, dica } = ondeAgora(missaoNoCartao);
    alvoPonto = visivel(alvo) ? alvo : null;
    if (dica && dica !== ultimaDica) {
      // a dica mudou porque a pessoa avançou um passo (abriu a aba, o mural
      // apareceu...): o balão abre de novo e a tela foca no próximo lugar
      if (ultimaDica && cartao.classList.contains('compacto')) { compactar(false); ultimoRolado = null; }
      ultimaDica = dica;
      const p = cartao.querySelector('.missao-dica');
      if (p) p.textContent = dica;
    }
    if (alvoPonto) trazerParaTela(alvoPonto);
  }

  // contorno suave no próprio alvo, além do ponto
  let alvoMarcado = null;
  function marcarAlvo(el) {
    if (alvoMarcado === el) return;
    alvoMarcado?.classList.remove('missao-alvo');
    alvoMarcado = el;
    el?.classList.add('missao-alvo');
  }
  function posicionarPonto() {
    marcarAlvo(alvoPonto && alvoPonto.isConnected && visivel(alvoPonto) ? alvoPonto : null);
    if (!alvoPonto || !alvoPonto.isConnected || !visivel(alvoPonto)) { ponto.classList.remove('visivel'); foco?.classList.remove('visivel'); mostrarBotaoMostrar(false); return; }
    const r = alvoPonto.getBoundingClientRect();
    // a barra de abas do celular fica fixa embaixo: a aba está sempre à vista
    const naBarraFixa = !!alvoPonto.closest('#tipos') && getComputedStyle(q('#tipos')).position === 'fixed';
    // fora dela, o que fica atrás da barra de abas também conta como fora
    const baixo = innerHeight - (innerWidth <= 720 ? 80 : 8);
    const fora = !naBarraFixa && (r.bottom < 8 || r.top > baixo);
    mostrarBotaoMostrar(fora, r.bottom < 8);
    if (fora || atrasDoBalao(r)) { ponto.classList.remove('visivel'); foco.classList.remove('visivel'); return; }
    // painel da disciplina aberto (e o alvo fora dele): sem escurecer a tela,
    // senão o painel fica apagado por baixo do foco
    const painel = q('#detalhe');
    const painelPorCima = painel && !painel.hidden && !painel.contains(alvoPonto);
    // o foco só aparece com o balão aberto; quando a pessoa vai fazer, ele sai
    if (!painelPorCima && !cartao.classList.contains('compacto') && cartao.classList.contains('visivel')) {
      const folga = 6;
      const raio = parseFloat(getComputedStyle(alvoPonto.matches('.etiqueta') ? alvoPonto.querySelector('span') || alvoPonto : alvoPonto).borderTopLeftRadius) || 10;
      Object.assign(foco.style, {
        left: `${r.left - folga}px`, top: `${r.top - folga}px`,
        width: `${r.width + folga * 2}px`, height: `${r.height + folga * 2}px`, borderRadius: `${raio + folga}px`,
      });
      foco.classList.add('visivel');
    } else foco.classList.remove('visivel');
    // o ponto vai num canto do alvo que esteja à vista: nada (painel, balão,
    // broto) pode estar por cima dele; nenhum canto livre, ponto escondido
    const cantos = [[r.right - 5, r.top + 5], [r.left + 5, r.top + 5], [r.right - 5, r.bottom - 5], [r.left + 5, r.bottom - 5]];
    const livre = cantos.map(([x, y]) => [Math.min(Math.max(x, 6), innerWidth - 10), Math.max(y, 6)])
      .find(([x, y]) => { const el = document.elementFromPoint(x, y); return el && (alvoPonto === el || alvoPonto.contains(el)); });
    if (!livre) { ponto.classList.remove('visivel'); return; }
    ponto.style.left = `${livre[0]}px`;
    ponto.style.top = `${livre[1]}px`;
    ponto.classList.add('visivel');
  }
  function mostrarBotaoMostrar(sim, acima = false) {
    const b = cartao?.querySelector('.missao-mostrar');
    if (b && b.hidden === sim) b.hidden = !sim;
    if (!rolar) return;
    const texto = acima ? 'Role para cima' : 'Role para baixo';
    if (sim && rolar.lastChild.textContent !== texto) rolar.lastChild.textContent = texto;
    rolar.classList.toggle('acima', acima);
    rolar.classList.remove('visivel');
  }
  function esconderPonto() { alvoPonto = null; marcarAlvo(null); ponto?.classList.remove('visivel'); rolar?.classList.remove('visivel'); foco?.classList.remove('visivel'); cancelAnimationFrame(quadro); }

  // o ponto acompanha a rolagem; a dica é revista de tempos em tempos
  let ultimaRevisao = 0;
  function acompanhar() {
    cancelAnimationFrame(quadro);
    const passo = (t) => {
      if (!missaoNoCartao) return;
      if (t - ultimaRevisao > 400) { ultimaRevisao = t; atualizarDica(); }
      posicionarPonto();
      quadro = requestAnimationFrame(passo);
    };
    quadro = requestAnimationFrame(passo);
  }

  function mostrarOnde() {
    if (!alvoPonto) return;
    rolarAte(alvoPonto);
    ponto.classList.remove('destaque'); void ponto.offsetWidth; ponto.classList.add('destaque');
  }

  // -------------------------------------------------------------------
  // Missão cumprida: o broto cresce e a próxima aparece
  // -------------------------------------------------------------------
  let proximaTempo = null;
  function completar(id, { depoisDoDownload = false } = {}) {
    if (estado.fechado || feita(id) || !MISSOES.some((m) => m.id === id)) return;
    estado.feitas.push(id);
    gravar();
    window.registrarUso?.(`acao:missao_${id}`);
    const n = feitas();
    esconderPonto();
    clearTimeout(proximaTempo);
    // baixar o mural abre a janela de download do navegador por cima da
    // página: a festa espera a pessoa voltar para a página
    if (depoisDoDownload) { esperarVolta(id); return; }
    // painel aberto no celular esconde o broto: a recompensa espera ele fechar
    if (!brotoAVista()) { comemoracaoPendente = id; esperarBroto(); return; }
    comemorar(id, n);
  }

  // volta da janela de download: foco de novo, página visível de novo ou um
  // toque na página (no mínimo 1,5 s depois); sem nada disso, em 8 s
  function esperarVolta(id) {
    esconderCartao();
    const inicio = Date.now();
    let feito = false;
    const limpar = () => {
      removeEventListener('focus', aoVoltar);
      document.removeEventListener('visibilitychange', aoVoltar);
      document.removeEventListener('pointerdown', aoVoltar, true);
      clearTimeout(limite);
    };
    function aoVoltar() {
      if (feito || document.visibilityState === 'hidden') return;
      const falta = 1500 - (Date.now() - inicio);
      if (falta > 0) { setTimeout(aoVoltar, falta); return; }
      feito = true; limpar();
      setTimeout(() => {
        if (!brotoAVista()) { comemoracaoPendente = id; esperarBroto(); return; }
        comemorar(id, feitas());
      }, 500);
    }
    addEventListener('focus', aoVoltar);
    document.addEventListener('visibilitychange', aoVoltar);
    document.addEventListener('pointerdown', aoVoltar, true);
    const limite = setTimeout(aoVoltar, 8000);
  }

  // o broto está na tela (no celular, some enquanto o painel da disciplina está aberto)
  const brotoAVista = () => !!area && !area.hidden && getComputedStyle(area).visibility !== 'hidden';
  let comemoracaoPendente = null;
  let vigiaBroto = null;
  function esperarBroto() {
    if (vigiaBroto) return;
    vigiaBroto = new MutationObserver(() => {
      if (!brotoAVista() || !comemoracaoPendente) return;
      vigiaBroto.disconnect(); vigiaBroto = null;
      const id = comemoracaoPendente; comemoracaoPendente = null;
      // um respiro para o painel sair antes da festa
      setTimeout(() => comemorar(id, feitas()), 450);
    });
    vigiaBroto.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }

  function comemorar(id, n) {
    if (n === TOTAL) {
      window.registrarUso?.('acao:missoes_todas');
      virarArvore();
      return;
    }
    const m = MISSOES.find((x) => x.id === id);
    // 1) o balão da missão se enche de verde: missão cumprida
    cumprida(m, n);
    // 2) o balão sai e o broto vem para perto, cresce em destaque e volta
    proximaTempo = setTimeout(() => {
      esconderCartao();
      broto.classList.remove('celebra'); void broto.offsetWidth; broto.classList.add('celebra');
      setTimeout(() => { crescer(n); faiscas(8, true); }, 450);
      setTimeout(() => broto.classList.remove('celebra'), 2300);
      // 3) a próxima missão chega num balão branco de novo
      proximaTempo = setTimeout(() => { if (!recolhido) mostrarMissao(); }, 2400);
    }, 1700);
  }

  function cumprida(m, n) {
    missaoNoCartao = null;
    cartao.className = 'missao-cartao feito';
    cartao.innerHTML = `
      <div class="missao-cabeca"><span class="missao-rotulo">Missão cumprida · ${n} de ${TOTAL}</span></div>
      <p class="missao-titulo missao-feita"><svg class="missao-check" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m7.5 12.4 3 3 6-6.4"/></svg>
        <span><b>Missão ${esc(m.nome)}</b> concluída!</span></p>`;
    abrirCartao();
  }

  // a virada: o broto se estica, brilha, recolhe na terra e a árvore sobe
  function virarArvore() {
    esconderCartao();
    if (semAnimacao()) { crescer(TOTAL); mostrarFim(); return; }
    broto.classList.add('virando', 'celebra-grande');
    crescer(TOTAL - 1);
    broto.querySelector('.broto-anel-cheio').style.strokeDasharray = '100 100';
    setTimeout(() => { faiscas(12, true); broto.classList.add('brilha'); }, 650);
    setTimeout(() => { crescer(TOTAL); }, 900);
    setTimeout(() => { broto.classList.remove('virando', 'brilha'); }, 2300);
    setTimeout(() => { broto.classList.remove('celebra-grande'); mostrarFim(); }, 3400);
  }

  function mostrarFim() {
    missaoNoCartao = null;
    esconderPonto();
    cartao.className = 'missao-cartao fim';
    cartao.innerHTML = `
      <div class="missao-cabeca"><span class="missao-rotulo">Primeiros passos completos</span>
        <button type="button" class="missao-fechar" aria-label="Fechar" data-dica="Fechar">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg></button></div>
      <p class="missao-titulo">${LAMPADA ? 'Sua lâmpada acendeu' : `Seu broto virou ${ARVORE}`}. Agora você já sabe usar tudo por aqui.</p>
      <button type="button" class="missao-guardar">${LAMPADA ? 'Guardar a lâmpada' : 'Guardar a árvore'}</button>`;
    abrirCartao();
  }

  // some da tela (volta pelo link "Primeiros passos" do rodapé)
  function desligar() {
    estado.fechado = true; gravar();
    esconderCartao();
    area?.classList.add('saindo');
    setTimeout(() => { if (area && estado.fechado) area.hidden = true; }, 320);
    atualizarLinkRodape();
  }
  function ligar() {
    estado.fechado = false; gravar(); recolher(false);
    area.hidden = false; area.classList.remove('saindo');
    crescer(feitas());
    if (feitas() === TOTAL) mostrarFim(); else mostrarMissao();
    atualizarLinkRodape();
  }
  function atualizarLinkRodape() {
    const b = document.getElementById('reverMissoes');
    if (b) b.textContent = estado.fechado ? 'Primeiros passos' : 'Esconder primeiros passos';
  }

  // -------------------------------------------------------------------
  // O que conta como missão feita
  // -------------------------------------------------------------------
  // as respostas só contam depois que a pessoa mexe na página (a primeira
  // tela abre sozinha e não vale); tocar no broto e no cartão não conta
  let interagiu = false;
  const inicioAberto = () => document.body.classList.contains('com-inicio');
  const marcar = (e) => {
    if (!e.isTrusted || e.target.closest?.('.broto-area, #inicio') || inicioAberto()) return;
    interagiu = true;
    // a pessoa foi fazer: o cartão encolhe para uma linha e não cobre a tela
    if (missaoNoCartao) compactar(true);
  };
  document.addEventListener('pointerdown', marcar, true);
  document.addEventListener('keydown', marcar, true);

  document.addEventListener('grade:resposta', (e) => {
    if (!interagiu) return;
    const tipo = e.detail?.tipo;
    if (tipo === 'prerequisitos' || tipo === 'libera') completar(tipo);
    conferirTela();
  });
  document.addEventListener('toggle', (e) => {
    const sec = e.target;
    if (!sec.open || !interagiu) return;
    if (sec.id === 'secao-optativas') completar('optativas');
    if (sec.id === 'secao-complementares') completar('complementares');
  }, true);
  function conferirTela() {
    if (q('#etiquetas .etiqueta.concluida')) completar('cursadas');
    if (q('#etiquetas .etiqueta.planejada')) completar('planejar');
  }
  let espera = null;
  const conferirDepois = () => { clearTimeout(espera); espera = setTimeout(conferirTela, 400); };
  document.addEventListener('click', (e) => {
    if (!e.isTrusted) return;
    if (e.target.closest?.('#baixarMural')) completar('mural', { depoisDoDownload: true });
    conferirDepois();
  }, true);
  document.addEventListener('change', conferirDepois, true);

  function iniciar() {
    // quem já importou o histórico antes já marcou o que cursou
    if (temHistorico() && !feita('cursadas')) { estado.feitas.push('cursadas'); gravar(); }
    // tudo feito numa visita anterior: o broto some (volta pelo rodapé)
    if (feitas() === TOTAL && !estado.fechado) { estado.fechado = true; gravar(); }
    montar();
    crescer(feitas());
    atualizarLinkRodape();
    document.getElementById('reverMissoes')?.addEventListener('click', () => (estado.fechado ? ligar() : desligar()));
    const detalhe = document.getElementById('detalhe');
    if (detalhe) {
      // a missão da ementa só conta quando a ementa aparece de verdade no painel
      // (no celular o painel abre compacto: é preciso tocar em "Ver mais")
      const conferirEmenta = () => { if (interagiu && viuEmenta()) completar('ementa'); };
      new MutationObserver(() => setTimeout(conferirEmenta, 250))
        .observe(detalhe, { attributes: true, attributeFilter: ['hidden', 'class'], childList: true });
      detalhe.addEventListener('scroll', conferirEmenta, { passive: true });
      addEventListener('scroll', conferirEmenta, { passive: true });
    }
    if (estado.fechado) { area.hidden = true; return; }
    // a missão surge pouco depois de a página abrir; com a tela de escolher
    // instituição e curso aberta, ela espera essa tela fechar e já chega
    // pronta (balão aberto, tela escurecida e o lugar aceso)
    const surgir = () => { if (!missaoNoCartao && !estado.fechado && !recolhido && !inicioAberto()) mostrarMissao(); };
    setTimeout(surgir, 1400);
    let inicioAntes = inicioAberto();
    new MutationObserver(() => {
      const agora = inicioAberto();
      if (agora && !inicioAntes) { esconderCartao(); }
      if (!agora && inicioAntes) { ultimoRolado = null; setTimeout(surgir, 900); }
      inicioAntes = agora;
    }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
