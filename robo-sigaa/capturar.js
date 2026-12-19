// =====================================================================
// Robô do SIGAA: roda no computador do Ayron (agendado no Windows).
//
// Entra no SIGAA com o login guardado SÓ neste computador, abre
//   Ensino › Consultar Turmas do Próx. Semestre  (Lista de Solicitações)
//   Ensino › Calendário Acadêmico
// e salva na pasta do Google Drive apenas as tabelas de turmas e de datas
// (nada do cabeçalho da página: sem nome, login ou e-mail).
// O site lê essa pasta toda segunda-feira e atualiza horários e datas.
//
// Configuração: %LOCALAPPDATA%\robo-sigaa\config.json (fora do OneDrive e
// do repositório), criada na primeira execução. Veja o LEIA-ME.md.
// =====================================================================
const fs = require('fs');
const os = require('os');
const path = require('path');

const SIGAA = process.env.ROBO_SIGAA_URL || 'https://sigaa.ufrn.br/sigaa';
const PASTA_CONFIG = process.env.ROBO_CONFIG_DIR
  || path.join(process.env.LOCALAPPDATA || path.join(os.homedir(), '.config'), 'robo-sigaa');
const ARQ_CONFIG = path.join(PASTA_CONFIG, 'config.json');
const ARQ_LOG = path.join(PASTA_CONFIG, 'robo.log');
const ACAO_SOLICITACOES = 'form_menu_discente_discente_menu:A]#{ solicitacaoTurma.iniciarListaSolicitacoesCursoPortalDiscente }';
const ACAO_CALENDARIO = 'form_menu_discente_discente_menu:A]#{calendario.iniciarBusca}';

function log(msg) {
  const linha = `${new Date().toLocaleString('pt-BR')}  ${msg}`;
  console.log(linha);
  try { fs.mkdirSync(PASTA_CONFIG, { recursive: true }); fs.appendFileSync(ARQ_LOG, linha + '\n'); } catch { /* sem log em arquivo */ }
}

function lerConfig() {
  if (!fs.existsSync(ARQ_CONFIG)) {
    fs.mkdirSync(PASTA_CONFIG, { recursive: true });
    fs.writeFileSync(ARQ_CONFIG, JSON.stringify({
      usuario: '',
      senha: '',
      pastaDrive: 'G:\\Meu Drive\\robo-sigaa',
    }, null, 2));
    throw new Error(`Criei ${ARQ_CONFIG}. Abra esse arquivo, preencha usuario, senha e pastaDrive, e rode de novo.`);
  }
  const c = JSON.parse(fs.readFileSync(ARQ_CONFIG, 'utf8'));
  if (!c.usuario || !c.senha) throw new Error(`Preencha usuario e senha em ${ARQ_CONFIG}.`);
  if (!c.pastaDrive || !fs.existsSync(c.pastaDrive)) throw new Error(`A pasta do Drive "${c.pastaDrive}" não existe. Confira pastaDrive em ${ARQ_CONFIG}.`);
  return c;
}

const proximo = (per) => { const [a, p] = per.split('.').map(Number); return p >= 2 ? `${a + 1}.1` : `${a}.${p + 1}`; };

function salvar(pasta, nome, tabelaHtml, descricao) {
  const conteudo = `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><title>${descricao}</title></head>
<body>
<!-- salvo pelo robô do SIGAA em ${new Date().toISOString()} -->
${tabelaHtml}
</body></html>
`;
  const final = path.join(pasta, nome);
  const temp = final + '.tmp';
  fs.writeFileSync(temp, conteudo, 'utf8');
  fs.renameSync(temp, final); // troca de uma vez: o Drive nunca sobe um arquivo pela metade
  log(`salvo: ${nome}`);
}

// HTML só da tabela pedida (sem esperar: a página já carregou)
const tabelaDa = (page, seletor) => page.evaluate((sel) => document.querySelector(sel)?.outerHTML || null, seletor).catch(() => null);

// faz uma ação que troca de página e espera a página nova carregar
async function navegar(page, acao) {
  await Promise.all([page.waitForNavigation({ waitUntil: 'domcontentloaded' }), acao()]);
}

// o menu do SIGAA (JSCookMenu) envia o formulário com a ação escolhida
async function abrirDoMenu(page, acao, textoMenu) {
  await page.goto(`${SIGAA}/verPortalDiscente.do`, { waitUntil: 'domcontentloaded' });
  const temMenu = await page.evaluate(() => !!document.forms.form_menu_discente?.jscook_action).catch(() => false);
  if (temMenu) {
    await navegar(page, () => page.evaluate((a) => {
      const f = document.forms.form_menu_discente;
      f.jscook_action.value = a;
      f.submit();
    }, acao));
    return;
  }
  // plano B: pelo próprio menu
  await page.getByText('Ensino', { exact: true }).first().hover();
  await navegar(page, () => page.getByText(textoMenu, { exact: true }).first().click());
}

// guarda o que a tela mostrou quando algo dá errado (print e mensagens da página,
// nunca o que foi digitado), para entender o problema
async function guardarFalha(page, nome) {
  try {
    await page.screenshot({ path: path.join(PASTA_CONFIG, `${nome}.png`), fullPage: true });
    const info = await page.evaluate(() => ({
      endereco: location.href.split('?')[0],
      titulo: document.title,
      mensagens: [...document.querySelectorAll('.erros, #msgErro, .alert, .error, .erro, .warning, .info, ul.erros li')]
        .map((e) => e.innerText.trim()).filter(Boolean).slice(0, 5),
      formularios: [...document.forms].map((f) => ({
        acao: (f.getAttribute('action') || '').split('?')[0],
        campos: [...f.elements].map((e) => `${e.tagName.toLowerCase()}${e.type ? ':' + e.type : ''}${e.name ? ' ' + e.name : ''}`).slice(0, 15),
      })),
    }));
    fs.writeFileSync(path.join(PASTA_CONFIG, `${nome}.txt`), JSON.stringify(info, null, 2));
    log(`detalhes salvos em ${path.join(PASTA_CONFIG, nome)}.png e .txt`);
  } catch { /* sem detalhes */ }
}

async function entrar(page, cfg) {
  await page.goto(`${SIGAA}/verTelaLogin.do`, { waitUntil: 'domcontentloaded' });
  const senha = page.locator('input[type="password"]:visible').first();
  if (!(await senha.count())) return; // já está dentro
  // o campo de login é o do MESMO formulário da senha (a página pode ter outros campos de texto)
  const form = page.locator('form', { has: page.locator('input[type="password"]') }).first();
  let usuario = form.locator('input[name="user.login"]');
  if (!(await usuario.count())) usuario = form.locator('input[type="text"], input[type="email"], input:not([type])');
  await usuario.first().fill(cfg.usuario);
  await senha.fill(cfg.senha);
  // envia pelo próprio formulário (um aviso de cookies na frente não atrapalha)
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded' }).catch(() => {}),
    senha.evaluate((campo) => {
      const f = campo.form;
      const botao = f.querySelector('input[type="submit"], button[type="submit"], button:not([type])');
      if (botao) botao.click(); else f.submit();
    }),
  ]);
  await page.waitForTimeout(1500);
  // só conta campo de senha VISÍVEL: telas de aviso têm um escondido (janela de declaração)
  if (await page.locator('input[type="password"]:visible').count()) {
    await guardarFalha(page, 'falha-login');
    // não tenta de novo: várias tentativas erradas podem bloquear o login
    throw new Error('O SIGAA não aceitou o login (o robô não tenta de novo). Veja falha-login.png na pasta do config.');
  }
  log('login ok');
  await passarAvisos(page);
}

// depois de entrar, o SIGAA pode mostrar avisos (ex.: consolidação de turmas) com "Continuar >>"
async function passarAvisos(page) {
  for (let i = 0; i < 5 && /telaAviso/i.test(page.url()); i++) {
    const continuar = page.locator('input[type="submit"][value*="Continuar"], a:has-text("Continuar")').first();
    if (!(await continuar.count())) break;
    await navegar(page, () => continuar.evaluate((b) => b.click()));
    log('aviso do SIGAA: continuar');
  }
}

// "Semestre atual: 2026.2", no topo do portal do discente
async function semestreAtual(page) {
  await page.goto(`${SIGAA}/verPortalDiscente.do`, { waitUntil: 'domcontentloaded' });
  const texto = await page.evaluate(() => document.querySelector('.periodo-atual')?.textContent || '').catch(() => '');
  const m = /(20\d{2})\s*[.\/-]\s*([1-4])/.exec(texto);
  return m ? `${m[1]}.${m[2]}` : null;
}

async function capturarSolicitacoes(page, pasta) {
  await abrirDoMenu(page, ACAO_SOLICITACOES, 'Consultar Turmas do Próx. Semestre');
  const lerTabela = () => tabelaDa(page, 'table.listagem');
  const ano = page.locator('input[name$=":ano"]').first();
  const periodo = page.locator('input[name$=":periodo"]').first();
  if (!(await ano.count())) throw new Error('A tela "Consultar Turmas do Próx. Semestre" mudou: não achei o campo de ano.');
  const inicial = `${await ano.inputValue()}.${await periodo.inputValue()}`;
  for (const per of [inicial, proximo(inicial)]) {
    const [a, p] = per.split('.');
    if (`${await ano.inputValue()}.${await periodo.inputValue()}` !== per) {
      await ano.fill(a);
      await periodo.fill(p);
      await navegar(page, () => page.locator('input[type="submit"][value*="Filtrar"]').first().click());
    }
    const tabela = await lerTabela();
    const linhas = tabela ? (tabela.match(/[A-Z]{3}\d{4}/g) || []).length : 0;
    if (!linhas) { log(`solicitações ${per}: nenhuma turma ainda`); continue; }
    salvar(pasta, `solicitacoes-${per}.html`, tabela, `Lista de Solicitações ${per}`);
  }
  return [inicial, proximo(inicial)];
}

async function capturarCalendario(page, pasta, periodos) {
  for (const per of periodos) {
    await abrirDoMenu(page, ACAO_CALENDARIO, 'Calendário Acadêmico');
    if (process.env.ROBO_DIAGNOSTICO) await guardarFalha(page, `tela-calendario-${per}`);
    const [a, p] = per.split('.');
    // a tela é uma "Lista de Calendários": clica na lupa do CALENDÁRIO GERAL do semestre
    const naLista = await page.evaluate((alvo) => {
      const linhas = [...document.querySelectorAll('tr')];
      const titulo = new RegExp(`Calend[aá]rio\\s+${alvo.replace('.', '\\.')}(?!\\d)`, 'i');
      const i = linhas.findIndex((l) => titulo.test(l.textContent));
      if (i < 0) return 'sem-semestre';
      for (let j = i + 1; j < linhas.length && !/Calend[aá]rio\s+\d{4}\.\d/i.test(linhas[j].textContent); j++) {
        if (/CALEND[AÁ]RIO GERAL/i.test(linhas[j].textContent)) {
          const link = linhas[j].querySelector('a');
          if (link) { setTimeout(() => link.click(), 0); return 'clicou'; }
        }
      }
      return 'sem-lupa';
    }, per).catch(() => 'erro');
    if (naLista === 'clicou') await page.waitForNavigation({ waitUntil: 'domcontentloaded' }).catch(() => {});
    else if (naLista === 'sem-semestre' && await page.locator('text=/Lista de Calend/i').count()) {
      log(`calendário ${per}: ainda não está na lista do SIGAA`);
      continue;
    }
    // em outra versão do SIGAA a tela pode pedir o ano e o período
    const campoAno = page.locator('input[type="text"][name*="ano" i], input[type="text"][id*="ano" i]').first();
    if (await campoAno.count()) {
      await campoAno.fill(a);
      const campoPer = page.locator('input[type="text"][name*="periodo" i], select[name*="periodo" i], input[type="text"][name*="semestre" i]').first();
      if (await campoPer.count()) {
        if ((await campoPer.evaluate((e) => e.tagName)) === 'SELECT') await campoPer.selectOption(p);
        else await campoPer.fill(p);
      }
      const botao = page.locator('input[type="submit"]:not([value*="Cancelar"]):not([value*="Voltar"])').first();
      if (await botao.count()) await navegar(page, () => botao.click());
    }
    const tabela = await tabelaDa(page, 'table.visualizacao');
    const mostrado = tabela && (/(20\d{2})\s*\/\s*([1-4])/.exec(tabela.replace(/<[^>]+>/g, ' ')) || []).slice(1).join('.');
    if (!tabela || mostrado !== per) {
      log(`calendário ${per}: a tela mostrou ${mostrado || 'outra coisa'}, não salvei`);
      await guardarFalha(page, `falha-calendario-${per}`);
      continue;
    }
    salvar(pasta, `calendario-${per}.html`, tabela, `Calendário Acadêmico ${per}`);
  }
}

async function main() {
  const cfg = lerConfig();
  let chromium;
  try { ({ chromium } = require('playwright-core')); } catch {
    throw new Error('Falta instalar o robô: abra esta pasta no terminal e rode "npm install".');
  }
  const navegador = await chromium.launch(process.env.ROBO_EXECUTAVEL
    ? { executablePath: process.env.ROBO_EXECUTAVEL, headless: true }
    : { channel: 'msedge', headless: true });
  const page = await navegador.newPage();
  page.setDefaultTimeout(30000);
  try {
    await entrar(page, cfg);
    const atual = await semestreAtual(page);
    if (atual) log(`semestre atual no SIGAA: ${atual}`);
    const periodos = await capturarSolicitacoes(page, cfg.pastaDrive);
    // calendário: o semestre em andamento, o próximo (o da matrícula) e o seguinte
    const doCalendario = [...new Set([atual, ...periodos].filter(Boolean))].sort();
    await capturarCalendario(page, cfg.pastaDrive, doCalendario);
    log('pronto');
  } catch (e) {
    if (!/login/.test(e.message)) await guardarFalha(page, 'falha');
    throw e;
  } finally {
    await page.goto(`${SIGAA}/logar.do?dispatch=logOff`).catch(() => {});
    await navegador.close();
  }
}

main().catch((e) => {
  log(`ERRO: ${e.message}`);
  process.exitCode = 1;
});
