-- =====================================================================
-- Anexos do pedido de outro curso: logo, calendário acadêmico e consulta
-- de turmas do próximo semestre. O servidor cria a tabela sozinho no
-- primeiro uso; este script é para criar antes, se preferir.
-- Pode rodar mais de uma vez.
-- =====================================================================
CREATE TABLE IF NOT EXISTS sugestao_arquivo (
    id          INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    sugestao_id INT NOT NULL REFERENCES sugestao(id) ON DELETE CASCADE,
    tipo        VARCHAR(20) NOT NULL CHECK (tipo IN ('LOGO', 'CALENDARIO', 'TURMAS')),
    nome        VARCHAR(120) NOT NULL,
    mime        VARCHAR(60) NOT NULL,
    tamanho     INT NOT NULL,
    dados       BYTEA NOT NULL,
    criado_em   TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ix_sugestao_arquivo_sugestao ON sugestao_arquivo (sugestao_id);
ALTER TABLE sugestao_arquivo ENABLE ROW LEVEL SECURITY;
