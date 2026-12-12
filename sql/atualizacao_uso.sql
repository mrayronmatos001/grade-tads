-- =====================================================================
-- Atualização: contagem de uso do site (anônima)
-- Rode UMA vez no banco que já existe (Supabase: SQL Editor > Run).
-- O servidor também cria a tabela sozinho no primeiro acesso, se faltar.
--
-- Só guarda contadores agregados por dia, hora, evento e tipo de
-- aparelho: nada de IP, cookie, identificador ou dado pessoal.
-- =====================================================================

CREATE TABLE IF NOT EXISTS uso_contagem (
    dia       DATE         NOT NULL,
    hora      SMALLINT     NOT NULL,
    evento    VARCHAR(80)  NOT NULL,
    aparelho  VARCHAR(12)  NOT NULL,
    total     INTEGER      NOT NULL DEFAULT 0,

    CONSTRAINT pk_uso_contagem PRIMARY KEY (dia, hora, evento, aparelho),
    CONSTRAINT ck_uso_hora     CHECK (hora BETWEEN 0 AND 23),
    CONSTRAINT ck_uso_aparelho CHECK (aparelho IN ('celular', 'computador'))
);

-- quem criou a tabela na versão 2.20.0 (coluna mais curta)
ALTER TABLE uso_contagem ALTER COLUMN evento TYPE VARCHAR(80);

-- A API pública do Supabase não lê nem grava esta tabela;
-- só o servidor do site, que se conecta direto ao PostgreSQL.
ALTER TABLE uso_contagem ENABLE ROW LEVEL SECURITY;

-- Conferência
SELECT COUNT(*) AS linhas FROM uso_contagem;
