// =====================================================================
// Contagem de uso anônima: a página avisa "visita", "aba:..." e "acao:...";
// o servidor só soma 1 no contador do dia/hora (horário de Fortaleza),
// evento e tipo de aparelho. Nada de IP, cookie ou identificador.
// =====================================================================
const { executar } = require('./db');

const EVENTO = /^(visita|aba:[a-z]{3,20}|acao:[a-z_]{3,30})$/;
const APARELHOS = ['celular', 'computador'];

const CRIAR = `
  CREATE TABLE IF NOT EXISTS uso_contagem (
    dia DATE NOT NULL, hora SMALLINT NOT NULL, evento VARCHAR(40) NOT NULL,
    aparelho VARCHAR(12) NOT NULL, total INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT pk_uso_contagem PRIMARY KEY (dia, hora, evento, aparelho),
    CONSTRAINT ck_uso_hora CHECK (hora BETWEEN 0 AND 23),
    CONSTRAINT ck_uso_aparelho CHECK (aparelho IN ('celular', 'computador')));
  ALTER TABLE uso_contagem ENABLE ROW LEVEL SECURITY;`;

const SOMAR = `
  INSERT INTO uso_contagem (dia, hora, evento, aparelho, total)
  VALUES ((now() AT TIME ZONE 'America/Fortaleza')::date,
          EXTRACT(HOUR FROM now() AT TIME ZONE 'America/Fortaleza')::smallint, $1, $2, 1)
  ON CONFLICT (dia, hora, evento, aparelho) DO UPDATE SET total = uso_contagem.total + 1`;

async function registrar(evento, aparelho) {
  if (!EVENTO.test(evento || '') || !APARELHOS.includes(aparelho)) return false;
  try {
    await executar({ texto: SOMAR, valores: [evento, aparelho] });
  } catch (e) {
    if (e.code !== '42P01') throw e;          // tabela ainda não existe: cria e tenta de novo
    await executar({ texto: CRIAR });
    await executar({ texto: SOMAR, valores: [evento, aparelho] });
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
      COALESCE(SUM(total) FILTER (WHERE dia > ${hoje} - 30), 0)::int                  AS mes,
      COALESCE(SUM(total), 0)::int                                                    AS tudo,
      COALESCE(SUM(total) FILTER (WHERE dia > ${hoje} - 30 AND aparelho = 'celular'), 0)::int AS celular,
      MIN(dia)                                                                        AS desde
    FROM uso_contagem WHERE evento = 'visita'` });
  const porDia = await executar({ texto: `
    SELECT to_char(d::date, 'YYYY-MM-DD') AS dia, COALESCE(SUM(u.total), 0)::int AS total
    FROM generate_series(${hoje} - 29, ${hoje}, interval '1 day') AS d
    LEFT JOIN uso_contagem u ON u.dia = d::date AND u.evento = 'visita'
    GROUP BY d ORDER BY d` });
  const mapa = await executar({ texto: `
    SELECT EXTRACT(ISODOW FROM dia)::int AS dia_semana, hora, SUM(total)::int AS total
    FROM uso_contagem
    WHERE evento = 'visita' AND dia > ${hoje} - 30
    GROUP BY 1, 2` });
  const eventos = await executar({ texto: `
    SELECT evento, SUM(total)::int AS total
    FROM uso_contagem
    WHERE evento <> 'visita' AND dia > ${hoje} - 30
    GROUP BY evento ORDER BY total DESC` });
  return { totais, porDia, mapa, eventos };
}

module.exports = { registrar, resumo };
