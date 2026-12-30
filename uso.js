// =====================================================================
// Contagem de uso anônima: a página avisa "visita", "aba:..." e "acao:...";
// o servidor só soma 1 no contador do dia/hora (horário de Fortaleza),
// evento, tipo de aparelho e curso aberto (tads, bti). Nada de IP, cookie
// ou identificador.
//
// Rede ignorada: o administrador pode pedir, no painel, que a rede de onde
// ele está (o IP) não conte por 30 dias. O IP não é guardado: guarda-se só
// uma marca HMAC dele (com chave que deriva da senha do painel), e cada
// contagem que chega é comparada com essas marcas na hora e descartada.
// =====================================================================
const crypto = require('crypto');
const config = require('./config');
const { executar } = require('./db');

const EVENTO = new RegExp('^(visita|curso:[a-z_]{3,20}|aba:[a-z]{3,20}|acao:[a-z_]{3,30}'
  + '|clique:[a-z_]{3,20}\\|[a-z_]{3,12}\\|[a-z0-9_:#]{2,56}'
  + '|caminho:[a-z_]{3,20}>[a-z_]{3,20}|saida:[a-z_]{3,20})$');
const APARELHOS = ['celular', 'computador'];
const CURSOS = ['tads', 'bti'];
const HOJE = "(now() AT TIME ZONE 'America/Fortaleza')::date";

// ---------------------------------------------------------------------
// esquema: cria a tabela ou, se for a antiga, acrescenta o curso. Na mesma
// vez apaga o que era da aba Buscar, que saiu do site. Roda uma vez por
// instância do servidor; a trava impede duas instâncias de mudarem juntas.
// ---------------------------------------------------------------------
const MIGRAR = `
  SELECT pg_advisory_xact_lock(727002);
  CREATE TABLE IF NOT EXISTS uso_contagem (
    dia DATE NOT NULL, hora SMALLINT NOT NULL, evento VARCHAR(80) NOT NULL,
    aparelho VARCHAR(12) NOT NULL, curso VARCHAR(12) NOT NULL DEFAULT '', total INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT pk_uso_contagem PRIMARY KEY (dia, hora, evento, aparelho, curso),
    CONSTRAINT ck_uso_hora CHECK (hora BETWEEN 0 AND 23),
    CONSTRAINT ck_uso_aparelho CHECK (aparelho IN ('celular', 'computador')));
  ALTER TABLE uso_contagem ENABLE ROW LEVEL SECURITY;
  ALTER TABLE uso_contagem ALTER COLUMN evento TYPE VARCHAR(80);
  ALTER TABLE uso_contagem ADD COLUMN IF NOT EXISTS curso VARCHAR(12) NOT NULL DEFAULT '';
  ALTER TABLE uso_contagem DROP CONSTRAINT IF EXISTS pk_uso_contagem;
  ALTER TABLE uso_contagem ADD CONSTRAINT pk_uso_contagem PRIMARY KEY (dia, hora, evento, aparelho, curso);
  -- a aba Buscar saiu do site: os números dela não servem mais
  DELETE FROM uso_contagem WHERE evento IN ('aba:buscar', 'saida:buscar')
    OR evento LIKE 'clique:buscar|%' OR evento LIKE 'caminho:buscar>%' OR evento LIKE 'caminho:%>buscar';
  -- o evento "curso:" (2.52.5) virou a coluna curso
  DELETE FROM uso_contagem WHERE evento LIKE 'curso:%';
  CREATE TABLE IF NOT EXISTS uso_ignorar (marca CHAR(43) PRIMARY KEY, ate TIMESTAMPTZ NOT NULL);
  ALTER TABLE uso_ignorar ENABLE ROW LEVEL SECURITY;`;

// o que foi contado antes de o curso ser guardado: até o BTI entrar no site (2.50.0, 29/12/2026
// por volta das 20h40 de Fortaleza) tudo era do TADS; depois, os cliques em disciplinas dizem o
// curso pelo código (TAD... = TADS, IMD... = BTI). O resto (visitas, abas) fica sem curso.
const BTI_ENTROU = "(DATE '2026-12-29' + interval '20 hours')";
const ATRIBUIR = `
  SELECT pg_advisory_xact_lock(727003);
  CREATE TEMP TABLE uso_atribuir ON COMMIT DROP AS
    SELECT dia, hora, evento, aparelho, total,
           CASE WHEN dia + hora * interval '1 hour' < ${BTI_ENTROU} THEN 'tads'
                WHEN evento ~ '(disciplina|ementa):imd[0-9]' THEN 'bti'
                WHEN evento ~ '(disciplina|ementa):tad[0-9]' THEN 'tads' END AS novo
    FROM uso_contagem WHERE curso = '';
  DELETE FROM uso_atribuir WHERE novo IS NULL;
  INSERT INTO uso_contagem (dia, hora, evento, aparelho, curso, total)
    SELECT dia, hora, evento, aparelho, novo, total FROM uso_atribuir
    ON CONFLICT (dia, hora, evento, aparelho, curso) DO UPDATE SET total = uso_contagem.total + EXCLUDED.total;
  DELETE FROM uso_contagem u USING uso_atribuir a
    WHERE u.curso = '' AND u.dia = a.dia AND u.hora = a.hora AND u.evento = a.evento AND u.aparelho = a.aparelho;`;

// recomeço da contagem pedido pelo administrador em 30/12/2026: apaga todas as contagens
// UMA vez (a marca em uso_marco impede de apagar de novo em outro deploy ou instância)
const ZERAR = `
  DO $$ BEGIN
    PERFORM pg_advisory_xact_lock(727004);
    CREATE TABLE IF NOT EXISTS uso_marco (chave VARCHAR(40) PRIMARY KEY, quando TIMESTAMPTZ NOT NULL DEFAULT now());
    ALTER TABLE uso_marco ENABLE ROW LEVEL SECURITY;
    IF NOT EXISTS (SELECT 1 FROM uso_marco WHERE chave = 'zerado_2026_12_30') THEN
      DELETE FROM uso_contagem;
      INSERT INTO uso_marco (chave) VALUES ('zerado_2026_12_30');
    END IF;
  END $$;`;

let esquema = null;
function garantirEsquema() {
  esquema ||= (async () => {
    const [col] = await executar({ texto: `
      SELECT (SELECT 1 FROM information_schema.columns WHERE table_name = 'uso_contagem' AND column_name = 'curso') AS curso,
             (SELECT 1 FROM information_schema.tables WHERE table_name = 'uso_ignorar') AS ignorar` });
    if (!col.curso || !col.ignorar) {
      await executar({ texto: `BEGIN; ${MIGRAR} COMMIT;` });
      console.log('[uso] tabela de contagem atualizada (curso, rede ignorada, Buscar removida)');
    }
    const [zerado] = await executar({ texto: `
      SELECT to_regclass('uso_marco') IS NOT NULL AS tabela` });
    const jaZerado = zerado.tabela
      && (await executar({ texto: "SELECT 1 FROM uso_marco WHERE chave = 'zerado_2026_12_30'" })).length > 0;
    if (!jaZerado) {
      await executar({ texto: ZERAR });
      console.log('[uso] contagem zerada (recomeço de 30/12/2026)');
    }
    // ainda há o que dá para atribuir a um curso? (roda de novo sem mudar nada se não houver)
    const [falta] = await executar({ texto: `
      SELECT EXISTS (SELECT 1 FROM uso_contagem WHERE curso = '' AND (dia + hora * interval '1 hour' < ${BTI_ENTROU}
        OR evento ~ '(disciplina|ementa):(imd|tad)[0-9]')) AS sim` });
    if (falta.sim) {
      await executar({ texto: `BEGIN; ${ATRIBUIR} COMMIT;` });
      console.log('[uso] contagens antigas atribuídas ao curso');
    }
  })().catch((e) => { esquema = null; throw e; });
  return esquema;
}

// ---------------------------------------------------------------------
// rede ignorada (marca HMAC do IP; sem senha do painel, não existe)
// ---------------------------------------------------------------------
const marcaDe = (ip) => (config.adminSenha && ip
  ? crypto.createHmac('sha256', `grade-tads:uso-ignorar:${config.adminSenha}`).update(String(ip)).digest('base64url')
  : null);
let marcas = { quando: 0, lista: new Set() };
async function ignoradas() {
  if (Date.now() - marcas.quando < 60 * 1000) return marcas.lista;   // lê de novo a cada minuto
  const linhas = await executar({ texto: 'SELECT marca FROM uso_ignorar WHERE ate > now()' });
  marcas = { quando: Date.now(), lista: new Set(linhas.map((l) => l.marca.trim())) };
  return marcas.lista;
}
async function redeIgnorada(ip) {
  const marca = marcaDe(ip);
  if (!marca) return null;
  await garantirEsquema();
  const [l] = await executar({ texto: 'SELECT ate FROM uso_ignorar WHERE marca = $1 AND ate > now()', valores: [marca] });
  return { ignorada: !!l, ate: l?.ate || null };
}
async function ignorarRede(ip, ignorar) {
  const marca = marcaDe(ip);
  if (!marca) return null;
  await garantirEsquema();
  if (ignorar) {
    await executar({ texto: `INSERT INTO uso_ignorar (marca, ate) VALUES ($1, now() + interval '30 days')
      ON CONFLICT (marca) DO UPDATE SET ate = EXCLUDED.ate`, valores: [marca] });
  } else {
    await executar({ texto: 'DELETE FROM uso_ignorar WHERE marca = $1', valores: [marca] });
  }
  await executar({ texto: 'DELETE FROM uso_ignorar WHERE ate < now()' });   // marcas vencidas saem
  marcas.quando = 0;
  return redeIgnorada(ip);
}

// soma vários eventos de uma vez: $1 = nomes, $2 = quantidades, $3 = aparelho, $4 = curso
const SOMAR = `
  INSERT INTO uso_contagem (dia, hora, evento, aparelho, curso, total)
  SELECT ${HOJE}, EXTRACT(HOUR FROM now() AT TIME ZONE 'America/Fortaleza')::smallint, t.evento, $3, $4, t.n
  FROM unnest($1::text[], $2::int[]) AS t(evento, n)
  ON CONFLICT (dia, hora, evento, aparelho, curso) DO UPDATE SET total = uso_contagem.total + EXCLUDED.total`;

// { 'clique:...': 3, 'caminho:a>b': 1 } (ou um evento só) -> soma no banco
async function registrar(eventos, aparelho, curso, ip) {
  if (typeof eventos === 'string') eventos = { [eventos]: 1 };
  if (!APARELHOS.includes(aparelho) || !eventos || typeof eventos !== 'object') return false;
  const validos = Object.entries(eventos)
    .filter(([e, n]) => e.length <= 80 && EVENTO.test(e) && !e.startsWith('curso:') && Number.isInteger(n) && n > 0 && n <= 200)
    .slice(0, 40);
  if (!validos.length) return false;
  await garantirEsquema();
  const marca = marcaDe(ip);
  if (marca && (await ignoradas()).has(marca)) return false;   // rede do administrador
  await executar({ texto: SOMAR, valores: [validos.map(([e]) => e), validos.map(([, n]) => n), aparelho, CURSOS.includes(curso) ? curso : ''] });
  return true;
}

// resumo para o painel do administrador
//   curso   = 'tads' ou 'bti' filtra; vazio = todos
//   periodo = '7', '30' ou 'sempre': vale para tudo, menos os cartões fixos de hoje, 7 e 30 dias
const PERIODOS = { 7: `dia > ${HOJE} - 7`, 30: `dia > ${HOJE} - 30`, sempre: 'TRUE' };
async function resumo(curso = '', periodo = '30') {
  await garantirEsquema();
  const c = CURSOS.includes(curso) ? curso : '';
  const p = PERIODOS[periodo] ? String(periodo) : '30';
  const noPeriodo = PERIODOS[p];
  const doCurso = "($1 = '' OR curso = $1)";
  const ler = (texto) => executar({ texto, valores: [c] });
  const [totais] = await ler(`
    SELECT
      COALESCE(SUM(total) FILTER (WHERE dia = ${HOJE}), 0)::int                       AS hoje,
      COALESCE(SUM(total) FILTER (WHERE dia > ${HOJE} - 7), 0)::int                   AS semana,
      COALESCE(SUM(total) FILTER (WHERE dia > ${HOJE} - 14 AND dia <= ${HOJE} - 7), 0)::int AS semana_anterior,
      COALESCE(SUM(total) FILTER (WHERE dia = ${HOJE} - 7), 0)::int                   AS mesmo_dia_semana_passada,
      COALESCE(SUM(total) FILTER (WHERE dia > ${HOJE} - 30), 0)::int                  AS mes,
      COALESCE(SUM(total), 0)::int                                                    AS tudo,
      COALESCE(SUM(total) FILTER (WHERE ${noPeriodo}), 0)::int                        AS periodo,
      COALESCE(SUM(total) FILTER (WHERE ${noPeriodo} AND aparelho = 'celular'), 0)::int AS celular,
      MIN(dia)                                                                        AS desde
    FROM uso_contagem WHERE evento = 'visita' AND ${doCurso}`);
  // um ponto por dia do período ("sempre": desde o primeiro dia contado, no máximo um ano)
  const inicioDias = p === 'sempre'
    ? `GREATEST(COALESCE((SELECT MIN(dia) FROM uso_contagem), ${HOJE}), ${HOJE} - 364)`
    : `${HOJE} - ${Number(p) - 1}`;
  const porDia = await ler(`
    SELECT to_char(d::date, 'YYYY-MM-DD') AS dia, COALESCE(SUM(u.total), 0)::int AS total,
           COALESCE(SUM(u.total) FILTER (WHERE u.aparelho = 'celular'), 0)::int AS celular
    FROM generate_series(${inicioDias}, ${HOJE}, interval '1 day') AS d
    LEFT JOIN uso_contagem u ON u.dia = d::date AND u.evento = 'visita' AND ($1 = '' OR u.curso = $1)
    GROUP BY d ORDER BY d`);
  const mapa = await ler(`
    SELECT EXTRACT(ISODOW FROM dia)::int AS dia_semana, hora, SUM(total)::int AS total
    FROM uso_contagem
    WHERE evento = 'visita' AND ${doCurso} AND ${noPeriodo}
    GROUP BY 1, 2`);
  const eventos = await ler(`
    SELECT evento, SUM(total)::int AS total
    FROM uso_contagem
    WHERE evento <> 'visita' AND ${noPeriodo} AND ${doCurso}
    GROUP BY evento ORDER BY total DESC`);
  const navegacao = await ler(`
    SELECT evento, SUM(total)::int AS total
    FROM uso_contagem
    WHERE (evento LIKE 'clique:%' OR evento LIKE 'caminho:%' OR evento LIKE 'saida:%') AND ${noPeriodo} AND ${doCurso}
    GROUP BY evento ORDER BY total DESC LIMIT 400`);
  // visitas por curso no período (sempre todos os cursos; '' = contadas antes de o curso ser guardado)
  const cursos = await executar({ texto: `
    SELECT curso, SUM(total)::int AS total
    FROM uso_contagem
    WHERE evento = 'visita' AND ${noPeriodo}
    GROUP BY 1 ORDER BY total DESC` });
  return {
    curso: c, periodo: p, totais, porDia, mapa, cursos,
    eventos: eventos.filter((e) => /^(aba|acao):/.test(e.evento)), navegacao,
  };
}

module.exports = { registrar, resumo, redeIgnorada, ignorarRede };
