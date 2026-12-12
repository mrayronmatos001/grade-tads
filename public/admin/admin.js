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
function mostrarIgnorar() {
  const caixa = $('#ignorarMetricas');
  let ignorado = false;
  try { ignorado = localStorage.getItem(CHAVE_SEM_METRICAS) === '1'; } catch { /* sem armazenamento */ }
  caixa.innerHTML = ignorado
    ? 'Os seus acessos neste navegador não entram nas métricas. <button type="button" class="link" id="alternarMetricas">Voltar a contar</button>'
    : 'Os seus acessos neste navegador entram nas métricas. <button type="button" class="link" id="alternarMetricas">Ignorar este navegador</button>';
  $('#alternarMetricas').onclick = () => {
    try { if (ignorado) localStorage.removeItem(CHAVE_SEM_METRICAS); else localStorage.setItem(CHAVE_SEM_METRICAS, '1'); } catch { /* sem armazenamento */ }
    mostrarIgnorar();
  };
}

async function mostrarPainel() {
  try { if (!localStorage.getItem('grade_sem_metricas_escolhido')) { localStorage.setItem(CHAVE_SEM_METRICAS, '1'); localStorage.setItem('grade_sem_metricas_escolhido', '1'); } } catch { /* sem armazenamento */ }
  mostrarIgnorar();
  $('#entrar').hidden = true;
  $('#painelAdmin').hidden = false;
  $('#sair').hidden = false;
  await Promise.all([carregar(), carregarUso()]);
}

// ---------- acessos (contagem anônima) ----------
const NOMES_EVENTO = {
  'aba:buscar': 'Buscar', 'aba:prerequisitos': 'Pré-requisitos', 'aba:libera': 'O que libera',
  'aba:grade': 'Grade completa', 'aba:disponiveis': 'O que posso cursar',
  'aba:complementares': 'Complementares', 'aba:sugestoes': 'Sugestões',
  'acao:importar_historico': 'Importou o histórico', 'acao:planejar': 'Pôs disciplina no mural',
  'acao:baixar_mural': 'Baixou o mural', 'acao:linkedin': 'Publicar no LinkedIn',
  'acao:baixar_desempenho': 'Baixou a imagem do desempenho',
};
const DIAS_SEMANA = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
const NOMES_ABA = {
  inicio: 'Entrada', buscar: 'Buscar', prerequisitos: 'Pré-requisitos', libera: 'O que libera',
  grade: 'Grade completa', disponiveis: 'O que posso cursar', complementares: 'Complementares', sugestoes: 'Sugestões',
};
const NOMES_ZONA = {
  inicio: 'tela inicial', mural: 'mural', desempenho: 'desempenho', trilha: 'lista de disciplinas',
  historico: 'histórico', detalhe: 'painel de detalhes', pergunta: 'frase', extra: 'área de cima', resposta: 'resposta',
  abas: 'abas', topo: 'cabeçalho', rodape: 'rodapé', lacuna: 'seletor', pagina: 'página', balao: 'balão',
};
const NOMES_ID = {
  baixarmural: 'Baixar imagem do mural', limparmural: 'Limpar mural', compartilhardesempenho: 'Publicar no LinkedIn',
  baixardesempenho: 'Baixar a imagem do desempenho', limparconcluidas: 'Limpar marcações', limparhistorico: 'Limpar histórico',
  contarmatr: 'Contar matriculadas', arquivohistorico: 'Importar histórico', instalar: 'Instalar o app',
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
const bonito = (t) => String(t || '').toLowerCase().split(' ')
  .map((p, i) => (i && MINUSCULAS.has(p) ? p : p.charAt(0).toUpperCase() + p.slice(1))).join(' ');
const textoSlug = (t) => t.replace(/_/g, ' ');
function nomeDoAlvo(alvo) {
  const [tipo, ...resto] = alvo.split(':');
  const valor = resto.join(':');
  if (tipo === 'disciplina') return `${valor.toUpperCase()} ${nomesDisciplinas[valor] ? bonito(nomesDisciplinas[valor]) : ''}`.trim();
  if (tipo === 'lacuna') return `seletor "${textoSlug(valor)}"`;
  if (tipo === 'area') return `área ${textoSlug(valor)}`;
  if (tipo === 'chip') return `chip ${textoSlug(valor)}`;
  if (tipo === 'link') return `link /${textoSlug(valor)}`;
  if (tipo === 'link_externo') return `link externo (${valor.replace(/_/g, '.')})`;
  if (tipo === 'botao') return `botão "${textoSlug(valor)}"`;
  if (alvo === 'opcao_da_lacuna') return 'opção do seletor';
  if (alvo.startsWith('#')) return NOMES_ID[alvo.slice(1)] || alvo;
  return textoSlug(alvo);
}
const num = (n) => Number(n || 0).toLocaleString('pt-BR');

function navegacaoHtml(itens) {
  const de = (prefixo) => itens.filter((e) => e.evento.startsWith(prefixo));
  const caminhos = de('caminho:').slice(0, 12).map((e) => {
    const [a, b] = e.evento.slice(8).split('>');
    return { rotulo: `${NOMES_ABA[a] || a} → ${NOMES_ABA[b] || b}`, total: e.total };
  });
  const saidas = de('saida:').map((e) => ({ rotulo: NOMES_ABA[e.evento.slice(6)] || e.evento.slice(6), total: e.total }));
  const cliques = de('clique:').map((e) => {
    const [aba, zona, alvo] = e.evento.slice(7).split('|');
    return { aba, zona, alvo, total: e.total };
  });
  const porDisciplina = new Map();
  cliques.filter((c) => c.alvo.startsWith('disciplina:')).forEach((c) => porDisciplina.set(c.alvo, (porDisciplina.get(c.alvo) || 0) + c.total));
  const disciplinas = [...porDisciplina].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([alvo, total]) => ({ rotulo: nomeDoAlvo(alvo), total }));
  const porZona = new Map();
  cliques.forEach((c) => { const k = `${NOMES_ABA[c.aba] || c.aba} › ${NOMES_ZONA[c.zona] || c.zona}`; porZona.set(k, (porZona.get(k) || 0) + c.total); });
  const zonas = [...porZona].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([rotulo, total]) => ({ rotulo, total }));
  const topo = cliques.slice(0, 20).map((c) => ({
    rotulo: `${nomeDoAlvo(c.alvo)}<small>${esc(NOMES_ABA[c.aba] || c.aba)} › ${esc(NOMES_ZONA[c.zona] || c.zona)}</small>`, total: c.total, html: true,
  }));
  const ranking = (lista) => {
    const max = Math.max(1, ...lista.map((e) => e.total));
    return lista.length ? `<ul class="adm-ranking">${lista.map((e) => `
      <li><span>${e.html ? e.rotulo.replace(/^([^<]*)/, (m) => esc(m)) : esc(e.rotulo)}</span><span class="adm-ranking-barra"><i style="width:${(e.total / max) * 100}%"></i></span><b>${num(e.total)}</b></li>`).join('')}</ul>`
      : '<p class="adm-uso-vazio">Nada ainda.</p>';
  };
  return `
    <h2 class="adm-subtitulo">Navegação <small>últimos 30 dias</small></h2>
    <div class="adm-colunas">
      <div><h3>Caminhos mais comuns</h3>${ranking(caminhos)}</div>
      <div><h3>Onde saem do site</h3>${ranking(saidas)}</div>
    </div>
    <div class="adm-colunas">
      <div><h3>Onde mais clicam</h3>${ranking(zonas)}</div>
      <div><h3>Disciplinas mais clicadas</h3>${ranking(disciplinas)}</div>
    </div>
    <h3>Cliques mais feitos</h3>${ranking(topo)}`;
}

async function carregarUso() {
  const caixa = $('#usoAdmin');
  try {
    const [d] = await Promise.all([api('/uso'), carregarNomes()]);
    if (d.vazio || !d.totais || !d.totais.tudo) {
      caixa.innerHTML = '<h2 id="tituloUso">Acessos</h2><p class="adm-uso-vazio">Ainda não há acessos contados. A contagem começa a partir desta versão do site.</p>';
      return;
    }
    const t = d.totais;
    const desde = t.desde ? new Date(`${String(t.desde).slice(0, 10)}T12:00:00`).toLocaleDateString('pt-BR') : '';
    const pctCel = t.mes ? Math.round((t.celular / t.mes) * 100) : 0;

    // visitas por dia (30 dias)
    const maxDia = Math.max(1, ...d.porDia.map((x) => x.total));
    const barras = d.porDia.map((x) => {
      const data = new Date(`${x.dia}T12:00:00`);
      const rotulo = data.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
      return `<span class="adm-barra-dia" style="--h:${(x.total / maxDia) * 100}%" title="${rotulo}: ${num(x.total)} ${x.total === 1 ? 'visita' : 'visitas'}"><i></i></span>`;
    }).join('');
    const primeiro = new Date(`${d.porDia[0].dia}T12:00:00`).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });

    // mapa de uso: dia da semana × hora (30 dias)
    const grade = Array.from({ length: 7 }, () => Array(24).fill(0));
    d.mapa.forEach((c) => { grade[c.dia_semana - 1][c.hora] += c.total; });
    const maxMapa = Math.max(1, ...grade.flat());
    const mapa = `
      <div class="adm-mapa" role="table" aria-label="Visitas por dia da semana e hora, últimos 30 dias">
        <span></span>${Array.from({ length: 24 }, (_, h) => `<span class="adm-mapa-hora">${h % 3 === 0 ? `${h}h` : ''}</span>`).join('')}
        ${grade.map((linha, i) => `<span class="adm-mapa-dia">${DIAS_SEMANA[i]}</span>${linha.map((v, h) =>
          `<span class="adm-mapa-cel" style="--a:${v ? 0.15 + 0.85 * (v / maxMapa) : 0}" title="${DIAS_SEMANA[i]}, ${h}h: ${num(v)} ${v === 1 ? 'visita' : 'visitas'}"></span>`).join('')}`).join('')}
      </div>`;

    // abas e ações mais usadas
    const abas = d.eventos.filter((e) => e.evento.startsWith('aba:'));
    const acoes = d.eventos.filter((e) => e.evento.startsWith('acao:'));
    const lista = (itens) => {
      const max = Math.max(1, ...itens.map((e) => e.total));
      return itens.length ? `<ul class="adm-ranking">${itens.map((e) => `
        <li><span>${esc(NOMES_EVENTO[e.evento] || e.evento)}</span><span class="adm-ranking-barra"><i style="width:${(e.total / max) * 100}%"></i></span><b>${num(e.total)}</b></li>`).join('')}</ul>`
        : '<p class="adm-uso-vazio">Nada ainda.</p>';
    };

    caixa.innerHTML = `
      <h2 id="tituloUso">Acessos</h2>
      <div class="adm-numeros">
        <div><b>${num(t.hoje)}</b><span>hoje</span></div>
        <div><b>${num(t.semana)}</b><span>últimos 7 dias</span></div>
        <div><b>${num(t.mes)}</b><span>últimos 30 dias</span></div>
        <div><b>${num(t.tudo)}</b><span>desde ${esc(desde)}</span></div>
        <div><b>${pctCel}%</b><span>pelo celular (30 dias)</span></div>
      </div>
      <h3>Visitas por dia</h3>
      <div class="adm-dias" aria-label="Visitas por dia nos últimos 30 dias">${barras}</div>
      <div class="adm-dias-eixo"><span>${primeiro}</span><span>hoje</span></div>
      <h3>Mapa de uso <small>dia da semana × hora, últimos 30 dias</small></h3>
      ${mapa}
      <div class="adm-colunas">
        <div><h3>Abas mais abertas</h3>${lista(abas)}</div>
        <div><h3>O que fizeram</h3>${lista(acoes)}</div>
      </div>
      ${navegacaoHtml(d.navegacao || [])}
      <p class="adm-uso-nota">Contagem anônima: só dia, hora, aba, ação ou item clicado e tipo de aparelho. Uma visita por sessão do navegador. Sem IP, cookie, identificador, posição do mouse ou texto digitado.</p>`;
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

function cartao(s) {
  const data = new Date(s.criado_em).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
  const autor = [s.nome && esc(s.nome), s.email && `<a href="mailto:${esc(s.email)}">${esc(s.email)}</a>`].filter(Boolean).join(' · ');
  return `
    <article class="adm-cartao" data-id="${s.id}" data-status="${s.status}">
      <header>
        <span class="adm-tipo adm-tipo-${s.tipo.toLowerCase()}">${TIPOS[s.tipo] || s.tipo}</span>
        <span class="adm-data">#${s.id} · ${data}</span>
      </header>
      <p class="adm-mensagem">${esc(s.mensagem)}</p>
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
