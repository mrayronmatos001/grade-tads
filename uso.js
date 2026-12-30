// =====================================================================
// Contagem de uso anônima: a página avisa "visita", "aba:..." e "acao:...";
// o servidor só soma 1 no contador do dia/hora (horário de Fortaleza),
// evento e tipo de aparelho. Nada de IP, cookie ou identificador.
// =====================================================================
const { executar } = require('./db');

const EVENTO = new RegExp('^(visita|curso:[a-z_]{3,20}|aba:[a-z]{3,20}|acao:[a-z_]{3,30}'
  + '|clique:[a-z_]{3,20}\\|[a-z_]{3,12}\\|[a-z0-9_:#]{2,56}'
  + '|caminho:[a-z_]{3,20}>[a-z_]{3,20}|saida:[a-z_]{3,20})$');
const APARELHOS = ['celular', 'computador'];

const CRIAR = `
  CREATE TABLE IF NOT EXISTS uso_contagem (
    dia DATE NOT NULL, hora SMALLINT NOT NULL, evento VARCHAR(80) NOT NULL,
    aparelho VARCHAR(12) NOT NULL, total INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT pk_uso_contagem PRIMARY KEY (dia, hora, evento, aparelho),
    CONSTRAINT ck_uso_hora CHECK (hora BETWEEN 0 AND 23),
    CONSTRAINT ck_uso_aparelho CHECK (aparelho IN ('celular', 'computador')));
  ALTER TABLE uso_contagem ENABLE ROW LEVEL SECURITY;`;

// soma vários eventos de uma vez: $1 = nomes, $2 = quantidades, $3 = aparelho
const SOMAR = `
  INSERT INTO uso_contagem (dia, hora, evento, aparelho, total)
  SELECT (now() AT TIME ZONE 'America/Fortaleza')::date,
         EXTRACT(HOUR FROM now() AT TIME ZONE 'America/Fortaleza')::smallint, t.evento, $3, t.n
  FROM unnest($1::text[], $2::int[]) AS t(evento, n)
  ON CONFLICT (dia, hora, evento, aparelho) DO UPDATE SET total = uso_contagem.total + EXCLUDED.total`;

// { 'clique:...': 3, 'caminho:a>b': 1 } (ou um evento só) -> soma no banco
async function registrar(eventos, aparelho) {
  if (typeof eventos === 'string') eventos = { [eventos]: 1 };
  if (!APARELHOS.includes(aparelho) || !eventos || typeof eventos !== 'object') return false;
  const validos = Object.entries(eventos)
    .filter(([e, n]) => e.length <= 80 && EVENTO.test(e) && Number.isInteger(n) && n > 0 && n <= 200)
    .slice(0, 40);
  if (!validos.length) return false;
  const valores = [validos.map(([e]) => e), validos.map(([, n]) => n), aparelho];
  try {
    await executar({ texto: SOMAR, valores });
  } catch (e) {
    if (e.code === '42P01') await executar({ texto: CRIAR });             // tabela ainda não existe
    else if (e.code === '22001') await executar({ texto: 'ALTER TABLE uso_contagem ALTER COLUMN evento TYPE VARCHAR(80)' }); // coluna antiga, curta
    else throw e;
    await executar({ texto: SOMAR, valores });
  }
  return true;
}

// resumo para o painel do administrador
async function resumo() {
  const hoje = "(now() AT TIME ZONE 'America/Fortaleza')::date";
  const [totais] = await executar({ texto: `
    SELECT
      COALESCE(SUM(total) FILTER (WHERE dia = ${hoje}), 0)::int                       AS hoje,
      COALESCE(SUM(total) FILTER (WHERE dia > ${hoje} - 7), 0)::int                   AS semana,
      COALESCE(SUM(total) FILTER (WHERE dia > ${hoje} - 14 AND dia <= ${hoje} - 7), 0)::int AS semana_anterior,
      COALESCE(SUM(total) FILTER (WHERE dia = ${hoje} - 7), 0)::int                   AS mesmo_dia_semana_passada,
      COALESCE(SUM(total) FILTER (WHERE dia > ${hoje} - 30), 0)::int                  AS mes,
      COALESCE(SUM(total), 0)::int                                                    AS tudo,
      COALESCE(SUM(total) FILTER (WHERE dia > ${hoje} - 30 AND aparelho = 'celular'), 0)::int AS celular,
      MIN(dia)                                                                        AS desde
    FROM uso_contagem WHERE evento = 'visita'` });
  const porDia = await executar({ texto: `
    SELECT to_char(d::date, 'YYYY-MM-DD') AS dia, COALESCE(SUM(u.total), 0)::int AS total,
           COALESCE(SUM(u.total) FILTER (WHERE u.aparelho = 'celular'), 0)::int AS celular
    FROM generate_series(${hoje} - 29, ${hoje}, interval '1 day') AS d
    LEFT JOIN uso_contagem u ON u.dia = d::date AND u.evento = 'visita'
    GROUP BY d ORDER BY d` });
  const mapa = await executar({ texto: `
    SELECT EXTRACT(ISODOW FROM dia)::int AS dia_semana, hora,
           COALESCE(SUM(total) FILTER (WHERE dia > ${hoje} - 7), 0)::int  AS d7,
           COALESCE(SUM(total) FILTER (WHERE dia > ${hoje} - 30), 0)::int AS d30,
           SUM(total)::int                                                AS sempre
    FROM uso_contagem
    WHERE evento = 'visita'
    GROUP BY 1, 2` });
  const eventos = await executar({ texto: `
    SELECT evento, SUM(total)::int AS total
    FROM uso_contagem
    WHERE evento <> 'visita' AND dia > ${hoje} - 30
    GROUP BY evento ORDER BY total DESC` });
  const navegacao = await executar({ texto: `
    SELECT evento, SUM(total)::int AS total
    FROM uso_contagem
    WHERE (evento LIKE 'clique:%' OR evento LIKE 'caminho:%' OR evento LIKE 'saida:%') AND dia > ${hoje} - 30
    GROUP BY evento ORDER BY total DESC LIMIT 400` });
  // visitas por curso (o evento "curso:" vai junto com cada "visita", desde a 2.52.5)
  const cursos = await executar({ texto: `
    SELECT substr(evento, 7) AS curso,
           COALESCE(SUM(total) FILTER (WHERE dia > ${hoje} - 7), 0)::int  AS d7,
           COALESCE(SUM(total) FILTER (WHERE dia > ${hoje} - 30), 0)::int AS d30,
           SUM(total)::int                                                AS sempre
    FROM uso_contagem
    WHERE evento LIKE 'curso:%'
    GROUP BY 1 ORDER BY sempre DESC` });
  return { totais, porDia, mapa, cursos, eventos: eventos.filter((e) => /^(aba|acao):/.test(e.evento)), navegacao };
}

module.exports = { registrar, resumo };
