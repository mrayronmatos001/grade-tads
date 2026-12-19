// =====================================================================
// Conferência semanal com o SIGAA (páginas públicas, sem login).
//
// 1. Turmas: a "Consulta Pública de Turmas" do SIGAA, filtrada pela Escola
//    Agrícola de Jundiaí (EAJ), dá o horário e as vagas de cada turma.
// 2. Calendário: o PDF público do Calendário Universitário da UFRN dá as
//    datas de matrícula, rematrícula, período letivo e matrícula extraordinária.
//
// O resultado é comparado com o que o site usa (public/planejamento.js mais
// as atualizações guardadas no banco). Quando a leitura é confiável e algo
// mudou, a atualização é gravada no banco (tabela sigaa_dados) e o site passa
// a usá-la. Toda consulta fica registrada (tabela sigaa_consulta) para o
// painel do administrador. Se a leitura falhar, nada muda no site.
// =====================================================================
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { executar } = require('./db');

const SIGAA = process.env.SIGAA_URL || 'https://sigaa.ufrn.br/sigaa';   // trocável só para testes
const URL_HOME = `${SIGAA}/public/home.jsf`;
const URL_TURMAS = `${SIGAA}/public/turmas/listar.jsf?aba=p-ensino`;
const URL_CALENDARIO = process.env.CALENDARIO_URL || 'https://sig.ufrn.br/download/sigaa/public/calendario_universitario.pdf';
const UNIDADE = 'ESCOLA AGRICOLA DE JUNDIAI';
const MINIMO_TURMAS = 5;              // menos que isso: leitura suspeita, não atualiza
const INTERVALO_AGENDADA_H = 6;       // a agendada não roda de novo antes disso
const CAMPOS_CALENDARIO = ['matricula', 'rematricula', 'letivo', 'extraordinaria'];

const CRIAR = `
  CREATE TABLE IF NOT EXISTS sigaa_consulta (
    id SERIAL PRIMARY KEY,
    executada_em TIMESTAMPTZ NOT NULL DEFAULT now(),
    origem VARCHAR(12) NOT NULL,
    situacao VARCHAR(12) NOT NULL,
    resumo TEXT NOT NULL,
    detalhes JSONB NOT NULL DEFAULT '{}'::jsonb);
  CREATE TABLE IF NOT EXISTS sigaa_dados (
    chave VARCHAR(40) PRIMARY KEY,
    dados JSONB NOT NULL,
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT now());
  ALTER TABLE sigaa_consulta ENABLE ROW LEVEL SECURITY;
  ALTER TABLE sigaa_dados ENABLE ROW LEVEL SECURITY;`;

let tabelasProntas = false;
async function garantirTabelas() {
  if (tabelasProntas) return;
  await executar({ texto: CRIAR });
  tabelasProntas = true;
}

// ---------------------------------------------------------------------
// Dados de base: os mesmos que o navegador carrega de public/planejamento.js
// ---------------------------------------------------------------------
function planejamentoBase() {
  let codigo;
  try {
    codigo = fs.readFileSync(path.join(__dirname, 'public', 'planejamento.js'), 'utf8');
  } catch {
    return { OFERTAS: {}, CALENDARIO: {}, semBase: true };   // sem o arquivo, compara só com o banco
  }
  const contexto = { window: {} };
  vm.runInNewContext(codigo, contexto, { timeout: 1000 });
  const P = contexto.window.PLANEJAMENTO || {};
  return { OFERTAS: P.OFERTAS || {}, CALENDARIO: P.CALENDARIO || {} };
}

// atualizações gravadas no banco: { ofertas: {per: {...}}, calendario: {per: {...}}, atualizado_em }
async function atualizacoes() {
  await garantirTabelas();
  const linhas = await executar({ texto: 'SELECT chave, dados, atualizado_em FROM sigaa_dados' });
  const r = { ofertas: {}, calendario: {}, atualizado_em: null };
  for (const l of linhas) {
    const [tipo, periodo] = l.chave.split(':');
    if (tipo === 'ofertas') r.ofertas[periodo] = l.dados;
    if (tipo === 'calendario') r.calendario[periodo] = l.dados;
    if (!r.atualizado_em || l.atualizado_em > r.atualizado_em) r.atualizado_em = l.atualizado_em;
  }
  return r;
}

// o que o site usa hoje: a base com as atualizações por cima
async function dadosEmUso() {
  const base = planejamentoBase();
  const banco = await atualizacoes();
  const ofertas = { ...base.OFERTAS, ...banco.ofertas };
  const calendario = { ...base.CALENDARIO };
  for (const [per, cal] of Object.entries(banco.calendario)) calendario[per] = { ...(calendario[per] || {}), ...cal };
  return { ofertas, calendario };
}

// ---------------------------------------------------------------------
// HTTP com cookies (o SIGAA guarda a sessão em cookie e redireciona)
// ---------------------------------------------------------------------
function navegador() {
  const cookies = new Map();
  const cabecalhoCookie = () => [...cookies].map(([k, v]) => `${k}=${v}`).join('; ');
  async function pedir(url, { metodo = 'GET', corpo = null, referer = null, binario = false } = {}) {
    let atual = url;
    let m = metodo;
    let b = corpo;
    for (let i = 0; i < 6; i++) {
      const cab = {
        'User-Agent': 'Mozilla/5.0 (compatible; SistemaTrajetoriaAcademica/1.0; conferencia semanal)',
        Accept: binario ? 'application/pdf,*/*' : 'text/html,application/xhtml+xml',
        'Accept-Language': 'pt-BR,pt;q=0.9',
      };
      if (cookies.size) cab.Cookie = cabecalhoCookie();
      if (referer) { cab.Referer = referer; cab.Origin = new URL(referer).origin; }
      if (b) cab['Content-Type'] = 'application/x-www-form-urlencoded';
      let resp;
      try {
        resp = await fetch(atual, { method: m, headers: cab, body: b, redirect: 'manual', signal: AbortSignal.timeout(25000) });
      } catch (e) {
        throw new Error(`${new URL(atual).hostname} não respondeu (${e.name === 'TimeoutError' ? 'demorou mais de 25 s' : e.cause?.code || e.message})`);
      }
      const novos = typeof resp.headers.getSetCookie === 'function' ? resp.headers.getSetCookie() : [];
      novos.forEach((c) => { const [par] = c.split(';'); const k = par.split('=')[0].trim(); cookies.set(k, par.slice(k.length + 1).trim()); });
      if (resp.status >= 300 && resp.status < 400 && resp.headers.get('location')) {
        atual = new URL(resp.headers.get('location'), atual).toString();
        m = 'GET'; b = null;
        continue;
      }
      if (!resp.ok) throw new Error(`${new URL(atual).hostname} respondeu ${resp.status}`);
      const bytes = Buffer.from(await resp.arrayBuffer());
      if (binario) return { url: atual, bytes };
      const charset = (/charset=([\w-]+)/i.exec(resp.headers.get('content-type') || '') || [])[1] || 'utf-8';
      let texto;
      try { texto = new TextDecoder(charset).decode(bytes); } catch { texto = new TextDecoder('latin1').decode(bytes); }
      return { url: atual, texto };
    }
    throw new Error('Redirecionamentos demais no SIGAA');
  }
  return { pedir };
}

// ---------------------------------------------------------------------
// Leitura de HTML (sem dependências: o SIGAA é previsível o bastante)
// ---------------------------------------------------------------------
const ENTIDADES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const decodificar = (s) => String(s || '')
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&([a-z]+);/gi, (m, n) => (n.toLowerCase() in ENTIDADES ? ENTIDADES[n.toLowerCase()] : m));
const textoDe = (html) => decodificar(String(html || '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const semAcento = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
const atributo = (tag, nome) => {
  const m = new RegExp(`\\b${nome}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i').exec(tag);
  return m ? decodificar(m[2] ?? m[3] ?? m[4] ?? '') : null;
};

// campos do formulário de busca de turmas
function lerFormulario(html) {
  const inicio = html.search(/<form[^>]+id\s*=\s*["']?formTurma\b/i);
  if (inicio < 0) throw new Error('O SIGAA mudou: não achei o formulário de busca de turmas (formTurma).');
  const fim = html.indexOf('</form>', inicio);
  const form = html.slice(inicio, fim > 0 ? fim : undefined);
  const action = atributo(form.slice(0, form.indexOf('>') + 1), 'action');
  const campos = [];
  const selects = [];
  let botao = null;
  for (const m of form.matchAll(/<input\b[^>]*>/gi)) {
    const tag = m[0];
    const nome = atributo(tag, 'name');
    if (!nome) continue;
    const tipo = (atributo(tag, 'type') || 'text').toLowerCase();
    const valor = atributo(tag, 'value') ?? '';
    if (tipo === 'submit') { if (!botao && /buscar/i.test(valor)) botao = { nome, valor }; continue; }
    if (tipo === 'checkbox' || tipo === 'radio') { if (/\bchecked\b/i.test(tag)) campos.push([nome, valor || 'on']); continue; }
    if (tipo === 'button' || tipo === 'image' || tipo === 'reset') continue;
    campos.push([nome, valor]);
  }
  for (const m of form.matchAll(/<select\b([^>]*)>([\s\S]*?)<\/select>/gi)) {
    const nome = atributo(m[1], 'name');
    if (!nome) continue;
    const opcoes = [...m[2].matchAll(/<option\b([^>]*)>([\s\S]*?)(?=<option\b|$)/gi)]
      .map((o) => ({ valor: atributo(o[1], 'value') ?? textoDe(o[2]), texto: textoDe(o[2]), marcada: /\bselected\b/i.test(o[1]) }));
    selects.push({ nome, opcoes });
  }
  if (!botao) throw new Error('O SIGAA mudou: não achei o botão "Buscar" da consulta de turmas.');
  return { action, campos, selects, botao };
}

// a tabela de resultado: linha "agrupador" = disciplina; linhas seguintes = turmas
function lerTurmas(html) {
  const ini = html.search(/<table[^>]*class\s*=\s*["'][^"']*\blistagem\b/i);
  if (ini < 0) return [];
  const fim = html.indexOf('</table>', ini);
  const tabela = html.slice(ini, fim > 0 ? fim : undefined);
  const cabecalhos = [...tabela.matchAll(/<th\b[^>]*>([\s\S]*?)<\/th>/gi)].map((m) => semAcento(textoDe(m[1])));
  const idxHorario = cabecalhos.findIndex((c) => /HORARIO/.test(c));
  const idxVagas = cabecalhos.findIndex((c) => /VAGAS OFERTADAS|CAPACIDADE|^VAGAS$|CAP\.?$/.test(c));
  const idxSituacao = cabecalhos.findIndex((c) => /SITUACAO|STATUS/.test(c));
  const turmas = [];
  let disciplina = null;
  for (const m of tabela.matchAll(/<tr\b([^>]*)>([\s\S]*?)<\/tr>/gi)) {
    const classe = atributo(m[1], 'class') || '';
    const celulas = [...m[2].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map((c) => textoDe(c[1]));
    if (/agrupador/i.test(classe) || (celulas.length === 1 && /\b[A-Z]{3}\d{4}\b/.test(celulas[0]))) {
      const cod = /\b([A-Z]{3}\d{4})\b/.exec(textoDe(m[2]));
      disciplina = cod ? cod[1] : null;
      continue;
    }
    if (!disciplina || celulas.length < 2) continue;
    const linha = celulas.join(' | ');
    if (/CANCELAD/i.test(idxSituacao >= 0 ? celulas[idxSituacao] || '' : linha)) continue;
    const fonteHorario = idxHorario >= 0 && celulas[idxHorario] ? celulas[idxHorario] : linha;
    const h = horarioLimpo(fonteHorario);
    if (!h) continue;
    turmas.push({ codigo: disciplina, h, vagas: vagasDe(idxVagas >= 0 ? celulas[idxVagas] : '', linha) });
  }
  return turmas;
}

// "35M23 (22/02/2027 - 10/07/2027)" -> "35M23"; "4M45 6M23" fica igual
function horarioLimpo(texto) {
  const sem = String(texto || '').replace(/\([^)]*\)/g, ' ');
  const pedacos = sem.match(/\b[2-7]+[MTN][1-7]+\b/g);
  return pedacos ? [...new Set(pedacos)].join(' ') : '';
}
function vagasDe(celula, linha) {
  const n = /^\s*(\d{1,3})\s*$/.exec(celula || '');
  if (n) return Number(n[1]);
  const frac = /(\d{1,3})\s*\/\s*(\d{1,3})/.exec(celula || linha);   // "3/30 alunos": capacidade é o 2º
  if (frac) return Number(frac[2]);
  return null;
}

async function buscarTurmas(ano, periodo, codigosValidos) {
  const nav = navegador();
  await nav.pedir(URL_HOME);
  const pagina = await nav.pedir(URL_TURMAS, { referer: URL_HOME });
  const form = lerFormulario(pagina.texto);
  const valores = new Map(form.campos);
  const nivel = form.selects.find((s) => /inputNivel/i.test(s.nome));
  const depto = form.selects.find((s) => /inputDepto|inputUnidade/i.test(s.nome));
  if (!depto) throw new Error('O SIGAA mudou: não achei a lista de unidades na consulta de turmas.');
  const eaj = depto.opcoes.find((o) => semAcento(o.texto).includes(UNIDADE));
  if (!eaj) throw new Error('Não achei a Escola Agrícola de Jundiaí na lista de unidades do SIGAA.');
  form.selects.forEach((s) => {
    const marcada = s.opcoes.find((o) => o.marcada) || s.opcoes[0];
    if (marcada) valores.set(s.nome, marcada.valor);
  });
  if (nivel) {
    const grad = nivel.opcoes.find((o) => /GRADUA/.test(semAcento(o.texto)) && !/POS/.test(semAcento(o.texto)));
    if (grad) valores.set(nivel.nome, grad.valor);
  }
  valores.set(depto.nome, eaj.valor);
  const nomeAno = [...valores.keys()].find((k) => /inputAno/i.test(k)) || form.selects.find((s) => /inputAno/i.test(s.nome))?.nome;
  const nomePeriodo = [...valores.keys()].find((k) => /inputPeriodo/i.test(k)) || form.selects.find((s) => /inputPeriodo/i.test(s.nome))?.nome;
  if (!nomeAno || !nomePeriodo) throw new Error('O SIGAA mudou: não achei os campos de ano e período.');
  valores.set(nomeAno, String(ano));
  valores.set(nomePeriodo, String(periodo));
  valores.set(form.botao.nome, form.botao.valor);
  const corpo = new URLSearchParams([...valores]).toString();
  const destino = new URL(form.action || URL_TURMAS, pagina.url).toString();
  const resultado = await nav.pedir(destino, { metodo: 'POST', corpo, referer: pagina.url });
  const todas = lerTurmas(resultado.texto);
  const doCurso = todas.filter((t) => codigosValidos.has(t.codigo));
  const ofertas = {};
  doCurso.forEach((t) => { (ofertas[t.codigo] ||= []).push({ h: t.h, vagas: t.vagas }); });
  Object.values(ofertas).forEach((lista) => lista.sort((a, b) => a.h.localeCompare(b.h)));
  return { ofertas, totalUnidade: todas.length, totalCurso: doCurso.length };
}

// ---------------------------------------------------------------------
// Calendário Universitário (PDF): datas de cada período letivo
// ---------------------------------------------------------------------
const MESES = ['JANEIRO', 'FEVEREIRO', 'MARCO', 'ABRIL', 'MAIO', 'JUNHO', 'JULHO', 'AGOSTO', 'SETEMBRO', 'OUTUBRO', 'NOVEMBRO', 'DEZEMBRO'];

async function linhasDoPdf(bytes) {
  // o "worker" do pdf.js roda na mesma thread (importado aqui para a Vercel incluí-lo)
  globalThis.pdfjsWorker ||= await import('pdfjs-dist/legacy/build/pdf.worker.mjs');
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes), isEvalSupported: false, useSystemFonts: false, verbosity: 0 }).promise;
  const linhas = [];
  for (let p = 1; p <= doc.numPages; p++) {
    const itens = (await (await doc.getPage(p)).getTextContent()).items
      .filter((i) => i.str && i.str.trim()).map((i) => ({ s: i.str, x: i.transform[4], y: i.transform[5] }))
      .sort((a, b) => b.y - a.y || a.x - b.x);
    const grupos = [];
    for (const it of itens) {
      const g = grupos.find((l) => Math.abs(l.y - it.y) < 3.5);
      if (g) g.itens.push(it); else grupos.push({ y: it.y, itens: [it] });
    }
    grupos.forEach((g) => linhas.push(g.itens.sort((a, b) => a.x - b.x).map((i) => i.s.trim()).join(' ').replace(/\s+/g, ' ')));
  }
  return linhas;
}

// "11 a 18", "23 e 24", "01/03 a 19/03", "26" no começo de uma linha
const RE_DIAS = /^(\d{1,2})(?:\/(\d{1,2}))?(?:\s*(?:a|e|à)\s*(\d{1,2})(?:\/(\d{1,2}))?)?(?:\s+(\S.*))?$/i;

function analisarCalendario(linhas) {
  const texto = linhas.join('\n');
  const anoTitulo = Number((/CALEND[AÁ]RIO UNIVERSIT[AÁ]RIO\s+(\d{4})/i.exec(texto) || [])[1]) || null;
  const eventos = [];
  let mes = null;
  let ano = anoTitulo;
  for (const bruta of linhas) {
    const linha = bruta.trim();
    const sem = semAcento(linha);
    const cab = /^(JANEIRO|FEVEREIRO|MARCO|ABRIL|MAIO|JUNHO|JULHO|AGOSTO|SETEMBRO|OUTUBRO|NOVEMBRO|DEZEMBRO)\b\s*(?:(?:[/-]|DE)\s*(\d{4}))?\s*$/.exec(sem);
    if (cab) { mes = MESES.indexOf(cab[1]) + 1; if (cab[2]) ano = Number(cab[2]); continue; }
    const d = RE_DIAS.exec(linha);
    if (d && mes && ano) {
      const mesIni = d[2] ? Number(d[2]) : mes;
      const mesFim = d[4] ? Number(d[4]) : (d[2] && !d[3] ? Number(d[2]) : mes);
      const diaFim = d[3] ? Number(d[3]) : Number(d[1]);
      eventos.push({ ini: dataISO(ano, mesIni, Number(d[1])), fim: dataISO(ano, mesFim, diaFim), texto: d[5] || '' });
      continue;
    }
    // continuação do texto do evento anterior (as linhas do PDF quebram)
    if (eventos.length && !/^(DATAS|CALEND|ANEXO|RESOLU|MINIST|UNIVERSIDADE)/.test(sem)) eventos[eventos.length - 1].texto += ` ${linha}`;
  }
  const r = {};
  const marcar = (per, campo, ini, fim) => {
    r[per] ||= {};
    if (campo === 'letivo') r[per].letivo = [ini || r[per].letivo?.[0], fim || r[per].letivo?.[1]];
    else if (!r[per][campo]) r[per][campo] = [ini, fim];
  };
  for (const e of eventos) {
    const t = semAcento(e.texto);
    const per = (/(\d{4}\.\d)/.exec(t) || [])[1];
    if (!per) continue;
    if (/INICIO DO PERIODO LETIVO/.test(t)) marcar(per, 'letivo', e.ini, null);
    else if (/(TERMINO|FIM|ENCERRAMENTO) DO PERIODO LETIVO/.test(t)) marcar(per, 'letivo', null, e.fim);
    else if (/MATRICULA EXTRAORDINARIA/.test(t) && !/DEFERIMENTO|PROCESSAMENTO|ANALISE/.test(t)) marcar(per, 'extraordinaria', e.ini, e.fim);
    else if (/SOLICITACAO DE REMATRICULA|REMATRICULA PELOS ALUNOS|REMATRICULA EM COMPONENTES/.test(t) && !/DEFERIMENTO|PROCESSAMENTO|ANALISE|R\.?O\.?D\.?A|OBSERVACAO DE DESEMPENHO/.test(t)) marcar(per, 'rematricula', e.ini, e.fim);
    else if (/SOLICITACAO DE MATRICULA PELOS ALUNOS REGULARES/.test(t)) marcar(per, 'matricula', e.ini, e.fim);
  }
  // só datas válidas, com início antes do fim
  for (const per of Object.keys(r)) {
    for (const campo of Object.keys(r[per])) {
      const [a, b] = r[per][campo] || [];
      const anoPer = Number(per.slice(0, 4));
      const plausivel = (iso) => iso && Number(iso.slice(0, 4)) >= anoPer - 1 && Number(iso.slice(0, 4)) <= anoPer;
      if (!plausivel(a) || !plausivel(b) || a > b) delete r[per][campo];
    }
    if (!Object.keys(r[per]).length) delete r[per];
  }
  return { ano: anoTitulo, periodos: r };
}
function dataISO(a, m, d) {
  if (!a || m < 1 || m > 12 || d < 1 || d > 31) return null;
  return `${a}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

async function buscarCalendario() {
  const { bytes } = await navegador().pedir(URL_CALENDARIO, { binario: true });
  return analisarCalendario(await linhasDoPdf(bytes));
}

// ---------------------------------------------------------------------
// Comparação e gravação
// ---------------------------------------------------------------------
const textoTurmas = (lista) => (lista || []).map((t) => `${t.h}${t.vagas != null ? ` (${t.vagas} vagas)` : ''}`).join(' · ') || 'sem turma';
function diferencasTurmas(antes = {}, depois = {}) {
  const codigos = [...new Set([...Object.keys(antes), ...Object.keys(depois)])].sort();
  const norm = (l) => JSON.stringify((l || []).map((t) => [t.h, t.vagas ?? null]).sort());
  return codigos.filter((c) => norm(antes[c]) !== norm(depois[c]))
    .map((c) => ({ codigo: c, tipo: !antes[c] ? 'nova' : !depois[c] ? 'saiu' : 'mudou', antes: textoTurmas(antes[c]), depois: textoTurmas(depois[c]) }));
}
const NOME_CAMPO = { matricula: 'Matrícula', rematricula: 'Rematrícula', letivo: 'Período letivo', extraordinaria: 'Matrícula extraordinária' };
function diferencasCalendario(antes = {}, depois = {}) {
  const br = (iso) => (iso ? iso.split('-').reverse().join('/') : '—');
  return CAMPOS_CALENDARIO.filter((c) => depois[c] && JSON.stringify(antes[c] || null) !== JSON.stringify(depois[c]))
    .map((c) => ({ campo: NOME_CAMPO[c], antes: antes[c] ? `${br(antes[c][0])} a ${br(antes[c][1])}` : '—', depois: `${br(depois[c][0])} a ${br(depois[c][1])}` }));
}

async function gravar(chave, dados) {
  await executar({
    texto: `INSERT INTO sigaa_dados (chave, dados, atualizado_em) VALUES ($1, $2::jsonb, now())
            ON CONFLICT (chave) DO UPDATE SET dados = EXCLUDED.dados, atualizado_em = now()`,
    valores: [chave, JSON.stringify(dados)],
  });
}

// período "atual" e o próximo, pelo calendário de Fortaleza (jan-jun = .1)
function periodosAlvo(conhecidos) {
  const agora = new Date(Date.now() - 3 * 3600 * 1000);
  const ano = agora.getUTCFullYear();
  const atual = agora.getUTCMonth() < 6 ? `${ano}.1` : `${ano}.2`;
  const proximo = atual.endsWith('.1') ? `${ano}.2` : `${ano + 1}.1`;
  return [...new Set([...conhecidos, proximo])].filter((p) => p >= atual).sort();
}

async function ultimaConsulta() {
  await garantirTabelas();
  const [l] = await executar({ texto: 'SELECT id, executada_em, origem, situacao FROM sigaa_consulta ORDER BY executada_em DESC LIMIT 1' });
  return l || null;
}

// roda a conferência; origem = 'agendada' (cron) ou 'manual' (painel)
async function conferir(origem = 'manual') {
  await garantirTabelas();
  if (origem === 'agendada') {
    const ultima = await ultimaConsulta();
    if (ultima && Date.now() - new Date(ultima.executada_em).getTime() < INTERVALO_AGENDADA_H * 3600 * 1000) {
      return { pulada: true, motivo: 'Já houve uma consulta nas últimas horas.' };
    }
  }
  const emUso = await dadosEmUso();
  const periodos = periodosAlvo(Object.keys(emUso.ofertas));
  const detalhes = { periodos: [], erros: [] };
  let mudou = false;

  // turmas
  let codigos = new Set();
  try {
    codigos = new Set((await executar({ texto: 'SELECT DISTINCT componente_codigo AS c FROM componente_da_estrutura_curricular' })).map((l) => l.c));
  } catch (e) { detalhes.erros.push(`Banco: ${e.message}`); }
  for (const per of periodos) {
    const item = { periodo: per, turmas: null, calendario: null };
    detalhes.periodos.push(item);
    try {
      const [ano, p] = per.split('.');
      const r = await buscarTurmas(ano, p, codigos);
      if (r.totalCurso === 0) {
        item.turmas = { situacao: 'sem-dados', texto: r.totalUnidade ? `A EAJ tem ${r.totalUnidade} turmas, mas nenhuma do curso.` : 'O SIGAA ainda não tem turmas publicadas para este período.' };
      } else if (r.totalCurso < MINIMO_TURMAS) {
        item.turmas = { situacao: 'suspeita', texto: `Só ${r.totalCurso} turmas do curso: leitura suspeita, nada foi trocado.` };
      } else {
        const mud = diferencasTurmas(emUso.ofertas[per], r.ofertas);
        item.turmas = { situacao: mud.length ? 'atualizado' : 'igual', total: r.totalCurso, disciplinas: Object.keys(r.ofertas).length, mudancas: mud };
        if (mud.length) { await gravar(`ofertas:${per}`, r.ofertas); mudou = true; }
      }
    } catch (e) {
      item.turmas = { situacao: 'erro', texto: e.message };
      detalhes.erros.push(`Turmas ${per}: ${e.message}`);
    }
  }

  // calendário
  try {
    const cal = await buscarCalendario();
    detalhes.calendarioAno = cal.ano;
    for (const item of detalhes.periodos) {
      const achado = cal.periodos[item.periodo];
      if (!achado) {
        item.calendario = { situacao: 'sem-dados', texto: cal.ano ? `O calendário publicado (${cal.ano}) não traz este período.` : 'Não achei este período no calendário.' };
        continue;
      }
      const atual = emUso.calendario[item.periodo] || {};
      const mud = diferencasCalendario(atual, achado);
      const faltando = CAMPOS_CALENDARIO.filter((c) => !achado[c]).map((c) => NOME_CAMPO[c]);
      item.calendario = { situacao: mud.length ? 'atualizado' : 'igual', mudancas: mud, faltando };
      if (mud.length) {
        const novo = { ...atual };
        CAMPOS_CALENDARIO.forEach((c) => { if (achado[c]) novo[c] = achado[c]; });
        await gravar(`calendario:${item.periodo}`, novo);
        mudou = true;
      }
    }
  } catch (e) {
    detalhes.erros.push(`Calendário: ${e.message}`);
    detalhes.periodos.forEach((item) => { item.calendario ||= { situacao: 'erro', texto: e.message }; });
  }

  const nMud = detalhes.periodos.reduce((s, i) => s + (i.turmas?.mudancas?.length || 0) + (i.calendario?.mudancas?.length || 0), 0);
  const situacao = detalhes.erros.length && !mudou ? 'erro' : mudou ? 'atualizado' : 'igual';
  const resumo = situacao === 'erro' ? `Não consegui ler o SIGAA: ${detalhes.erros[0]}`
    : mudou ? `${nMud} ${nMud === 1 ? 'mudança aplicada' : 'mudanças aplicadas'} no site${detalhes.erros.length ? ` (com ${detalhes.erros.length} aviso${detalhes.erros.length > 1 ? 's' : ''})` : ''}.`
      : 'Tudo igual ao SIGAA.';
  const [reg] = await executar({
    texto: `INSERT INTO sigaa_consulta (origem, situacao, resumo, detalhes) VALUES ($1, $2, $3, $4::jsonb)
            RETURNING id, executada_em, origem, situacao, resumo, detalhes`,
    valores: [origem, situacao, resumo, JSON.stringify(detalhes)],
  });
  return reg;
}

async function historico(limite = 15) {
  await garantirTabelas();
  const consultas = await executar({
    texto: 'SELECT id, executada_em, origem, situacao, resumo, detalhes FROM sigaa_consulta ORDER BY executada_em DESC LIMIT $1',
    valores: [limite],
  });
  const banco = await atualizacoes();
  return { consultas, atualizacoes: banco };
}

module.exports = {
  conferir, historico, atualizacoes, dadosEmUso,
  // expostos para teste
  _teste: { lerFormulario, lerTurmas, horarioLimpo, analisarCalendario, linhasDoPdf, diferencasTurmas, diferencasCalendario, periodosAlvo, planejamentoBase },
};
