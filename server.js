// =====================================================================
// Servidor web: entrega a página (pasta public) e a API de consultas.
// Roda localmente com "npm start" e na Vercel como função (export do app).
// =====================================================================
const express = require('express');
const compression = require('compression');
const path = require('path');
const config = require('./config');
const consultas = require('./consultas');
const { executar, status } = require('./db');
const admin = require('./admin');
const anexos = require('./anexos');
const { garantirCursos } = require('./cursos');
// ementas das optativas: do PPC e, para as criadas depois dele, do SIGAA
const { PPC: EMENTAS_PPC, SIGAA: EMENTAS_SIGAA } = require('./ementas_optativas.json');
const EMENTAS_OPTATIVAS = { ...EMENTAS_PPC, ...EMENTAS_SIGAA };
const FONTE_EMENTA = Object.fromEntries(Object.keys(EMENTAS_SIGAA).map((c) => [c, 'SIGAA']));

const app = express();
// o pedido de outro curso pode trazer anexos (logo, calendário, turmas): até ~4 MB
app.use('/api/solicitacoes', express.json({ limit: '4mb' }));
app.use(express.json({ limit: '20kb' }));
// compacta as respostas (o JSON das opções cai de ~32 KB para ~6 KB)
app.use(compression());

// ---------------------------------------------------------------------
// Memória curta para as leituras: os dados da grade quase nunca mudam, e
// cada ida ao banco (Supabase) custa uma viagem de rede. Guarda por 5 min,
// por instância do servidor. Depois de rodar um script no banco, as
// mudanças aparecem em até 5 minutos (ou na hora, com um novo deploy).
// ---------------------------------------------------------------------
const MEMORIA_MS = 5 * 60 * 1000;
const memoria = new Map();
async function lembrar(chave, calcular) {
  const salvo = memoria.get(chave);
  if (salvo && Date.now() - salvo.quando < MEMORIA_MS) return salvo.valor;
  const valor = await calcular();
  if (memoria.size > 300) memoria.delete(memoria.keys().next().value);   // limite simples
  memoria.set(chave, { valor, quando: Date.now() });
  return valor;
}

app.use(express.static(path.join(__dirname, 'public'), {
  // o service worker precisa ser conferido a cada visita, para as versões novas chegarem
  setHeaders: (res, arquivo) => {
    if (arquivo.endsWith('sw.js')) res.setHeader('Cache-Control', 'no-cache');
  },
}));

// Lista de perguntas disponíveis (a tela monta a frase a partir daqui)
app.get('/api/consultas', (req, res) => {
  res.set('Cache-Control', 'public, max-age=300, s-maxage=3600');
  const lista = Object.entries(consultas)
    .filter(([, c]) => !c.interna)
    .map(([id, c]) => ({ id, titulo: c.titulo, descricao: c.descricao, campos: c.campos, colunas: c.colunas }));
  res.json(lista);
});

// Usado para checar se o banco está no ar (e para o "ping" que evita a pausa do Supabase)
app.get('/api/status', async (req, res) => {
  const s = await status();
  res.status(s.ok ? 200 : 503).json(s);
});

// Grades, disciplinas (com período e pré-requisitos) e cargas horárias
async function montarOpcoes() {
  await garantirCursos();   // grades de outros cursos que ainda não estão no banco
  const detalhes = {};
  consultas.estruturas.normalizar(await executar(consultas.estruturas.sql()))
    .forEach((e) => (detalhes[e.codigo] = e));
  const estruturas = Object.keys(detalhes).sort();
  // as consultas seguintes não dependem umas das outras: vão juntas ao banco
  const [grades, ementas, optativas] = await Promise.all([
    Promise.all(estruturas.map((estrutura) => executar(consultas.grade.sql({ estrutura, filtro: 'todos' })))),
    // ementas: se a coluna ainda não existir no banco, a página funciona sem elas
    // o texto do banco vale; ementas_optativas.json cobre as optativas ainda sem ementa no banco
    executar(consultas.ementas.sql()).then((l) => ({ ...EMENTAS_OPTATIVAS, ...consultas.ementas.normalizar(l) }))
      .catch(() => ({ ...EMENTAS_OPTATIVAS })),
    executar(consultas.optativas.sql()).then((l) => consultas.optativas.normalizar(l)),
  ]);
  const componentes = {};
  estruturas.forEach((estrutura, i) => {
    componentes[estrutura] = consultas.grade.normalizar(grades[i]).map((l) => ({
      codigo: l.codigo, nome: l.nome, creditos: l.creditos, periodo: l.periodo, prerequisitos: l.prerequisitos,
    }));
  });
  return { estruturas, componentes, optativas, detalhes, ementas, fonteEmenta: FONTE_EMENTA };
}

app.get('/api/opcoes', async (req, res) => {
  try {
    const opcoes = await lembrar('opcoes', montarOpcoes);
    // a Vercel guarda por 5 min na borda e serve a cópia enquanto atualiza
    res.set('Cache-Control', 'public, max-age=0, s-maxage=300, stale-while-revalidate=86400');
    res.json(opcoes);
  } catch (e) {
    res.status(503).json({ erro: 'Não foi possível acessar o banco de dados. Confira o arquivo .env.' });
  }
});

// Converte campos vazios em null e valida os obrigatórios
function prepararParametros(consulta, recebidos = {}) {
  const p = {};
  for (const campo of consulta.campos) {
    let valor = recebidos[campo.nome];
    if (typeof valor === 'string') valor = valor.trim();
    if (valor === '' || valor === undefined) valor = null;
    if (campo.obrigatorio && (valor === null || (Array.isArray(valor) && valor.length === 0))) {
      throw new Error(`Preencha o campo "${campo.rotulo || campo.nome}".`);
    }
    p[campo.nome] = valor;
  }
  return p;
}

// Executa a pergunta escolhida
app.post('/api/consulta', async (req, res) => {
  const { tipo, parametros } = req.body || {};
  const consulta = consultas[tipo];
  if (!consulta || consulta.interna) return res.status(400).json({ erro: 'Consulta desconhecida.' });

  let p;
  try { p = prepararParametros(consulta, parametros); }
  catch (e) { return res.status(400).json({ erro: e.message }); }

  try {
    const dados = await lembrar(`${tipo}:${JSON.stringify(p)}`, async () => consulta.normalizar(await executar(consulta.sql(p))));
    res.json({ dados });
  } catch (e) {
    res.status(500).json({ erro: 'A consulta falhou no banco de dados.' });
  }
});

// ---------------------------------------------------------------------
// Sugestões enviadas pela aba "Sugestões"
// ---------------------------------------------------------------------
const TIPOS_SUGESTAO = ['SUGESTAO', 'ERRO_DADOS', 'OUTRO'];
const envios = new Map();           // limite simples por IP (vale por instância do servidor)
const LIMITE_ENVIOS = 5;
const JANELA_MS = 10 * 60 * 1000;

function podeEnviar(ip) {
  const agora = Date.now();
  const recentes = (envios.get(ip) || []).filter((t) => agora - t < JANELA_MS);
  if (recentes.length >= LIMITE_ENVIOS) return false;
  recentes.push(agora);
  envios.set(ip, recentes);
  return true;
}

app.post('/api/sugestoes', async (req, res) => {
  const corpo = req.body || {};
  // campo invisível na página: só robôs preenchem. Finge que deu certo e descarta.
  if (corpo.site) return res.status(201).json({ ok: true });

  const texto = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
  const tipo = TIPOS_SUGESTAO.includes(corpo.tipo) ? corpo.tipo : null;
  const mensagem = texto(corpo.mensagem, 2000);
  const nome = texto(corpo.nome, 80) || null;
  const email = texto(corpo.email, 120) || null;
  // de qual curso a pessoa mandou (só a sigla da lista conhecida)
  const curso = ['TADS', 'BTI'].includes(corpo.curso) ? corpo.curso : null;

  if (!tipo) return res.status(400).json({ erro: 'Escolha o tipo da mensagem.' });
  if (mensagem.length < 10) return res.status(400).json({ erro: 'Escreva pelo menos 10 caracteres na mensagem.' });
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ erro: 'Confira o e-mail, ou deixe o campo em branco.' });
  }
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  if (!podeEnviar(ip)) {
    return res.status(429).json({ erro: 'Você enviou várias mensagens seguidas. Tente de novo em alguns minutos.' });
  }

  try {
    const inserir = { texto: 'INSERT INTO sugestao (tipo, mensagem, nome, email, curso) VALUES ($1, $2, $3, $4, $5)',
      valores: [tipo, mensagem, nome, email, curso] };
    try {
      await executar(inserir);
    } catch (e) {
      if (e.code !== '42703') throw e;   // coluna "curso" ainda não existe: cria e tenta de novo
      await executar({ texto: 'ALTER TABLE sugestao ADD COLUMN IF NOT EXISTS curso VARCHAR(12)' });
      await executar(inserir);
    }
    res.status(201).json({ ok: true });
  } catch (e) {
    res.status(500).json({ erro: 'Não foi possível enviar agora. Tente de novo em alguns minutos.' });
  }
});

// ---------------------------------------------------------------------
// Pedido de página para outro curso ou universidade (tela inicial, "+").
// Vai para a mesma tabela das sugestões, com o tipo NOVO_CURSO.
// ---------------------------------------------------------------------
app.post('/api/solicitacoes', async (req, res) => {
  const corpo = req.body || {};
  if (corpo.site) return res.status(201).json({ ok: true });   // robô

  const texto = (v, max) => (typeof v === 'string' ? v.trim().replace(/\s+/g, ' ').slice(0, max) : '');
  const link = (v) => {
    const t = texto(v, 400);
    if (!t) return '';
    try {
      const url = new URL(t);
      return ['http:', 'https:'].includes(url.protocol) ? url.href : null;
    } catch { return null; }
  };
  const universidade = texto(corpo.universidade, 120);
  const curso = texto(corpo.curso, 120);
  const campus = texto(corpo.campus, 120);
  const linkPpc = link(corpo.linkPpc);
  const linkGrade = link(corpo.linkGrade);
  const observacao = texto(corpo.observacao, 800);
  const nome = texto(corpo.nome, 80) || null;
  const email = texto(corpo.email, 120);

  // só nome e e-mail são opcionais
  if (!universidade) return res.status(400).json({ erro: 'Informe a universidade.' });
  if (!curso) return res.status(400).json({ erro: 'Informe o curso.' });
  if (!campus) return res.status(400).json({ erro: 'Informe o campus ou a unidade.' });
  if (linkPpc === null || linkGrade === null) {
    return res.status(400).json({ erro: 'Os links precisam começar com http:// ou https://.' });
  }
  if (!linkPpc) return res.status(400).json({ erro: 'Informe o link do PPC.' });
  if (!linkGrade) return res.status(400).json({ erro: 'Informe o link da grade com pré-requisitos.' });
  if (!observacao) return res.status(400).json({ erro: 'Escreva uma observação sobre o pedido.' });
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ erro: 'Confira o e-mail, ou deixe o campo em branco.' });
  }
  const { arquivos, erro: erroAnexo } = anexos.validar(corpo.arquivos);
  if (erroAnexo) return res.status(400).json({ erro: erroAnexo });
  const falta = Object.keys(anexos.TIPOS).find((t) => !arquivos.some((a) => a.tipo === t));
  if (falta) return res.status(400).json({ erro: `Anexe ${{ LOGO: 'a logo do curso', CALENDARIO: 'o calendário acadêmico', TURMAS: 'a consulta de turmas do próximo semestre' }[falta]}.` });
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  if (!podeEnviar(ip)) {
    return res.status(429).json({ erro: 'Você enviou várias mensagens seguidas. Tente de novo em alguns minutos.' });
  }

  const mensagem = [
    `Universidade: ${universidade}`,
    `Curso: ${curso}`,
    campus && `Campus ou unidade: ${campus}`,
    `PPC: ${linkPpc}`,
    `Grade curricular com pré-requisitos: ${linkGrade}`,
    observacao && `Observações: ${observacao}`,
    arquivos.length && `Anexos: ${arquivos.map((a) => anexos.TIPOS[a.tipo].rotulo.toLowerCase()).join(', ')}`,
  ].filter(Boolean).join('\n');

  try {
    const [novo] = await executar({
      texto: 'INSERT INTO sugestao (tipo, mensagem, nome, email) VALUES ($1, $2, $3, $4) RETURNING id',
      valores: ['NOVO_CURSO', mensagem, nome, email || null],
    });
    try {
      await anexos.gravar(novo.id, arquivos);
    } catch (e) {
      // o pedido fica, mesmo se os anexos falharem: o e-mail serve para combinar o envio
      console.error('Falha ao salvar anexos do pedido:', e.message);
      return res.status(201).json({ ok: true, aviso: 'O pedido foi enviado, mas os arquivos não chegaram. Se puder, mande o pedido de novo mais tarde.' });
    }
    res.status(201).json({ ok: true });
  } catch (e) {
    console.error('Falha ao salvar pedido de curso:', e.message);
    res.status(500).json({ erro: 'Não foi possível enviar agora. Tente de novo em alguns minutos.' });
  }
});

// E-mails de contato das páginas legais (vêm da variável CONTATO_EMAIL)
app.get('/api/contato', (req, res) => res.json({ emails: config.contatoEmails }));

// contagem de uso anônima (ver uso.js); nunca atrapalha a página: responde 204 sempre
const uso = require('./uso');
app.post('/api/uso', async (req, res) => {
  const { evento, eventos, aparelho, curso } = req.body || {};
  // robôs, navegadores automáticos (testes) e pré-visualizações de link não contam
  if (/bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|curl|wget|python|node-fetch|axios/i.test(req.headers['user-agent'] || '')) {
    return res.status(204).end();
  }
  // o IP só é comparado com a rede ignorada pelo administrador (ver uso.js); não é guardado
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  // espera gravar antes de responder: na Vercel a função para logo após a resposta
  await uso.registrar(eventos || String(evento || ''), String(aparelho || ''), String(curso || ''), ip).catch((e) => console.error('[uso]', e.message));
  res.status(204).end();
});

// ---------------------------------------------------------------------
// Desempenho no LinkedIn: /d?m=7.6&a=8.5,4.9,... é a página que o post
// leva; o LinkedIn lê a og:image dela (/api/banner.png com as mesmas
// médias) e mostra o banner como capa. Só as médias por área vão no link.
// ---------------------------------------------------------------------
const banner = require('./banner');
const escHtml = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

app.get('/api/banner.png', async (req, res) => {
  const dados = banner.lerParametros(req.query);
  if (!dados) return res.status(400).json({ erro: 'Parâmetros inválidos.' });
  try {
    const png = await banner.gerarBanner(dados);
    // a mesma combinação de médias sempre gera a mesma imagem
    res.set('Cache-Control', 'public, max-age=86400, s-maxage=31536000, immutable');
    res.type('png').send(png);
  } catch (e) {
    console.error('[banner]', e);
    res.status(500).json({ erro: 'Não foi possível gerar a imagem.' });
  }
});

app.get('/d', (req, res) => {
  const dados = banner.lerParametros(req.query);
  if (!dados) return res.redirect('/');
  const origem = `${req.headers['x-forwarded-proto'] || req.protocol}://${req.headers['x-forwarded-host'] || req.headers.host}`;
  const curso = banner.cursoDe(req.query.c);
  const consulta = `m=${dados.media.toFixed(1)}&a=${dados.notas.map((n) => (n == null ? '-' : n.toFixed(1))).join(',')}${curso.sigla !== 'TADS' ? `&c=${curso.sigla}` : ''}`;
  const imagem = `${origem}/api/banner.png?${consulta}`;
  const titulo = `Meu desempenho no ${curso.sigla} · UFRN: média ${banner.fmt(dados.media)}`;
  const descricao = `Média por área do curso de ${curso.nome} (UFRN). Monte a sua no Grades: grade curricular, matrícula e desempenho.`;
  res.set('Cache-Control', 'public, max-age=3600, s-maxage=86400');
  res.type('html').send(`<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escHtml(titulo)}</title>
<meta name="description" content="${escHtml(descricao)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Grades">
<meta property="og:title" content="${escHtml(titulo)}">
<meta property="og:description" content="${escHtml(descricao)}">
<meta property="og:url" content="${escHtml(`${origem}/d?${consulta}`)}">
<meta property="og:image" content="${escHtml(imagem)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="627">
<meta property="og:image:alt" content="Gráfico do desempenho por área, de 0 a 10">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/img/icone-192.png">
<style>
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f3f8f5;font-family:system-ui,sans-serif;color:#1e1457}
main{max-width:720px;padding:32px 20px;text-align:center}
img{width:100%;height:auto;border-radius:16px;box-shadow:0 10px 30px rgba(30,20,87,.12)}
a{display:inline-block;margin-top:24px;padding:12px 22px;border-radius:999px;background:#457e51;color:#fff;font-weight:700;text-decoration:none}
</style>
</head>
<body>
<main>
<img src="${escHtml(imagem)}" alt="Gráfico do desempenho por área, de 0 a 10" width="1200" height="627">
<a href="/">Montar o meu no Grades</a>
</main>
</body>
</html>`);
});

// ---------------------------------------------------------------------
// Conferência semanal com o SIGAA (ver sigaa.js)
// ---------------------------------------------------------------------
const sigaa = require('./sigaa');
// horários e datas atualizados pela conferência; o navegador junta com public/planejamento.js
app.get('/api/planejamento', async (req, res) => {
  try {
    const { ofertas, calendario, atualizado_em } = await sigaa.atualizacoes();
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.json({ ofertas, calendario, atualizado_em });
  } catch (e) {
    res.json({ ofertas: {}, calendario: {}, atualizado_em: null });   // sem banco: fica a base
  }
});
// chamada pela Vercel uma vez por semana (vercel.json). Com CRON_SECRET configurado,
// só a Vercel consegue chamar; sem ele, a rota só roda se a última consulta tiver mais de 6 h.
app.get('/api/cron/sigaa', async (req, res) => {
  if (config.cronSegredo && req.headers.authorization !== `Bearer ${config.cronSegredo}`) {
    return res.status(401).json({ erro: 'Não autorizado.' });
  }
  try {
    res.json(await sigaa.conferir('agendada'));
  } catch (e) {
    console.error('[sigaa]', e.message);
    res.status(500).json({ erro: e.message });
  }
});

// Área administrativa (a página fica em public/admin/; os dados, aqui)
app.use('/api/admin', admin);

// Localmente, sobe o servidor; na Vercel, o app é exportado e vira uma função
if (require.main === module) {
  app.listen(config.porta, () => {
    console.log(`Sistema de Acompanhamento de Trajetória Acadêmica rodando em http://localhost:${config.porta}`);
  });
}

module.exports = app;
