// =====================================================================
// Página /admin: login e gestão das sugestões
// =====================================================================
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const TIPOS = { SUGESTAO: 'Sugestão', ERRO_DADOS: 'Erro nos dados', OUTRO: 'Outro assunto', NOVO_CURSO: 'Novo curso' };
const STATUS = [
  ['NOVA', 'Novas'], ['LIDA', 'Lidas'], ['RESOLVIDA', 'Resolvidas'], ['DESCARTADA', 'Descartadas'], ['', 'Todas'],
];
const ROTULO_STATUS = { NOVA: 'Nova', LIDA: 'Lida', RESOLVIDA: 'Resolvida', DESCARTADA: 'Descartada' };
let filtro = 'NOVA';

async function api(caminho, opcoes = {}) {
  const r = await fetch(`/api/admin${caminho}`, {
    ...opcoes,
    headers: { 'Content-Type': 'application/json', ...(opcoes.headers || {}) },
    credentials: 'same-origin',
  });
  const corpo = await r.json().catch(() => ({}));
  if (r.status === 401 && caminho !== '/login') { mostrarEntrar(); throw new Error(corpo.erro); }
  if (!r.ok) throw new Error(corpo.erro || 'Algo deu errado.');
  return corpo;
}

function mostrarEntrar(aviso) {
  $('#painelAdmin').hidden = true;
  $('#sair').hidden = true;
  $('#entrar').hidden = false;
  if (aviso) $('#avisoEntrar').textContent = aviso;
  $('#formEntrar').elements.senha.focus();
}

// o navegador de quem entra no painel deixa de entrar nas métricas do site
const CHAVE_SEM_METRICAS = 'grade_sem_metricas';
async function mostrarIgnorar() {
  const caixa = $('#ignorarMetricas');
  let ignorado = false;
  try { ignorado = localStorage.getItem(CHAVE_SEM_METRICAS) === '1'; } catch { /* sem armazenamento */ }
  let rede = null;
  try { rede = await api('/rede'); } catch { /* sem a rede: mostra só o navegador */ }
  const ate = rede?.ate ? new Date(rede.ate).toLocaleDateString('pt-BR') : '';
  const link = `${location.origin}/?sem-metricas`;
  // uma linha só: três botões que ligam e desligam; os detalhes ficam na dica (passar o mouse)
  const marcado = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
  caixa.innerHTML = `
    <span class="adm-ignorar-rotulo">Não contar meus acessos:</span>
    <span class="adm-filtro adm-ignorar-opcoes">
      <button type="button" id="alternarMetricas" aria-pressed="${ignorado}"
        data-dica="${ignorado ? 'Este navegador não entra nas métricas. Toque para voltar a contar.' : 'Toque para este navegador não entrar nas métricas.'}">${ignorado ? marcado : ''}Este navegador</button>
      ${rede && !rede.indisponivel ? `<button type="button" id="alternarRede" aria-pressed="${!!rede.ignorada}"
        data-dica="${rede.ignorada ? `Os acessos desta rede (o seu IP de agora) não contam até ${esc(ate)}. Toque para voltar a contar.` : 'Por 30 dias, os acessos desta rede (o seu IP de agora) não contam. Só use em casa ou no seu celular: numa rede compartilhada, como a da UFRN, deixaria de contar todo mundo. O IP não é guardado, só uma marca cifrada dele.'}">${rede.ignorada ? marcado : ''}Esta rede${rede.ignorada ? ` · até ${esc(ate.slice(0, 5))}` : ''}</button>` : ''}
      <button type="button" id="copiarSemMetricas" data-dica="Copia o link ${esc(link)}. Abra-o uma vez no outro aparelho (celular, outro navegador) para ele não contar.">Link para outro aparelho</button>
    </span>`;
  $('#alternarMetricas').onclick = () => {
    try { if (ignorado) localStorage.removeItem(CHAVE_SEM_METRICAS); else localStorage.setItem(CHAVE_SEM_METRICAS, '1'); } catch { /* sem armazenamento */ }
    mostrarIgnorar();
  };
  const botaoRede = $('#alternarRede');
  if (botaoRede) botaoRede.onclick = async () => {
    botaoRede.disabled = true;
    try { await api('/rede', { method: 'POST', body: JSON.stringify({ ignorar: !rede.ignorada }) }); } catch { /* mostra o estado real abaixo */ }
    mostrarIgnorar();
  };
  $('#copiarSemMetricas').onclick = async (e) => {
    const botao = e.currentTarget;
    try { await navigator.clipboard.writeText(link); botao.textContent = 'Link copiado'; } catch { botao.textContent = 'Não deu para copiar'; }
    setTimeout(() => { botao.textContent = 'Link para outro aparelho'; }, 2500);
  };
}

async function mostrarPainel() {
  try { if (!localStorage.getItem('grade_sem_metricas_escolhido')) { localStorage.setItem(CHAVE_SEM_METRICAS, '1'); localStorage.setItem('grade_sem_metricas_escolhido', '1'); } } catch { /* sem armazenamento */ }
  mostrarIgnorar();
  $('#entrar').hidden = true;
  $('#painelAdmin').hidden = false;
  $('#sair').hidden = false;
  await Promise.all([carregar(), carregarUso(), carregarSigaa()]);
}

// ---------- conferência com o SIGAA ----------
const SITUACAO_SIGAA = {
  igual: ['ok', 'Igual'], atualizado: ['novo', 'Atualizado'], erro: ['erro', 'Erro'], diferente: ['atencao', 'Conferir'],
  'sem-dados': ['neutro', 'Não publicado'], suspeita: ['erro', 'Suspeita'],
};
const quandoSigaa = (iso) => new Date(iso).toLocaleString('pt-BR', {
  timeZone: 'America/Fortaleza', weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit',
}).replace(',', '');
const selo = (sit) => { const [cls, txt] = SITUACAO_SIGAA[sit] || ['neutro', sit]; return `<span class="adm-selo ${cls}">${esc(txt)}</span>`; };
const nomeDisc = (c) => `<code>${esc(c)}</code> ${esc(nomesDisciplinas?.[c.toLowerCase()] ? bonito(nomesDisciplinas[c.toLowerCase()]) : '')}`;
const TIPO_MUD = { nova: 'turma nova', saiu: 'saiu', mudou: 'mudou' };

// o que uma parte (turmas ou calendário) achou num período
function parteSigaa(titulo, parte) {
  if (!parte) return '';
  const mud = parte.mudancas || [];
  const lista = mud.length ? `<ul class="adm-sigaa-mud">${mud.map((m) => (m.codigo
    ? `<li><span>${nomeDisc(m.codigo)} <em>${TIPO_MUD[m.tipo] || ''}</em></span><s>${esc(m.antes)}</s><b>${esc(m.depois)}</b></li>`
    : `<li><span>${esc(m.campo)}</span><s>${esc(m.antes)}</s><b>${esc(m.depois)}</b></li>`)).join('')}</ul>` : '';
  const texto = parte.texto ? esc(parte.texto)
    : parte.total ? `${parte.total} turmas de ${parte.disciplinas} disciplinas${parte.situacao === 'igual' ? (parte.semHorario ? ', as mesmas do site' : ' conferidas') : ''}`
      : parte.situacao === 'igual' ? 'Datas conferidas' : '';
  const falta = parte.faltando?.length ? ` · não achei no PDF: ${esc(parte.faltando.join(', '))}` : '';
  const notas = [
    parte.fonte === 'drive' && parte.capturada ? `Da Lista de Solicitações do SIGAA salva pelo robô em ${esc(quandoSigaa(parte.capturada))}.` : '',
    parte.fonte === 'drive' && !parte.capturada ? 'Da tela do Calendário Acadêmico do SIGAA salva pelo robô.' : '',
    parte.fonte === 'pdf' ? 'Do PDF do calendário universitário.' : '',
    parte.semHorario ? 'O SIGAA público não mostra horário nem vagas: aqui só se confere quais disciplinas têm turma e quantas. Horário e vagas vêm da Lista de Solicitações.' : '',
    parte.fora?.length ? `Não aparecem na consulta da EAJ (podem ser oferecidas por outra unidade): ${parte.fora.map((c) => nomeDisc(c)).join(', ')}.` : '',
  ].filter(Boolean).map((n) => `<p class="adm-sigaa-nota">${n}</p>`).join('');
  return `<div class="adm-sigaa-parte"><div class="adm-sigaa-linha"><strong>${titulo}</strong>${selo(parte.situacao)}<small>${texto}${falta}</small></div>${lista}${notas}</div>`;
}
function detalhesSigaa(det) {
  const periodos = (det?.periodos || []).map((p) => `
    <div class="adm-sigaa-periodo"><h3>${esc(p.periodo)}</h3>${parteSigaa('Turmas', p.turmas)}${parteSigaa('Calendário', p.calendario)}</div>`).join('');
  const d = det?.drive;
  const avisoDrive = !d ? ''
    : !d.configurado ? '<p class="adm-sigaa-nota">A pasta do Drive do robô ainda não está configurada: horários e vagas não são atualizados sozinhos.</p>'
      : !d.erro && !d.arquivos?.length ? '<p class="adm-sigaa-nota">A pasta do Drive do robô está vazia: o robô ainda não rodou.</p>' : '';
  return (periodos + avisoDrive) || '<p class="adm-uso-vazio">Sem detalhes.</p>';
}
async function carregarSigaa() {
  const corpo = $('#sigaaCorpo');
  try {
    if (!nomesDisciplinas) await carregarNomes().catch(() => {});
    const { consultas } = await api('/sigaa');
    if (!consultas.length) {
      corpo.innerHTML = '<p class="adm-uso-vazio">Nenhuma consulta ainda. A primeira roda na próxima segunda, ou agora, pelo botão.</p>';
      return;
    }
    const [ultima, ...antes] = consultas;
    corpo.innerHTML = `
      <div class="adm-sigaa-ultima">${selo(ultima.situacao)}<span>${esc(ultima.resumo)}</span>
        <small>${esc(quandoSigaa(ultima.executada_em))} · ${ultima.origem === 'agendada' ? 'automática' : 'manual'}</small></div>
      ${detalhesSigaa(ultima.detalhes)}
      ${antes.length ? `<details class="adm-sigaa-hist"><summary>Consultas anteriores <small>${antes.length}</small></summary>
        <ol>${antes.map((c) => `<li><details><summary>${selo(c.situacao)}<span>${esc(c.resumo)}</span>
          <small>${esc(quandoSigaa(c.executada_em))} · ${c.origem === 'agendada' ? 'automática' : 'manual'}</small></summary>
          ${detalhesSigaa(c.detalhes)}</details></li>`).join('')}</ol></details>` : ''}`;
  } catch (e) {
    corpo.innerHTML = `<p class="adm-uso-vazio">Não foi possível ler as consultas: ${esc(e.message)}</p>`;
  }
}
$('#consultarSigaa').addEventListener('click', async (e) => {
  const b = e.currentTarget;
  b.disabled = true;
  b.textContent = 'Consultando o SIGAA…';
  try { await api('/sigaa/consultar', { method: 'POST' }); } catch { /* o erro fica registrado na consulta */ }
  b.disabled = false;
  b.textContent = 'Consultar agora';
  carregarSigaa();
});

// ---------- acessos (contagem anônima) ----------
const NOMES_EVENTO = {
  'aba:prerequisitos': 'Precisa antes', 'aba:libera': 'Libera depois',
  'aba:grade': 'Grade e horas', 'aba:disponiveis': 'O que posso cursar',
  'aba:complementares': 'Horas complementares', 'aba:sugestoes': 'Sugestões',
  'acao:importar_historico': 'Importou o histórico', 'acao:planejar': 'Pôs disciplina no mural',
  'acao:baixar_mural': 'Baixou o mural', 'acao:linkedin': 'Publicou no LinkedIn',
  'acao:baixar_desempenho': 'Baixou a imagem do desempenho',
  'acao:curso_tads': 'Trocou para o TADS', 'acao:curso_bti_noturno': 'Trocou para o BTI noturno',
};
// cursos do site: sigla do evento "curso:" (e da sugestão) -> nome e cor da logo
const CURSOS_ADMIN = {
  tads: { nome: 'TADS', detalhe: 'Análise e Desenvolvimento de Sistemas · EAJ', cor: '#457e51' },
  bti: { nome: 'BTI noturno', detalhe: 'Tecnologia da Informação · IMD', cor: '#0b47c4' },
};
const cursoAdmin = (c) => CURSOS_ADMIN[String(c || '').toLowerCase().replace(/_noturno$/, '')];
// primeiros passos: quantos navegadores fizeram cada missão
const ICONE_MISSAO = {
  prerequisitos: '<circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="12" r="2.5"/><path d="M8.3 7.2 15.7 11M8.3 16.8l7.4-3.8"/>',
  libera: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="m8.3 10.8 7.4-3.8M8.3 13.2l7.4 3.8"/>',
  ementa: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>',
  optativas: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><path d="M16.5 14v5M14 16.5h5"/>',
  complementares: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>',
  cursadas: '<circle cx="12" cy="12" r="8"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  planejar: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  mural: '<path d="M12 4v11M7 10.5l5 5 5-5"/><path d="M5 20h14"/>',
  todas: '<path d="M12 21V11"/><path d="M12 11c-4 0-6-3-6-6 4 0 6 2 6 6zM12 13c3 0 6-2 6-6-3 0-6 2-6 6z"/>',
};
const MISSOES_ADMIN = [
  ['prerequisitos', 'Viu pré-requisitos'], ['libera', 'Viu o que libera'], ['ementa', 'Abriu uma ementa'],
  ['optativas', 'Abriu as optativas'], ['complementares', 'Abriu as complementares'],
  ['cursadas', 'Marcou o que cursou'], ['planejar', 'Planejou o semestre'], ['mural', 'Baixou o mural'], ['todas', 'Fez todas'],
];
const DIAS_SEMANA = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
const NOMES_ABA = {
  inicio: 'Entrada', prerequisitos: 'Pré-requisitos', libera: 'Libera depois',
  grade: 'Grade e horas', disponiveis: 'O que posso cursar', complementares: 'Horas complementares', sugestoes: 'Sugestões',
};
// desde a 2.40 o menu tem 4 abas: "libera" virou um modo de Pré-requisitos e as
// horas complementares ficam dentro de Grade e horas. Os dados antigos entram
// na aba onde aquilo mora hoje. Os números da aba Buscar, que saiu do site, foram apagados (2.52.7).
const ORDEM_MENU = ['prerequisitos', 'grade', 'disponiveis', 'sugestoes'];
const ABA_DO_MENU = { libera: 'prerequisitos', complementares: 'grade' };
const abaDoMenu = (a) => ABA_DO_MENU[a] || a;
function juntarAbas(itens) {
  const m = new Map();
  itens.forEach((e) => { const k = abaDoMenu(e.chave); m.set(k, (m.get(k) || 0) + e.total); });
  const pos = (k) => (ORDEM_MENU.includes(k) ? ORDEM_MENU.indexOf(k) : 99);
  return [...m].map(([chave, total]) => ({ chave, total })).sort((a, b) => pos(a.chave) - pos(b.chave));
}
const NOMES_ZONA = {
  inicio: 'tela inicial', mural: 'mural', desempenho: 'desempenho', trilha: 'lista de disciplinas',
  optativas: 'lista de optativas', escolhida: 'disciplina escolhida',
  historico: 'histórico', detalhe: 'painel de detalhes', pergunta: 'frase', extra: 'área de cima', resposta: 'resposta',
  abas: 'abas', topo: 'cabeçalho', rodape: 'rodapé', lacuna: 'seletor', pagina: 'página', balao: 'balão', missoes: 'primeiros passos',
};
const NOMES_ID = {
  baixarmural: 'Baixar imagem do mural', limparmural: 'Limpar mural', compartilhardesempenho: 'Publicar no LinkedIn',
  baixardesempenho: 'Baixar a imagem do desempenho', limparconcluidas: 'Limpar marcações', limparhistorico: 'Limpar histórico',
  contarmatr: 'Contar matriculadas', arquivohistorico: 'Importar histórico', instalar: 'Instalar o app',
  instalarapp: 'Instalar o app', revermissoes: 'Rever os primeiros passos', buscacomp: 'Busca das horas complementares',
  novasugestao: 'Enviar outra sugestão', broto: 'Primeiros passos (broto ou lâmpada)',
};
let nomesDisciplinas = null;
async function carregarNomes() {
  if (nomesDisciplinas) return nomesDisciplinas;
  nomesDisciplinas = {};
  try {
    const o = await (await fetch('/api/opcoes')).json();
    [...Object.values(o.componentes || {}), ...Object.values(o.optativas || {})].flat()
      .forEach((c) => { nomesDisciplinas[c.codigo.toLowerCase()] = c.nome; });
  } catch { /* sem nomes, mostra só o código */ }
  return nomesDisciplinas;
}
const MINUSCULAS = new Set(['e', 'de', 'da', 'do', 'das', 'dos', 'a', 'o', 'em', 'para', 'na', 'no', 'com']);
// nomes todos em maiúsculas (TADS) ficam legíveis; os que já vêm em maiúsculas e
// minúsculas (BTI) ficam como estão, para não estragar siglas
const bonito = (t) => (/[a-zà-ú]/.test(String(t || '')) ? String(t) : String(t || '').toLowerCase().split(' ')
  .map((p, i) => (/^(i|ii|iii|iv|v|vi)$/.test(p) ? p.toUpperCase() : i && MINUSCULAS.has(p) ? p : p.charAt(0).toUpperCase() + p.slice(1))).join(' '));
const textoSlug = (t) => t.replace(/_/g, ' ');
function nomeDoAlvo(alvo) {
  const [tipo, ...resto] = alvo.split(':');
  const valor = resto.join(':');
  if (tipo === 'disciplina' || tipo === 'ementa') return `${valor.toUpperCase()} ${nomesDisciplinas[valor] ? bonito(nomesDisciplinas[valor]) : ''}`.trim();
  if (tipo === 'lacuna') return { codigo: 'Seletor de disciplina', estrutura: 'Seletor de grade', curso: 'Seletor de curso', campus: 'Seletor de campus' }[valor] || `Seletor "${textoSlug(valor)}"`;
  if (tipo === 'area') return `área ${textoSlug(valor)}`;
  if (tipo === 'chip') return { obrigatorias: 'Horas obrigatórias (cabeçalho)', optativas: 'Horas optativas (cabeçalho)', complementares: 'Horas complementares (cabeçalho)', grade: 'Horas do cabeçalho' }[valor] || `Horas ${textoSlug(valor)} (cabeçalho)`;
  if (tipo === 'link') return `link /${textoSlug(valor)}`;
  if (tipo === 'link_externo') return `link externo (${valor.replace(/_/g, '.')})`;
  if (tipo === 'botao') { const t = textoSlug(valor); return `Botão “${t.charAt(0).toUpperCase()}${t.slice(1)}”`; }
  if (tipo === 'abrir') return { secao_optativas: 'abrir a lista de optativas', secao_complementares: 'abrir as horas complementares' }[valor] || `abrir "${textoSlug(valor)}"`;
  if (tipo === 'curso') return `Escolheu o curso ${cursoAdmin(valor)?.nome || textoSlug(valor)}`;
  if (alvo === 'pedido_de_curso') return 'Pedir outro curso';
  if (alvo === 'opcao_da_lacuna') return 'Escolheu uma opção no seletor';
  if (alvo.startsWith('#')) return NOMES_ID[alvo.slice(1)] || alvo;
  return textoSlug(alvo);
}
const num = (n) => Number(n || 0).toLocaleString('pt-BR');

// ---------- gráficos do painel de acessos ----------
// cada aba tem uma cor fixa, usada em todos os gráficos
const COR_ABA = {
  disponiveis: '#457e51', grade: '#2563eb', prerequisitos: '#7c3aed',
  libera: '#d97706', complementares: '#db2777', sugestoes: '#5b6b82', inicio: '#94a3b8',
};
const corAba = (a) => COR_ABA[a] || '#94a3b8';
const nomeAba = (a) => NOMES_ABA[a] || a;
const pct = (v, t) => (t ? Math.round((v / t) * 100) : 0);
const plural = (n, um, varios) => `${num(n)} ${n === 1 ? um : varios}`;

// variação em relação a um período anterior: seta + porcentagem
function variacao(agora, antes) {
  if (!antes) return agora ? '<span class="adm-var sobe">novo</span>' : '';
  const v = Math.round(((agora - antes) / antes) * 100);
  if (v === 0) return '<span class="adm-var">= igual</span>';
  return `<span class="adm-var ${v > 0 ? 'sobe' : 'desce'}">${v > 0 ? '▲' : '▼'} ${Math.abs(v)}%</span>`;
}

// barra única dividida pelas abas (participação de cada uma) + legenda
function barraParticipacao(itens) {
  const total = itens.reduce((s, e) => s + e.total, 0);
  if (!total) return '<p class="adm-uso-vazio">Nada ainda.</p>';
  return `
    <div class="adm-pilha">${itens.map((e) => `<i style="flex:${e.total};background:${corAba(e.chave)}"
      data-dica="${esc(nomeAba(e.chave))}: ${num(e.total)} (${pct(e.total, total)}%)"></i>`).join('')}</div>
    <ul class="adm-legenda">${itens.map((e) => `
      <li><i style="background:${corAba(e.chave)}"></i><span>${esc(nomeAba(e.chave))}</span><b>${pct(e.total, total)}%</b></li>`).join('')}</ul>`;
}

// rosca de aparelhos
function rosca(celular, total) {
  const r = 30, c = 2 * Math.PI * r, f = total ? celular / total : 0;
  return `<svg viewBox="0 0 80 80" class="adm-rosca" aria-hidden="true">
    <circle cx="40" cy="40" r="${r}" fill="none" stroke="${total ? '#2563eb' : 'var(--linha)'}" stroke-width="12"/>
    <circle cx="40" cy="40" r="${r}" fill="none" stroke="var(--menta)" stroke-width="12"
      stroke-dasharray="${(c * f).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 40 40)"/></svg>`;
}

// visitas por dia, empilhadas por aparelho
function graficoDias(porDia) {
  const max = Math.max(1, ...porDia.map((x) => x.total));
  const passo = max <= 5 ? 1 : Math.ceil(max / 4 / 5) * 5;
  const topo = Math.ceil(max / passo) * passo;
  const linhas = [];
  for (let v = 0; v <= topo; v += passo) linhas.push(`<span style="bottom:${(v / topo) * 100}%"><em>${v}</em></span>`);
  const barras = porDia.map((x, i) => {
    const data = new Date(`${x.dia}T12:00:00`);
    const rotulo = data.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' });
    const fim = [0, 6].includes(data.getDay());
    const marca = (i % 7 === 0 && i < porDia.length - 3) || i === porDia.length - 1
      ? `<small>${i === porDia.length - 1 ? 'hoje' : data.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}</small>` : '';
    return `<span class="adm-dia${fim ? ' fim' : ''}" style="--h:${(x.total / topo) * 100}%;--c:${x.total ? (x.celular / x.total) * 100 : 0}%"
      data-dica="${esc(rotulo)}: ${plural(x.total, 'visita', 'visitas')} (${num(x.celular)} pelo celular)"><i></i>${marca}</span>`;
  }).join('');
  return `<div class="adm-grafico"><div class="adm-grade-linhas">${linhas.join('')}</div><div class="adm-dias2">${barras}</div></div>`;
}

// mapa dia da semana × hora com legenda e pico
// (o período é o escolhido no topo dos acessos; o servidor já manda a soma dele)
function mapaSemana(mapaDados, rotuloPeriodo) {
  const grade = Array.from({ length: 7 }, () => Array(24).fill(0));
  mapaDados.forEach((c) => { grade[c.dia_semana - 1][c.hora] += c.total || 0; });
  const max = Math.max(1, ...grade.flat());
  let pico = [0, 0];
  grade.forEach((l, i) => l.forEach((v, h) => { if (v > grade[pico[0]][pico[1]]) pico = [i, h]; }));
  const temPico = grade[pico[0]][pico[1]] > 0;   // sem visitas, não há pico
  // faixas do dia: soma das 7 linhas
  const faixas = [['Madrugada', 0, 6], ['Manhã', 6, 12], ['Tarde', 12, 18], ['Noite', 18, 24]].map(([nome, a, b]) => ({
    nome, a, b, total: grade.reduce((s, l) => s + l.slice(a, b).reduce((x, y) => x + y, 0), 0),
  }));
  const totFaixas = faixas.reduce((s, f) => s + f.total, 0);
  // barrinhas de nível (como sinal de celular): uma a cada 25% das visitas
  const nivel = (p) => {
    const cheias = p ? Math.min(4, Math.ceil(p / 25)) : 0;
    return `<span class="adm-nivel" aria-hidden="true">${[1, 2, 3, 4].map((n) => `<i class="${n <= cheias ? 'cheia' : ''}"></i>`).join('')}</span>`;
  };
  // entre uma faixa e outra (6h, 12h e 18h) entra um vão, em todas as linhas
  const vao = (h) => (h > 0 && h % 6 === 0 ? '<span class="adm-mapa-vao" aria-hidden="true"></span>' : '');
  return `
    <div class="adm-mapa" role="table" aria-label="Visitas por dia da semana e hora, ${rotuloPeriodo}">
      <span></span>${faixas.map((f, k) => `${k ? '<span class="adm-mapa-vao" aria-hidden="true"></span>' : ''}<span class="adm-mapa-faixa">
        <b>${f.nome}</b> <small>${f.a}h–${f.b}h</small>${nivel(pct(f.total, totFaixas))}<em>${pct(f.total, totFaixas)}%</em></span>`).join('')}
      <span></span>${Array.from({ length: 24 }, (_, h) => `${vao(h)}<span class="adm-mapa-hora${h % 3 ? ' menor' : ''}" data-h="${h}">${h}h</span>`).join('')}
      ${grade.map((linha, i) => `<span class="adm-mapa-dia" data-d="${i}">${DIAS_SEMANA[i]}</span>${linha.map((v, h) =>
        `${vao(h)}<span class="adm-mapa-cel${temPico && i === pico[0] && h === pico[1] ? ' pico' : ''}" style="--a:${v ? 0.15 + 0.85 * (v / max) : 0}" data-d="${i}" data-h="${h}"
          data-dica="${DIAS_SEMANA[i]}, ${h}h: ${plural(v, 'visita', 'visitas')}"></span>`).join('')}`).join('')}
    </div>
    <div class="adm-mapa-rodape">
      <span class="adm-escala">menos <i style="--a:.15"></i><i style="--a:.4"></i><i style="--a:.7"></i><i style="--a:1"></i> mais</span>
      ${temPico ? `<span class="adm-pico">pico: <b>${DIAS_SEMANA[pico[0]]}, ${pico[1]}h</b></span>` : ''}
    </div>`;
}

// mira do mapa: ao passar o mouse (ou tocar) numa célula, o dia e a hora dela acendem
// nas bordas e a linha e a coluna ficam marcadas, para achar o lugar de relance
function ligarMiraMapa(caixa) {
  const mapa = caixa.querySelector('.adm-mapa');
  if (!mapa) return;
  const limpar = () => mapa.querySelectorAll('.mira, .ativo').forEach((el) => el.classList.remove('mira', 'ativo'));
  const mirar = (e) => {
    const cel = e.target.closest('.adm-mapa-cel');
    if (!cel) return;
    limpar();
    const { d, h } = cel.dataset;
    mapa.querySelectorAll(`.adm-mapa-cel[data-d="${d}"], .adm-mapa-cel[data-h="${h}"]`).forEach((el) => el.classList.add('mira'));
    mapa.querySelector(`.adm-mapa-dia[data-d="${d}"]`)?.classList.add('ativo');
    mapa.querySelector(`.adm-mapa-hora[data-h="${h}"]`)?.classList.add('ativo');
  };
  mapa.addEventListener('pointerover', mirar);
  mapa.addEventListener('pointerdown', mirar);
  mapa.addEventListener('pointerleave', limpar);
}

// fluxo entre abas: de onde vêm (esquerda) para onde vão (direita)
function fluxoCaminhos(caminhos, largura = 920) {
  if (!caminhos.length) return '<p class="adm-uso-vazio">Nada ainda.</p>';
  const somar = (lado) => {
    const m = new Map();
    caminhos.forEach((c) => m.set(c[lado], (m.get(c[lado]) || 0) + c.total));
    return [...m].sort((a, b) => b[1] - a[1]);
  };
  const esq = somar('de'), dir = somar('para');
  const total = caminhos.reduce((s, c) => s + c.total, 0);
  const W = Math.round(largura), estreito = W < 600;
  const H = Math.max(estreito ? 160 : 200, Math.max(esq.length, dir.length) * (estreito ? 30 : 40)), gap = estreito ? 6 : 10;
  const escala = (lista) => (H - gap * (lista.length - 1)) / total;
  const posicoes = (lista) => {
    const k = escala(lista); let y = 0; const m = new Map();
    lista.forEach(([aba, v]) => { m.set(aba, { y, h: v * k, usado: 0 }); y += v * k + gap; });
    return m;
  };
  const pe = posicoes(esq), pd = posicoes(dir), ke = escala(esq), kd = escala(dir);
  const x1 = estreito ? Math.round(W * 0.36) : 190, x2 = W - x1;
  const fitas = [...caminhos].sort((a, b) => b.total - a.total).map((c) => {
    const a = pe.get(c.de), b = pd.get(c.para);
    const ya = a.y + a.usado, yb = b.y + b.usado, ha = c.total * ke, hb = c.total * kd;
    a.usado += ha; b.usado += hb;
    const m = (x1 + x2) / 2;
    return `<path d="M${x1},${ya} C${m},${ya} ${m},${yb} ${x2},${yb} L${x2},${yb + hb} C${m},${yb + hb} ${m},${ya + ha} ${x1},${ya + ha} Z"
      fill="${corAba(c.de)}" class="adm-fita" data-dica="${esc(nomeAba(c.de))} → ${esc(nomeAba(c.para))}: ${num(c.total)}"/>`;
  }).join('');
  const nos = (m, x, ancora, dx) => [...m].map(([aba, p]) => `
    <rect x="${x - 4}" y="${p.y}" width="8" height="${Math.max(2, p.h)}" rx="3" fill="${corAba(aba)}"/>
    <text x="${x + dx}" y="${p.y + p.h / 2}" text-anchor="${ancora}" dominant-baseline="middle">${esc(nomeAba(aba))}</text>`).join('');
  return `<svg class="adm-fluxo${estreito ? ' estreito' : ''}" viewBox="-4 -4 ${W + 8} ${H + 8}" role="img" aria-label="Caminhos entre as abas">
    ${fitas}${nos(pe, x1, 'end', -10)}${nos(pd, x2, 'start', 10)}</svg>
    <div class="adm-fluxo-eixo"><span>saiu de</span><span>foi para</span></div>`;
}

// esquema da página de cada aba, com a intensidade dos cliques em cada parte.
// Só entram as partes que existem naquela aba, com o nome que aparece na tela.
const PARTES = {
  topo: ['Cabeçalho', 'logo, nome do curso e as horas cursadas'],
  abas: ['Abas', 'o menu com as 4 abas do site'],
  modo: ['Antes / depois', 'o seletor "Precisa antes" ou "Libera depois" da aba Pré-requisitos'],
  complementares: ['Horas complementares', 'a seção embaixo das optativas, com busca, na aba Grade e horas'],
  pergunta: ['Frase de cima', 'a frase "Quero ver..." e as palavras que dá para trocar'],
  lacuna: ['Frase de cima', 'a frase "Quero ver..." e as palavras que dá para trocar'],
  historico: ['Importar histórico', 'a caixa de importar o PDF do SIGAA'],
  trilha: ['Cartões das disciplinas', 'os cartões por período: 1 toque = vou cursar, 2 toques = concluída; inclui as optativas'],
  extra: ['Botões e legenda', 'legenda, setas dos períodos concluídos e botões de limpar'],
  mural: ['Mural da matrícula', 'o quadro de horários; tocar numa aula abre o painel da disciplina, e o ícone baixa a imagem'],
  desempenho: ['Desempenho', 'o hexágono das notas, as notas por área e o botão do LinkedIn'],
  resposta: ['Resultado', 'o que a aba mostra depois de escolher na frase'],
  optativas: ['Lista de optativas', 'a lista embaixo do mapa; tocar numa optativa abre o painel dela'],
  escolhida: ['Disciplina escolhida', 'o cartão preenchido da disciplina da frase; tocar abre o painel dela'],
  detalhe: ['Painel da disciplina', 'o painel com ementa, créditos, faltas, pré-requisitos e o que libera'],
  rodape: ['Rodapé', 'links de termos e privacidade'],
  inicio: ['Tela de boas-vindas', 'a tela que aparece ao abrir o site pela primeira vez, com a escolha do curso'],
  balao: ['Balão de dica', 'o balão que aparece ao passar o mouse ou tocar em algo'],
  missoes: ['Primeiros passos', 'o broto (no BTI, a lâmpada) no canto da tela e o cartão da missão'],
};
const NOME_RESULTADO = {
  grade: 'Mapa da grade', prerequisitos: 'Cadeia da disciplina',
  libera: 'Cadeia do que libera', complementares: 'Lista de atividades', sugestoes: 'Formulário de sugestão',
};
const DESC_RESULTADO = {
  grade: 'o mapa por período; passar o mouse acende o que libera, tocar fixa o fluxo e abre o painel',
  prerequisitos: 'o que ela exige antes ou libera depois, conforme o seletor; tocar numa mostra a cadeia dela', libera: 'as disciplinas que ela libera depois; tocar numa mostra a cadeia dela',
  complementares: 'as atividades complementares e suas horas', sugestoes: 'o formulário para mandar sugestão ou erro',
};
// [parte, x, y, largura, altura] numa página de 300 de largura
const LAYOUT_CURSAR = [
  ['topo', 0, 0, 300, 30], ['abas', 0, 36, 300, 22], ['pergunta', 0, 64, 300, 26],
  ['historico', 0, 96, 300, 30], ['trilha', 0, 132, 214, 104], ['detalhe', 220, 132, 80, 172],
  ['extra', 0, 242, 214, 26], ['mural', 0, 310, 147, 70], ['desempenho', 153, 310, 147, 70],
  ['rodape', 0, 386, 300, 22],
];
// grade e horas: mapa por período e, embaixo, as optativas e as horas complementares
const LAYOUT_GRADE = [
  ['topo', 0, 0, 300, 30], ['abas', 0, 36, 300, 22], ['pergunta', 0, 64, 300, 26],
  ['resposta', 0, 96, 214, 140], ['detalhe', 220, 96, 80, 232], ['optativas', 0, 242, 214, 40],
  ['complementares', 0, 288, 214, 40], ['rodape', 0, 334, 300, 22],
];
// pré-requisitos: o seletor antes/depois, a cadeia e a disciplina escolhida
const LAYOUT_CADEIA = [
  ['topo', 0, 0, 300, 30], ['abas', 0, 36, 300, 22], ['modo', 0, 64, 300, 18], ['pergunta', 0, 88, 300, 26],
  ['resposta', 0, 120, 150, 170], ['escolhida', 156, 120, 58, 170], ['detalhe', 220, 120, 80, 170],
  ['rodape', 0, 296, 300, 22],
];
const LAYOUT_OUTRAS = [
  ['topo', 0, 0, 300, 30], ['abas', 0, 36, 300, 22], ['pergunta', 0, 64, 300, 26],
  ['resposta', 0, 96, 214, 170], ['detalhe', 220, 96, 80, 170], ['rodape', 0, 272, 300, 22],
];
function mapaPagina(cliques, aba) {
  const porZona = new Map();
  cliques.forEach((c) => {
    const z = c.zona === 'lacuna' ? 'pergunta' : c.zona;   // o seletor faz parte da frase
    porZona.set(z, (porZona.get(z) || 0) + c.total);
  });
  const layout = { disponiveis: LAYOUT_CURSAR, grade: LAYOUT_GRADE, prerequisitos: LAYOUT_CADEIA, libera: LAYOUT_CADEIA }[aba] || LAYOUT_OUTRAS;
  // a porcentagem conta só as partes que existem nesta aba (mais boas-vindas e balão)
  const total = [...layout.map(([z]) => z), 'inicio', 'balao', 'missoes'].reduce((s, z) => s + (porZona.get(z) || 0), 0) || 1;
  const altura = Math.max(...layout.map((b) => b[2] + b[4]));
  const max = Math.max(1, ...layout.map(([z]) => porZona.get(z) || 0));
  const nome = (z) => (z === 'resposta' ? NOME_RESULTADO[aba] || PARTES.resposta[0] : PARTES[z][0]);
  const blocos = layout.map(([z, x, y, w, h]) => {
    const v = porZona.get(z) || 0, a = v ? 0.1 + 0.9 * (v / max) : 0, escuro = a > 0.55;
    const p = pct(v, total), rot = nome(z);
    const cabe = w > 100 && h > 34;
    return `<g data-dica="${esc(rot)}: ${esc(z === 'resposta' && DESC_RESULTADO[aba] || PARTES[z][1])}. ${plural(v, 'clique', 'cliques')} (${p}%)">
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" class="adm-bloco"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#457e51" fill-opacity="${a.toFixed(2)}"/>
      ${cabe
        ? `<text x="${x + w / 2}" y="${y + h / 2 - 9}" text-anchor="middle" dominant-baseline="middle" class="${escuro ? 'claro' : ''}">${esc(rot)}</text>
           <text x="${x + w / 2}" y="${y + h / 2 + 9}" text-anchor="middle" dominant-baseline="middle" class="num ${escuro ? 'claro' : ''}">${p}%</text>`
        : w < 100
          ? `<text x="${x + w / 2}" y="${y + h / 2 - 8}" text-anchor="middle" dominant-baseline="middle" class="${escuro ? 'claro' : ''}">${esc(rot.split(' ')[0])}</text>
             <text x="${x + w / 2}" y="${y + h / 2 + 6}" text-anchor="middle" dominant-baseline="middle" class="${escuro ? 'claro' : ''}">${esc(rot.split(' ').slice(1).join(' '))}</text>
             <text x="${x + w / 2}" y="${y + h / 2 + 24}" text-anchor="middle" dominant-baseline="middle" class="num ${escuro ? 'claro' : ''}">${p}%</text>`
          : `<text x="${x + w / 2}" y="${y + h / 2}" text-anchor="middle" dominant-baseline="middle" class="${escuro ? 'claro' : ''}">${esc(rot)} · ${p}%</text>`}
    </g>`;
  }).join('');
  // o que não é parte fixa da página vai numa linha à parte
  const fora = ['inicio', 'balao', 'missoes'].filter((z) => porZona.get(z));
  return `<svg class="adm-pagina" viewBox="-2 -2 304 ${altura + 4}" role="img" aria-label="Cliques em cada parte da aba ${esc(nomeAba(aba))}">${blocos}</svg>
    <p class="adm-pagina-nota">Mais escuro = mais cliques. Passe o mouse ou toque num bloco para ver o que ele é.
    ${fora.length ? `<br>Fora da página: ${fora.map((z) => `${esc(PARTES[z][0])} ${pct(porZona.get(z), total)}%`).join(' · ')}` : ''}</p>`;
}

// ranking curto, com a barra por trás do texto
const ICONE_ACAO = {
  'acao:importar_historico': '<path d="M12 15V4M7.5 8.5 12 4l4.5 4.5"/><path d="M5 14v5h14v-5"/>',
  'acao:planejar': '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  'acao:baixar_mural': '<path d="M12 4v11M7 10.5l5 5 5-5"/><path d="M5 20h14"/>',
  'acao:linkedin': '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 11v5M8 8v.01M12 16v-5M12 13a2 2 0 0 1 4 0v3"/>',
  'acao:baixar_desempenho': '<path d="M4 19h16"/><path d="M7 16v-5M12 16V7M17 16v-8"/>',
  'acao:curso_tads': '<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
  'acao:curso_bti_noturno': '<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
};
// uma linha por item: (ícone), nome por extenso, número à direita e, embaixo,
// uma barra fina do tamanho dele em relação ao maior. Texto nunca fica por cima de cor.
function barras(lista, cor = 'var(--menta)', unidade = '') {
  if (!lista.length) return '<p class="adm-uso-vazio">Nada ainda.</p>';
  const max = Math.max(1, ...lista.map((e) => e.total));
  const comIcone = lista.some((e) => e.icone);
  return `<ul class="adm-rank${comIcone ? ' com-icone' : ''}">${lista.map((e) => `
    <li class="${e.destaque ? 'destaque' : ''}" data-dica="${esc(e.dica || e.rotulo)}: ${num(e.total)}${unidade}">
      ${comIcone ? `<span class="adm-rank-icone"><svg viewBox="0 0 24 24" aria-hidden="true">${e.icone || ''}</svg></span>` : ''}
      <span class="adm-rank-nome">${e.codigo ? `<code>${esc(e.codigo)}</code>` : ''}${esc(e.rotulo)}</span>
      <b>${num(e.total)}</b>
      <i class="adm-rank-barra"><i style="width:${Math.max(2, (e.total / max) * 100)}%;background:${e.cor || cor}"></i></i>
    </li>`).join('')}</ul>`;
}

function navegacaoHtml(itens, largura) {
  const de = (prefixo) => itens.filter((e) => e.evento.startsWith(prefixo));
  // caminhos antigos (libera, complementares) somam na aba onde aquilo mora hoje
  const somaCaminho = new Map();
  de('caminho:').forEach((e) => {
    const [a, b] = e.evento.slice(8).split('>').map(abaDoMenu);
    if (a !== b) somaCaminho.set(`${a}>${b}`, (somaCaminho.get(`${a}>${b}`) || 0) + e.total);
  });
  const caminhos = [...somaCaminho].sort((x, y) => y[1] - x[1]).slice(0, 14).map(([k, total]) => {
    const [a, b] = k.split('>');
    return { de: a, para: b, total };
  });
  const saidas = juntarAbas(de('saida:').map((e) => ({ chave: e.evento.slice(6), total: e.total })));
  const cliques = de('clique:').map((e) => {
    const [aba, zona, alvo] = e.evento.slice(7).split('|');
    return { aba: abaDoMenu(aba), zona, alvo, total: e.total };
  });
  // abas pela quantidade de cliques; começa pela mais clicada
  const somaAba = new Map();
  cliques.forEach((c) => somaAba.set(c.aba, (somaAba.get(c.aba) || 0) + c.total));
  const abasComClique = [...somaAba].sort((a, b) => b[1] - a[1]).map(([a]) => a).filter((a) => a !== 'inicio');
  const porDisciplina = new Map();
  cliques.filter((c) => c.alvo.startsWith('disciplina:')).forEach((c) => porDisciplina.set(c.alvo, (porDisciplina.get(c.alvo) || 0) + c.total));
  const disciplinas = [...porDisciplina].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([alvo, total]) => {
    const [codigo, ...nome] = nomeDoAlvo(alvo).split(' ');
    return { codigo, rotulo: nome.join(' ') || codigo, dica: nomeDoAlvo(alvo), total };
  });
  // painéis de disciplina abertos (ementa), venham de onde vierem
  const porEmenta = new Map();
  cliques.filter((c) => c.alvo.startsWith('ementa:')).forEach((c) => porEmenta.set(c.alvo, (porEmenta.get(c.alvo) || 0) + c.total));
  const ementas = [...porEmenta].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([alvo, total]) => {
    const [codigo, ...nome] = nomeDoAlvo(alvo).split(' ');
    return { codigo, rotulo: nome.join(' ') || codigo, dica: `Painel aberto: ${nomeDoAlvo(alvo)}`, total };
  });
  const botoes = new Map();
  cliques.filter((c) => !c.alvo.startsWith('disciplina:') && !c.alvo.startsWith('ementa:')).forEach((c) => {
    const k = nomeDoAlvo(c.alvo); botoes.set(k, (botoes.get(k) || 0) + c.total);
  });
  const topoBotoes = [...botoes].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([rotulo, total]) => ({ rotulo, total }));
  // guarda os cliques e os caminhos para os filtros (aba do mapa da página, 5 principais)
  navegacaoHtml.cliques = cliques;
  navegacaoHtml.caminhos = caminhos;
  navegacaoHtml.largura = largura;
  return `
    <h2 class="adm-subtitulo">Navegação <small>${esc(ROTULO_PERIODO[periodoUso])}</small></h2>
    <div class="adm-cartoes2">
      <div class="adm-cartao-graf adm-largo"><h3>Caminhos entre as abas</h3>
        ${caminhos.length > 5 ? `<div class="adm-filtro" id="filtroFluxo" role="group" aria-label="Quantos caminhos mostrar">
          <button type="button" aria-pressed="true" data-fluxo="5">5 principais</button>
          <button type="button" aria-pressed="false" data-fluxo="todos">Todos (${caminhos.length})</button>
        </div>` : ''}
        <div id="fluxoCaminhos">${fluxoCaminhos(caminhos.slice(0, 5), largura)}</div></div>
      <div class="adm-cartao-graf">
        <h3>Onde mais clicam <small>em cada aba</small></h3>
        ${abasComClique.length ? `<div class="adm-filtro" role="group" aria-label="Escolher a aba">
          ${abasComClique.map((a, i) => `<button type="button" aria-pressed="${i === 0}" data-aba="${esc(a)}"><i style="background:${corAba(a)}"></i>${esc(nomeAba(a))}</button>`).join('')}
        </div>
        <div id="mapaPagina">${mapaPagina(cliques.filter((c) => c.aba === abasComClique[0]), abasComClique[0])}</div>` : '<p class="adm-uso-vazio">Nada ainda.</p>'}
      </div>
      <div class="adm-cartao-graf">
        <h3>Onde saem do site</h3>${barraParticipacao(saidas)}
        <h3>Disciplinas mais tocadas <small>marcar, fluxo e pré-requisitos</small></h3>${barras(disciplinas)}
        <h3>Ementas mais abertas <small>painel da disciplina</small></h3>${barras(ementas, '#7c3aed')}
        <h3>Botões mais usados</h3>${barras(topoBotoes, '#2563eb')}
      </div>
    </div>`;
}

function ligarFiltroFluxo(caixa) {
  caixa.querySelectorAll('[data-fluxo]').forEach((b) => b.addEventListener('click', () => {
    caixa.querySelectorAll('[data-fluxo]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    const lista = navegacaoHtml.caminhos || [];
    $('#fluxoCaminhos').innerHTML = fluxoCaminhos(b.dataset.fluxo === '5' ? lista.slice(0, 5) : lista, navegacaoHtml.largura);
  }));
}

function ligarFiltroPagina(caixa) {
  caixa.querySelectorAll('.adm-filtro button[data-aba]').forEach((b) => b.addEventListener('click', () => {
    caixa.querySelectorAll('.adm-filtro button[data-aba]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    const aba = b.dataset.aba;
    $('#mapaPagina').innerHTML = mapaPagina((navegacaoHtml.cliques || []).filter((c) => c.aba === aba), aba);
  }));
}

// filtros do topo dos acessos, que valem para todos os cartões (menos Hoje, 7 e 30 dias):
// curso ('' = todos, 'tads', 'bti') e período ('7', '30', 'sempre')
let cursoUso = '';
let periodoUso = '30';
const FILTRO_CURSOS = [['', 'Todos os cursos'], ['tads', 'TADS'], ['bti', 'BTI noturno']];
const FILTRO_PERIODOS = [['7', '7 dias'], ['30', '30 dias'], ['sempre', 'Sempre']];
const ROTULO_PERIODO = { 7: 'últimos 7 dias', 30: 'últimos 30 dias', sempre: 'desde o começo da contagem' };
function htmlFiltros() {
  return `<div class="adm-filtros-uso">
      <div class="adm-filtro" role="group" aria-label="Curso">
        ${FILTRO_CURSOS.map(([v, r]) => `<button type="button" aria-pressed="${v === cursoUso}" data-curso-uso="${v}">${v ? `<i style="background:${CURSOS_ADMIN[v].cor}"></i>` : ''}${r}</button>`).join('')}
      </div>
      <div class="adm-filtro" role="group" aria-label="Período">
        ${FILTRO_PERIODOS.map(([v, r]) => `<button type="button" aria-pressed="${v === periodoUso}" data-periodo-uso="${v}">${r}</button>`).join('')}
      </div>
    </div>
    ${cursoUso ? `<p class="adm-uso-nota adm-nota-curso"><span data-dica="Até o BTI entrar no site (29/12/2026, 20h), tudo conta como TADS. Entre isso e 30/12/2026, quando o curso passou a ser guardado, só os cliques em disciplinas têm curso (pelo código); as visitas e as abas desse intervalo ficam só em Todos os cursos.">De 29/12 (20h) a 30/12, parte dos dados não tem curso ⓘ</span></p>` : ''}`;
}
function ligarFiltros(caixa) {
  const recarregar = () => {
    caixa.classList.add('carregando');
    carregarUso().finally(() => caixa.classList.remove('carregando'));
  };
  caixa.querySelectorAll('[data-curso-uso]').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.cursoUso !== cursoUso) { cursoUso = b.dataset.cursoUso; recarregar(); }
  }));
  caixa.querySelectorAll('[data-periodo-uso]').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.periodoUso !== periodoUso) { periodoUso = b.dataset.periodoUso; recarregar(); }
  }));
}

async function carregarUso() {
  const caixa = $('#usoAdmin');
  try {
    const [d] = await Promise.all([api(`/uso?periodo=${periodoUso}${cursoUso ? `&curso=${cursoUso}` : ''}`), carregarNomes()]);
    // sem a tabela ainda: só o aviso. Sem visitas no filtro: o painel aparece igual, com zeros
    if (d.vazio || !d.totais) {
      caixa.innerHTML = '<h2 id="tituloUso">Acessos</h2><p class="adm-uso-vazio">Ainda não há acessos contados. A contagem começa a partir desta versão do site.</p>';
      return;
    }
    const t = d.totais;
    const desde = t.desde ? new Date(`${String(t.desde).slice(0, 10)}T12:00:00`).toLocaleDateString('pt-BR') : '';
    const pctCel = pct(t.celular, t.periodo);
    const rotuloPeriodo = ROTULO_PERIODO[periodoUso];
    const ult7 = d.porDia.slice(-7).map((x) => x.total);
    const max7 = Math.max(1, ...ult7);
    const faisca = `<svg viewBox="0 0 70 24" class="adm-faisca" aria-hidden="true"><polyline fill="none" stroke="var(--baoba)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"
      points="${ult7.map((v, i) => `${(i / 6) * 68 + 1},${22 - (v / max7) * 20}`).join(' ')}"/></svg>`;

    const abasBrutas = d.eventos.filter((e) => e.evento.startsWith('aba:')).map((e) => ({ chave: e.evento.slice(4), total: e.total }));
    const abas = juntarAbas(abasBrutas);
    const vezes = (k) => abasBrutas.find((e) => e.chave === k)?.total || 0;
    const antes = vezes('prerequisitos'), depois = vezes('libera');
    // as missões (cada uma e "todas") já aparecem em Primeiros passos
    const nomeAcao = (ev) => NOMES_EVENTO[ev] || (ev.slice(5).replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase()));
    const acoes = d.eventos
      .filter((e) => e.evento.startsWith('acao:') && !/^acao:miss(ao|oes)_/.test(e.evento))
      .sort((a, b) => b.total - a.total)
      .map((e) => ({ rotulo: nomeAcao(e.evento), total: e.total, icone: ICONE_ACAO[e.evento] || '<circle cx="12" cy="12" r="3"/>' }));
    const totalMissao = (id) => d.eventos.find((e) => e.evento === (id === 'todas' ? 'acao:missoes_todas' : `acao:missao_${id}`))?.total || 0;
    const cursos = (d.cursos || []).filter((c) => c.total).map((c) => ({
      rotulo: c.curso ? cursoAdmin(c.curso)?.nome || c.curso : 'Sem curso', cor: c.curso ? cursoAdmin(c.curso)?.cor : '#94a3b8', total: c.total,
      dica: `${c.curso ? cursoAdmin(c.curso)?.detalhe || c.curso : 'Contadas antes de o curso ser guardado'} (${rotuloPeriodo})`,
      semCurso: !c.curso,
    })).sort((a, b) => (a.semCurso - b.semCurso) || b.total - a.total);   // "Sem curso" por último
    const missoes = MISSOES_ADMIN.map(([id, rotulo]) => ({ rotulo, total: totalMissao(id), icone: ICONE_MISSAO[id], destaque: id === 'todas' }));

    caixa.innerHTML = `
      <h2 id="tituloUso">Acessos <small>${desde ? `contando desde ${esc(desde)} · ` : ''}${plural(t.tudo, 'visita', 'visitas')} no total${cursoUso ? ` · ${esc(CURSOS_ADMIN[cursoUso].nome)}` : ''}</small></h2>
      ${htmlFiltros()}
      <div class="adm-kpis">
        <div class="adm-kpi"><span>Hoje</span><b>${num(t.hoje)}</b>${variacao(t.hoje, t.mesmo_dia_semana_passada)}<small>vs. mesmo dia, semana passada</small></div>
        <div class="adm-kpi"><span>Últimos 7 dias</span><b>${num(t.semana)}</b>${variacao(t.semana, t.semana_anterior)}${faisca}</div>
        <div class="adm-kpi"><span>Últimos 30 dias</span><b>${num(t.mes)}</b><small>média de ${num(Math.round(t.mes / 30))} por dia</small></div>
        <div class="adm-kpi adm-kpi-rosca" data-dica="Aparelho, ${esc(rotuloPeriodo)}">${rosca(t.celular, t.periodo)}
          <ul><li><i style="background:var(--menta)"></i>Celular <b>${t.periodo ? `${pctCel}%` : '–'}</b></li><li><i style="background:#2563eb"></i>Computador <b>${t.periodo ? `${100 - pctCel}%` : '–'}</b></li></ul></div>
      </div>
      <div class="adm-cartoes2">
        <div class="adm-cartao-graf adm-largo">
          <h3>Visitas por dia <small>${esc(rotuloPeriodo)}</small> <span class="adm-chaves"><span><i style="background:var(--menta)"></i>celular</span><span><i style="background:#2563eb"></i>computador</span></span></h3>
          ${graficoDias(d.porDia)}
        </div>
        <div class="adm-cartao-graf adm-largo"><h3>Quando usam <small>dia da semana × hora · ${esc(rotuloPeriodo)}</small></h3>
          <div id="mapaSemana">${mapaSemana(d.mapa, rotuloPeriodo)}</div></div>
        <div class="adm-cartao-graf"><h3>Visitas por curso <small>${esc(rotuloPeriodo)}</small></h3>
          ${cursos.length ? barras(cursos, 'var(--menta)', ' visitas') : '<p class="adm-uso-vazio">Nenhuma visita neste período.</p>'}</div>
        <div class="adm-cartao-graf"><h3>Abas mais abertas <small>as 4 do menu</small></h3>${barraParticipacao(abas)}
          ${antes + depois ? `<h3 class="adm-sub">Pré-requisitos <small>qual lado veem</small></h3>
          <div class="adm-pilha"><i style="flex:${antes};background:var(--menta)" data-dica="Precisa antes: ${num(antes)} (${pct(antes, antes + depois)}%)"></i><i style="flex:${depois};background:#2563eb" data-dica="Libera depois: ${num(depois)} (${pct(depois, antes + depois)}%)"></i></div>
          <ul class="adm-legenda"><li><i style="background:var(--menta)"></i><span>Precisa antes</span><b>${pct(antes, antes + depois)}%</b></li><li><i style="background:#2563eb"></i><span>Libera depois</span><b>${pct(depois, antes + depois)}%</b></li></ul>` : ''}</div>
        <div class="adm-cartao-graf"><h3>Primeiros passos <small>quantas pessoas fizeram cada missão</small></h3>
          ${missoes.some((m) => m.total) ? barras(missoes, 'var(--menta)', ' pessoas') : '<p class="adm-uso-vazio">Ninguém fez uma missão ainda.</p>'}</div>
        <div class="adm-cartao-graf"><h3>O que fizeram <small>quantas vezes cada ação</small></h3>
          ${barras(acoes, 'var(--menta)', ' vezes')}
        </div>
      </div>
      ${navegacaoHtml(d.navegacao || [], Math.min(920, Math.max(300, caixa.clientWidth - 40)))}
      <p class="adm-uso-nota">Contagem anônima: só dia, hora, curso, aba, ação ou item clicado e tipo de aparelho. Uma visita por sessão do navegador. Sem IP, cookie, identificador, posição do mouse ou texto digitado.</p>`;
    ligarFiltroPagina(caixa);
    ligarFiltroFluxo(caixa);
    ligarFiltros(caixa);
    ligarMiraMapa(caixa);
  } catch (e) {
    caixa.innerHTML = `<h2 id="tituloUso">Acessos</h2><p class="sug-status erro">${esc(e.message)}</p>`;
  }
}

async function carregar() {
  $('#lista').classList.add('carregando');
  try {
    const { sugestoes, contagem } = await api(`/sugestoes${filtro ? `?status=${filtro}` : ''}`);
    const total = Object.values(contagem).reduce((s, n) => s + n, 0);
    $('#filtros').innerHTML = STATUS.map(([valor, rotulo]) => `
      <button type="button" class="tipo" role="tab" data-filtro="${valor}" aria-selected="${valor === filtro}">
        ${rotulo} <span class="adm-num">${valor ? contagem[valor] || 0 : total}</span></button>`).join('');
    $('#lista').innerHTML = sugestoes.length
      ? sugestoes.map(cartao).join('')
      : `<p class="vazio">Nenhuma sugestão ${filtro ? `com a situação "${ROTULO_STATUS[filtro].toLowerCase()}"` : 'recebida ainda'}.</p>`;
  } catch (e) {
    $('#statusAdmin').className = 'sug-status erro';
    $('#statusAdmin').textContent = e.message;
  } finally {
    $('#lista').classList.remove('carregando');
  }
}

// anexos do pedido de curso: a logo aparece em miniatura; PDF e página salva baixam
function anexosDe(s) {
  if (!s.arquivos?.length) return '';
  const kb = (n) => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1).replace('.', ',')} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
  return `<ul class="adm-anexos">${s.arquivos.map((a) => {
    const url = `/api/admin/sugestoes/${s.id}/arquivos/${a.id}`;
    const img = a.tipo === 'LOGO' && /^image\//.test(a.mime) ? `<img src="${url}" alt="">` : '';
    const abrir = /^image\//.test(a.mime) ? 'target="_blank" rel="noopener"' : `download="${esc(a.nome)}"`;
    return `<li><a href="${url}" ${abrir}>${img}<span>${esc(a.rotulo)}</span><small>${esc(a.nome.split('.').pop().toUpperCase())} · ${kb(a.tamanho)}</small></a></li>`;
  }).join('')}</ul>`;
}

function cartao(s) {
  const data = new Date(s.criado_em).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
  const autor = [s.nome && esc(s.nome), s.email && `<a href="mailto:${esc(s.email)}">${esc(s.email)}</a>`].filter(Boolean).join(' · ');
  return `
    <article class="adm-cartao" data-id="${s.id}" data-status="${s.status}">
      <header>
        <span class="adm-tipo adm-tipo-${s.tipo.toLowerCase()}">${TIPOS[s.tipo] || s.tipo}</span>
        ${cursoAdmin(s.curso) ? `<span class="adm-curso" style="--cor:${cursoAdmin(s.curso).cor}" title="${esc(cursoAdmin(s.curso).detalhe)}">${esc(cursoAdmin(s.curso).nome)}</span>` : ''}
        <span class="adm-data">#${s.id} · ${data}</span>
      </header>
      <p class="adm-mensagem">${esc(s.mensagem)}</p>
      ${anexosDe(s)}
      <p class="adm-autor">${autor || 'Anônimo'}</p>
      <footer>
        <div class="adm-status" role="group" aria-label="Situação da sugestão">
          ${Object.entries(ROTULO_STATUS).map(([valor, rotulo]) => `
            <button type="button" data-status="${valor}" aria-pressed="${valor === s.status}">${rotulo}</button>`).join('')}
        </div>
        <button type="button" class="adm-apagar" data-apagar>Apagar</button>
      </footer>
    </article>`;
}

// ---------- eventos ----------
$('#formEntrar').addEventListener('submit', async (e) => {
  e.preventDefault();
  $('#erroEntrar').textContent = '';
  const senha = e.currentTarget.elements.senha;
  try {
    await api('/login', { method: 'POST', body: JSON.stringify({ senha: senha.value }) });
    senha.value = '';
    await mostrarPainel();
  } catch (erro) {
    $('#erroEntrar').textContent = erro.message;
    senha.select();
  }
});

$('#sair').addEventListener('click', async () => {
  await api('/logout', { method: 'POST' }).catch(() => {});
  mostrarEntrar('Você saiu. Digite a senha para entrar de novo.');
});

$('#filtros').addEventListener('click', (e) => {
  const b = e.target.closest('[data-filtro]');
  if (!b) return;
  filtro = b.dataset.filtro;
  carregar();
});

$('#lista').addEventListener('click', async (e) => {
  const item = e.target.closest('.adm-cartao');
  if (!item) return;
  const id = item.dataset.id;
  const botaoStatus = e.target.closest('[data-status]');
  const apagar = e.target.closest('[data-apagar]');
  try {
    if (botaoStatus && botaoStatus.tagName === 'BUTTON') {
      await api(`/sugestoes/${id}`, { method: 'PATCH', body: JSON.stringify({ status: botaoStatus.dataset.status }) });
      await carregar();
    } else if (apagar) {
      // primeiro clique pede confirmação; o segundo apaga
      if (!apagar.classList.contains('confirmar')) {
        apagar.classList.add('confirmar');
        apagar.textContent = 'Confirmar exclusão';
        setTimeout(() => { apagar.classList.remove('confirmar'); apagar.textContent = 'Apagar'; }, 4000);
        return;
      }
      await api(`/sugestoes/${id}`, { method: 'DELETE' });
      await carregar();
    }
  } catch (erro) {
    $('#statusAdmin').className = 'sug-status erro';
    $('#statusAdmin').textContent = erro.message;
  }
});

$('#limpeza').addEventListener('click', async () => {
  try {
    const { apagadas } = await api('/limpeza', { method: 'POST' });
    $('#statusAdmin').className = 'sug-status';
    $('#statusAdmin').textContent = apagadas
      ? `${apagadas} ${apagadas === 1 ? 'sugestão antiga apagada' : 'sugestões antigas apagadas'}.`
      : 'Nenhuma sugestão com mais de 12 meses.';
    await carregar();
  } catch (erro) {
    $('#statusAdmin').className = 'sug-status erro';
    $('#statusAdmin').textContent = erro.message;
  }
});

// ---------- início ----------
(async () => {
  try {
    const { ativo, logado } = await (await fetch('/api/admin/sessao', { credentials: 'same-origin' })).json();
    if (!ativo) {
      mostrarEntrar('A área admin está desativada. Configure a variável ADMIN_SENHA no servidor.');
      $('#formEntrar').querySelectorAll('input, button').forEach((el) => (el.disabled = true));
      return;
    }
    if (logado) await mostrarPainel(); else mostrarEntrar();
  } catch {
    mostrarEntrar('O servidor não respondeu. Tente de novo em alguns segundos.');
  }
})();
