-- =====================================================================
-- Atualização: conferência semanal com o SIGAA (versão 2.45.0)
-- Rode UMA vez no banco que já existe (Supabase: SQL Editor > Run).
-- O servidor também cria as tabelas sozinho na primeira consulta, se faltarem.
--
-- sigaa_consulta: registro de cada consulta (painel do administrador).
-- sigaa_dados: horários das turmas e datas do calendário atualizados pela
--   consulta; o site junta com public/planejamento.js (o banco prevalece).
--   Chaves: 'ofertas:2027.1', 'calendario:2027.1', ...
-- =====================================================================

CREATE TABLE IF NOT EXISTS sigaa_consulta (
    id           SERIAL       PRIMARY KEY,
    executada_em TIMESTAMPTZ  NOT NULL DEFAULT now(),
    origem       VARCHAR(12)  NOT NULL,     -- 'agendada' (Vercel) ou 'manual' (painel)
    situacao     VARCHAR(12)  NOT NULL,     -- 'igual', 'atualizado' ou 'erro'
    resumo       TEXT         NOT NULL,
    detalhes     JSONB        NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE IF NOT EXISTS sigaa_dados (
    chave         VARCHAR(40)  PRIMARY KEY,
    dados         JSONB        NOT NULL,
    atualizado_em TIMESTAMPTZ  NOT NULL DEFAULT now()
);

-- A API pública do Supabase não lê nem grava estas tabelas;
-- só o servidor do site, que se conecta direto ao PostgreSQL.
ALTER TABLE sigaa_consulta ENABLE ROW LEVEL SECURITY;
ALTER TABLE sigaa_dados ENABLE ROW LEVEL SECURITY;

-- Para voltar aos horários de public/planejamento.js:  DELETE FROM sigaa_dados;
SELECT COUNT(*) AS consultas FROM sigaa_consulta;
