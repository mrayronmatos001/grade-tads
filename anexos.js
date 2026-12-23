// =====================================================================
// Anexos do pedido de outro curso (tela inicial, "+"): logo do curso,
// calendário acadêmico e resultado da consulta de turmas do próximo
// semestre. Ficam no banco, ligados ao pedido (apagados junto com ele,
// inclusive pela limpeza de 12 meses), e só o /admin consegue baixar.
// =====================================================================
const { executar } = require('./db');

const KB = 1024;
// limites pensados no teto de ~4,5 MB por requisição da Vercel (base64 cresce ~33%)
const TIPOS = {
  LOGO: { campo: 'logo', rotulo: 'Logo do curso', max: 300 * KB, aceita: ['png', 'jpeg', 'webp', 'svg'] },
  CALENDARIO: { campo: 'calendario', rotulo: 'Calendário acadêmico', max: 1200 * KB, aceita: ['pdf', 'html', 'png', 'jpeg', 'webp'] },
  TURMAS: { campo: 'turmas', rotulo: 'Consulta de turmas do próximo semestre', max: 1200 * KB, aceita: ['pdf', 'html', 'png', 'jpeg', 'webp'] },
};
const MIME = {
  pdf: 'application/pdf', html: 'text/html; charset=utf-8', png: 'image/png',
  jpeg: 'image/jpeg', webp: 'image/webp', svg: 'image/svg+xml',
};
const EXTENSAO = { pdf: 'pdf', html: 'html', png: 'png', jpeg: 'jpg', webp: 'webp', svg: 'svg' };

// o tipo vem do conteúdo do arquivo, não do nome nem do que o navegador disse
function formatoDe(buf) {
  if (buf.subarray(0, 5).toString('latin1') === '%PDF-') return 'pdf';
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpeg';
  if (buf.subarray(0, 4).toString('latin1') === 'RIFF' && buf.subarray(8, 12).toString('latin1') === 'WEBP') return 'webp';
  const inicio = buf.subarray(0, 2048).toString('utf8').replace(/^\uFEFF/, '').trimStart().toLowerCase();
  if (/^(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)*<svg[\s>]/.test(inicio)) return 'svg';
  if (/^<!doctype html|^<html[\s>]|^<table[\s>]|^<meta[\s>]/.test(inicio)) return 'html';
  return null;
}

// recebe { logo: {nome, dados(base64)}, calendario: ..., turmas: ... } e devolve a lista validada
function validar(entrada) {
  const arquivos = [];
  if (!entrada || typeof entrada !== 'object') return { arquivos };
  for (const [tipo, regra] of Object.entries(TIPOS)) {
    const a = entrada[regra.campo];
    if (!a) continue;
    if (typeof a.dados !== 'string' || a.dados.length > Math.ceil(regra.max * 1.4)) {
      return { erro: `${regra.rotulo}: o arquivo passa de ${Math.round(regra.max / KB)} KB.` };
    }
    const buf = Buffer.from(a.dados, 'base64');
    if (!buf.length) continue;
    if (buf.length > regra.max) return { erro: `${regra.rotulo}: o arquivo passa de ${Math.round(regra.max / KB)} KB.` };
    const formato = formatoDe(buf);
    if (!formato || !regra.aceita.includes(formato)) {
      const lista = regra.aceita.map((f) => EXTENSAO[f].toUpperCase()).join(', ');
      return { erro: `${regra.rotulo}: envie um arquivo ${lista}.` };
    }
    const base = String(a.nome || regra.campo).replace(/\.[^.]*$/, '').replace(/[^\p{L}\p{N} _.-]+/gu, '').trim().slice(0, 100) || regra.campo;
    arquivos.push({ tipo, nome: `${base}.${EXTENSAO[formato]}`, mime: MIME[formato], formato, dados: buf });
  }
  return { arquivos };
}

let tabelaPronta = null;
function garantirTabela() {
  tabelaPronta ||= executar({
    texto: `CREATE TABLE IF NOT EXISTS sugestao_arquivo (
        id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        sugestao_id INT NOT NULL REFERENCES sugestao(id) ON DELETE CASCADE,
        tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('LOGO', 'CALENDARIO', 'TURMAS')),
        nome VARCHAR(120) NOT NULL,
        mime VARCHAR(60) NOT NULL,
        tamanho INT NOT NULL,
        dados BYTEA NOT NULL,
        criado_em TIMESTAMPTZ NOT NULL DEFAULT now());
      CREATE INDEX IF NOT EXISTS ix_sugestao_arquivo_sugestao ON sugestao_arquivo (sugestao_id);
      ALTER TABLE sugestao_arquivo ENABLE ROW LEVEL SECURITY;`,
  }).catch((e) => { tabelaPronta = null; throw e; });
  return tabelaPronta;
}

async function gravar(sugestaoId, arquivos) {
  if (!arquivos.length) return;
  await garantirTabela();
  for (const a of arquivos) {
    await executar({
      texto: 'INSERT INTO sugestao_arquivo (sugestao_id, tipo, nome, mime, tamanho, dados) VALUES ($1, $2, $3, $4, $5, $6)',
      valores: [sugestaoId, a.tipo, a.nome, a.mime, a.dados.length, a.dados],
    });
  }
}

// lista dos anexos (sem o conteúdo) de vários pedidos de uma vez
async function listar(ids) {
  if (!ids.length) return {};
  try {
    await garantirTabela();
    const linhas = await executar({
      texto: 'SELECT id, sugestao_id, tipo, nome, mime, tamanho FROM sugestao_arquivo WHERE sugestao_id = ANY($1::int[]) ORDER BY id',
      valores: [ids],
    });
    const porPedido = {};
    linhas.forEach((l) => (porPedido[l.sugestao_id] ||= []).push({ id: l.id, tipo: l.tipo, rotulo: TIPOS[l.tipo]?.rotulo || l.tipo, nome: l.nome, mime: l.mime, tamanho: l.tamanho }));
    return porPedido;
  } catch {
    return {};
  }
}

// entrega um anexo ao /admin. Nada roda na origem do site: imagens vêm com
// CSP "sandbox" (um SVG aberto direto não executa script) e PDF/HTML só baixam.
async function enviar(res, sugestaoId, arquivoId) {
  await garantirTabela();
  const [a] = await executar({
    texto: 'SELECT nome, mime, dados FROM sugestao_arquivo WHERE id = $1 AND sugestao_id = $2',
    valores: [arquivoId, sugestaoId],
  });
  if (!a) return res.status(404).json({ erro: 'Arquivo não encontrado.' });
  const imagem = /^image\/(png|jpeg|webp|svg\+xml)$/.test(a.mime);
  res.set({
    'Content-Type': a.mime,
    'Content-Disposition': `${imagem ? 'inline' : 'attachment'}; filename*=UTF-8''${encodeURIComponent(a.nome)}`,
    'Content-Security-Policy': "sandbox; default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'",
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'private, no-store',
  });
  res.send(a.dados);
}

module.exports = { validar, gravar, listar, enviar, TIPOS, _teste: { formatoDe } };
