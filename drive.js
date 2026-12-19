// =====================================================================
// Leitura da pasta do Google Drive onde o robô do computador do Ayron
// deixa a página salva da Lista de Solicitações do SIGAA.
//
// Usa uma conta de serviço do Google (só leitura). A pasta é compartilhada
// com o e-mail dessa conta, como "Leitor". Sem pacote extra: o token é
// pedido com um JWT assinado pelo crypto do próprio Node.
//
// Variáveis de ambiente:
//   GOOGLE_CONTA_SERVICO  conteúdo do arquivo .json da conta de serviço
//                         (inteiro, ou em base64)
//   DRIVE_PASTA_ID        id da pasta (o trecho depois de /folders/ no link)
// =====================================================================
const crypto = require('crypto');

const ESCOPO = 'https://www.googleapis.com/auth/drive.readonly';
const API = process.env.DRIVE_API_URL || 'https://www.googleapis.com/drive/v3';
const URL_TOKEN = process.env.GOOGLE_TOKEN_URL || 'https://oauth2.googleapis.com/token';
const TAMANHO_MAXIMO = 5 * 1024 * 1024; // uma página salva tem bem menos que isso

function contaDeServico() {
  const bruto = (process.env.GOOGLE_CONTA_SERVICO || '').trim();
  if (!bruto) return null;
  let texto = bruto;
  if (!bruto.startsWith('{')) {
    try { texto = Buffer.from(bruto, 'base64').toString('utf8'); } catch { return null; }
  }
  try {
    const c = JSON.parse(texto);
    if (!c.client_email || !c.private_key) return null;
    return { email: c.client_email, chave: c.private_key.replace(/\\n/g, '\n') };
  } catch {
    return null;
  }
}

const pastaId = () => (process.env.DRIVE_PASTA_ID || '').trim();
const configurado = () => !!(contaDeServico() && /^[\w-]{10,}$/.test(pastaId()));

const b64url = (x) => Buffer.from(x).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');

let tokenGuardado = null;
async function token() {
  if (tokenGuardado && tokenGuardado.vence > Date.now() + 60_000) return tokenGuardado.valor;
  const conta = contaDeServico();
  if (!conta) throw new Error('conta de serviço do Google não configurada');
  const agora = Math.floor(Date.now() / 1000);
  const corpo = `${b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))}.${b64url(JSON.stringify({
    iss: conta.email, scope: ESCOPO, aud: 'https://oauth2.googleapis.com/token', iat: agora, exp: agora + 3600,
  }))}`;
  const assinatura = crypto.createSign('RSA-SHA256').update(corpo).sign(conta.chave);
  const resp = await fetch(URL_TOKEN, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${corpo}.${b64url(assinatura)}` }),
    signal: AbortSignal.timeout(15000),
  });
  const dados = await resp.json().catch(() => ({}));
  if (!resp.ok || !dados.access_token) throw new Error(`o Google recusou a conta de serviço (${dados.error || resp.status})`);
  tokenGuardado = { valor: dados.access_token, vence: Date.now() + (dados.expires_in || 3600) * 1000 };
  return tokenGuardado.valor;
}

async function pedir(caminho, params) {
  const url = `${API}${caminho}?${new URLSearchParams({ supportsAllDrives: 'true', ...params })}`;
  const resp = await fetch(url, { headers: { Authorization: `Bearer ${await token()}` }, signal: AbortSignal.timeout(20000) });
  if (!resp.ok) {
    const erro = await resp.json().catch(() => ({}));
    const motivo = erro.error?.message || resp.status;
    if (resp.status === 404) throw new Error('não achei a pasta do Drive: confira o DRIVE_PASTA_ID e se ela foi compartilhada com a conta de serviço');
    throw new Error(`o Drive respondeu com erro (${motivo})`);
  }
  return resp;
}

// arquivos .html da pasta, do mais novo para o mais antigo
async function listarPaginas(limite = 20) {
  const q = `'${pastaId()}' in parents and trashed = false and (mimeType = 'text/html' or name contains '.htm')`;
  const resp = await pedir('/files', {
    q, orderBy: 'modifiedTime desc', pageSize: String(limite),
    fields: 'files(id,name,modifiedTime,size)', includeItemsFromAllDrives: 'true',
  });
  return (await resp.json()).files || [];
}

// o SIGAA manda as páginas em ISO-8859-1; o navegador às vezes salva em UTF-8
function decodificar(buffer) {
  const inicio = buffer.subarray(0, 4096).toString('latin1');
  const declarado = /charset\s*=\s*["']?([\w-]+)/i.exec(inicio)?.[1]?.toLowerCase();
  const utf8 = buffer.toString('utf8');
  if (declarado && /8859|latin|1252/.test(declarado) && utf8.includes('\uFFFD')) return buffer.toString('latin1');
  return utf8.includes('\uFFFD') ? buffer.toString('latin1') : utf8;
}

async function baixar(arquivo) {
  if (Number(arquivo.size) > TAMANHO_MAXIMO) throw new Error(`o arquivo ${arquivo.name} é grande demais`);
  const resp = await pedir(`/files/${encodeURIComponent(arquivo.id)}`, { alt: 'media' });
  return decodificar(Buffer.from(await resp.arrayBuffer()));
}

module.exports = { configurado, listarPaginas, baixar, _teste: { decodificar, contaDeServico } };
