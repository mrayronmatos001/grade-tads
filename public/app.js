// =====================================================================
// Sistema de Acompanhamento de Trajetória Acadêmica (Grade TADS): a pergunta é uma frase com lacunas; a resposta é uma
// corrida entre os bancos, seguida da tabela de cada um.
// =====================================================================

// Como cada consulta aparece como frase. Strings são texto; {campo} vira lacuna.
const FRASES = {
  buscar:        ['Mostre as disciplinas com código contendo', '{codigo}', 'e nome contendo', '{nome}', '{estrutura}', '.'],
  prerequisitos: ['O que preciso ter cursado para fazer', '{codigo}', 'na grade', '{estrutura}', '?'],
  libera:        ['Quais disciplinas', '{codigo}', 'libera', '{estrutura}', '?'],
  grade:         ['Mostre a grade', '{estrutura}', 'com', '{filtro}', '.'],
  disponiveis:   ['Já cursei as disciplinas marcadas abaixo, da grade', '{estrutura}', '. O que posso cursar agora?'],
};
const ROTULOS_CURTOS = {
  buscar: 'Buscar', prerequisitos: 'Pré-requisitos', libera: 'O que libera',
  grade: 'Grade e horas', disponiveis: 'O que posso cursar',
  complementares: 'Complementares', sugestoes: 'Sugestões',
};
// nomes da barra de navegação do celular
const ROTULOS_BARRA = {
  buscar: 'Buscar', prerequisitos: 'Requisitos', libera: 'Libera',
  grade: 'Grade e horas', disponiveis: 'Cursar', complementares: 'Horas', sugestoes: 'Sugerir',
};
const ICONES = {
  buscar: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  prerequisitos: '<circle cx="5" cy="5" r="2.2"/><circle cx="5" cy="19" r="2.2"/><circle cx="19" cy="12" r="2.6"/><path d="M7 6.2c4 1 5.5 3.6 9.4 5.2M7 17.8c4-1 5.5-3.6 9.4-5.2"/>',
  libera: '<circle cx="5" cy="12" r="2.6"/><circle cx="19" cy="5" r="2.2"/><circle cx="19" cy="19" r="2.2"/><path d="M7.6 11.4c4-1.6 5.4-4.2 9.2-5.2M7.6 12.6c4 1.6 5.4 4.2 9.2 5.2"/>',
  grade: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><circle cx="17" cy="17" r="4"/><path d="M17 15.2V17l1.3 1"/>',
  disponiveis: '<circle cx="12" cy="12" r="8.5"/><path d="m8.2 12.3 2.6 2.6 5-5.4"/>',
  complementares: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  sugestoes: '<path d="M4.5 5.5h15a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H10l-4.5 3.5v-3.5h-1a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1z"/><path d="M8 10h8M8 13h5"/>',
};
// Buscar saiu do menu (dá para procurar nas próprias frases) e "O que libera"
// virou um modo da aba de pré-requisitos; as horas complementares ficam na grade
const ABAS_FORA_DO_MENU = new Set(['buscar', 'libera']);
const abaDe = (tipo) => (tipo === 'libera' ? 'prerequisitos' : tipo);
let modoCadeia = 'prerequisitos';
const htmlAba = (id, titulo, selecionada, extra = '') => `
  <button type="button" class="tipo ${extra}" role="tab" data-tipo="${id}" title="${esc(titulo)}" aria-selected="${selecionada}">
    <svg class="tipo-icone" viewBox="0 0 24 24" aria-hidden="true">${ICONES[id] || ''}</svg>
    <span class="tipo-longo">${esc(ROTULOS_CURTOS[id] || titulo)}</span>
    <span class="tipo-curto" aria-hidden="true">${esc(ROTULOS_BARRA[id] || titulo)}</span>
  </button>`;

let consultas = [];
let opcoes = { estruturas: [], componentes: {}, optativas: {} };
let ancoraPendente = null;   // rola até esta seção quando a resposta chegar
let tipoAtual = 'prerequisitos';
let ultimoContexto = {};

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// "PROGRAMACAO ORIENTADA A OBJETOS" -> "Programacao Orientada a Objetos"
const PEQUENAS = new Set(['de', 'da', 'do', 'das', 'dos', 'e', 'a', 'à', 'às', 'ao', 'aos', 'o', 'em', 'nas', 'nos', 'na', 'no', 'para', 'com', 'por']);
function bonito(texto) {
  const t = String(texto ?? '');
  // nome que já vem com maiúsculas e minúsculas (as grades novas) fica como está
  if (/[a-zà-ú]/.test(t) && /[A-ZÀ-Ú]/.test(t)) return t;
  const palavras = t.split(' ');
  return palavras.map((original, i) => {
    const p = original.toLowerCase();
    if (i > 0 && /^(i|ii|iii|iv|v|vi|vii|viii|ix|x|xi|xii)$/.test(p)) return p.toUpperCase();
    if (p === 'ti') return 'TI';
    if (i > 0 && PEQUENAS.has(p)) return p;
    return p.charAt(0).toUpperCase() + p.slice(1);
  }).join(' ');
}
const anoDa = (estrutura) => estrutura.replace(/\D/g, '') || estrutura;

// ---------------------------------------------------------------------
// ---------------------------------------------------------------------
// Tema: claro, escuro ou o do sistema (a escolha fica salva no navegador)
// ---------------------------------------------------------------------
function aplicarTema(tema, animar = false) {
  const trocar = () => {
    if (tema === 'claro' || tema === 'escuro') document.documentElement.dataset.tema = tema;
    else delete document.documentElement.dataset.tema;
  };
  const raiz = document.documentElement;
  if (!animar || semAnimacao()) { trocar(); marcarBotaoTema(tema); posicionarPilulaTema(); }
  else if (document.startViewTransition) {
    // uma transição só, no mesmo tempo e na mesma curva: a tela inteira muda
    // de cor enquanto o fundo do botão escolhido desliza até a nova opção
    raiz.classList.add('trocando-tema');
    const t = document.startViewTransition(() => {
      trocar();
      marcarBotaoTema(tema);
      posicionarPilulaTema();
    });
    t.finished.finally(() => raiz.classList.remove('trocando-tema'));
  } else {
    // navegadores sem essa transição: as cores deslizam por CSS
    raiz.classList.add('tema-suave');
    trocar();
    marcarBotaoTema(tema);
    posicionarPilulaTema();
    clearTimeout(aplicarTema.espera);
    aplicarTema.espera = setTimeout(() => raiz.classList.remove('tema-suave'), 520);
  }
  try {
    if (tema === 'claro' || tema === 'escuro') localStorage.setItem('tema', tema);
    else localStorage.removeItem('tema');
  } catch { /* navegador sem armazenamento: o tema vale só nesta visita */ }
}
function marcarBotaoTema(tema) {
  document.querySelectorAll('.temas button').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.tema === tema)));
}

let posicionarPilulaTema = () => {};
function prepararTemas() {
  let atual = 'sistema';
  try { atual = localStorage.getItem('tema') || 'sistema'; } catch { /* ignora */ }
  aplicarTema(atual);
  const grupo = document.querySelector('.temas');
  // o botão escolhido tem um fundo que desliza (na troca, ele anda enquanto as cores mudam)
  if (grupo) {
    const pilula = document.createElement('span');
    pilula.className = 'temas-pilula';
    pilula.setAttribute('aria-hidden', 'true');
    grupo.prepend(pilula);
    const posicionar = () => {
      const b = grupo.querySelector('button[aria-checked="true"]');
      if (!b) return;
      Object.assign(pilula.style, { width: `${b.offsetWidth}px`, height: `${b.offsetHeight}px`, transform: `translate(${b.offsetLeft}px, ${b.offsetTop}px)` });
    };
    posicionarPilulaTema = posicionar;
    posicionar();
    new MutationObserver(posicionar).observe(grupo, { subtree: true, attributeFilter: ['aria-checked'] });
    if ('ResizeObserver' in window) new ResizeObserver(posicionar).observe(grupo);
    document.fonts?.ready.then(posicionar);
  }
  grupo?.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-tema]');
    if (b && b.getAttribute('aria-checked') !== 'true') aplicarTema(b.dataset.tema, true);
  });
  // setas do teclado trocam a opção, como num grupo de rádio
  grupo?.addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    const botoes = [...grupo.querySelectorAll('button')];
    const i = botoes.findIndex((b) => b.getAttribute('aria-checked') === 'true');
    const prox = botoes[(i + (e.key === 'ArrowRight' ? 1 : botoes.length - 1)) % botoes.length];
    aplicarTema(prox.dataset.tema, true);
    prox.focus();
  });
}

// ---------------------------------------------------------------------
// Tela inicial: universidade -> curso. Aparece na primeira visita e ao
// clicar no logotipo ou em "trocar". O "+" pede a página de outro curso.
// ---------------------------------------------------------------------
// o catálogo de cursos e o curso escolhido vêm de public/curso.js
const CATALOGO = window.CATALOGO;
const CURSO = window.CURSO;
const CHAVE_CURSO = 'grade_curso';

function cursoEscolhido() {
  try { return localStorage.getItem(CHAVE_CURSO); } catch { return null; }
}

function abrirInicio(primeiraVez = false) {
  let tela = $('#inicio');
  if (!tela) {
    tela = document.createElement('div');
    tela.id = 'inicio';
    tela.className = 'inicio';
    tela.setAttribute('role', 'dialog');
    tela.setAttribute('aria-modal', 'true');
    tela.setAttribute('aria-labelledby', 'inicioTitulo');
    tela.innerHTML = `
      <div class="inicio-caixa">
        <div class="inicio-topo">
          <span class="inicio-marca" aria-hidden="true">
            <svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="7" height="5" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="5" rx="1.5"/>
              <rect x="3.5" y="15.5" width="7" height="5" rx="1.5"/><rect x="13.5" y="15.5" width="7" height="5" rx="1.5"/>
              <path d="M7 8.5v7M7 12h7.5a2.5 2.5 0 0 1 2.5 2.5v1"/></svg>
          </span>
          <strong>Sistema de Acompanhamento de Trajetória Acadêmica</strong>
          <button type="button" class="inicio-fechar" aria-label="Fechar">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
        </div>
        <div class="inicio-passo" id="inicioPasso"></div>
      </div>`;
    document.body.appendChild(tela);
    tela.querySelector('.inicio-fechar').addEventListener('click', fecharInicio);
    tela.addEventListener('keydown', (e) => { if (e.key === 'Escape' && cursoEscolhido()) fecharInicio(); });
  }
  // na primeira visita é preciso escolher um curso: sem botão de fechar
  tela.querySelector('.inicio-fechar').hidden = primeiraVez || !cursoEscolhido();
  tela.hidden = false;
  document.body.classList.add('com-inicio');
  passoUniversidades();
}

function fecharInicio() {
  const tela = $('#inicio');
  if (!tela) return;
  tela.hidden = true;
  document.body.classList.remove('com-inicio');
}

function mostrarPasso(html, aoMontar) {
  const passo = $('#inicioPasso');
  passo.innerHTML = html;
  aoMontar?.(passo);
  passo.querySelector('h1')?.focus();
  $('#inicio').scrollTop = 0;
}

const htmlVoltar = (rotulo) => `<button type="button" class="inicio-voltar" data-voltar>
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 6-6 6 6 6"/></svg>${rotulo}</button>`;

function passoUniversidades() {
  mostrarPasso(`
    <h1 id="inicioTitulo" tabindex="-1">Escolha sua universidade</h1>
    <p class="inicio-sub">Veja a grade, os pré-requisitos e o que você já pode cursar.</p>
    <div class="inicio-opcoes">
      ${CATALOGO.map((u, i) => `
        <button type="button" class="inicio-opcao" data-universidade="${i}">
          ${u.logo
            ? `<img class="inicio-logo" src="${esc(u.logo)}" alt="${esc(u.sigla)}" width="92" height="46">`
            : `<span class="inicio-sigla">${esc(u.sigla)}</span>`}
          <span class="inicio-texto"><b>${esc(u.nome)}</b><small>${plural(u.cursos.length, 'curso', 'cursos')}</small></span>
          <svg class="inicio-seta" viewBox="0 0 24 24" aria-hidden="true"><path d="m10 6 6 6-6 6"/></svg>
        </button>`).join('')}
      <button type="button" class="inicio-opcao inicio-novo" data-pedido>
        <span class="inicio-sigla">+</span>
        <span class="inicio-texto"><b>Outra universidade</b><small>Peça a grade do seu curso</small></span>
      </button>
    </div>`, (passo) => {
    passo.querySelectorAll('[data-universidade]').forEach((b) =>
      b.addEventListener('click', () => passoCursos(CATALOGO[b.dataset.universidade])));
    passo.querySelector('[data-pedido]').addEventListener('click', () => passoPedido(null));
  });
}

function passoCursos(uni) {
  mostrarPasso(`
    ${htmlVoltar('Universidades')}
    <h1 id="inicioTitulo" tabindex="-1">Cursos da ${esc(uni.sigla)}</h1>
    <p class="inicio-sub">${esc(uni.nome)}</p>
    <div class="inicio-opcoes">
      ${uni.cursos.map((c) => `
        <button type="button" class="inicio-opcao" data-curso="${c.id}">
          ${c.logo
            ? `<span class="inicio-logo-curso"><img src="${esc(c.logo)}" alt="${esc(c.sigla)}" width="46" height="46"></span>`
            : `<span class="inicio-sigla">${esc(c.sigla)}</span>`}
          <span class="inicio-texto"><b>${esc(c.nome)}</b><small>${esc([c.detalhe, c.unidade].filter(Boolean).join(' · '))}</small></span>
          <svg class="inicio-seta" viewBox="0 0 24 24" aria-hidden="true"><path d="m10 6 6 6-6 6"/></svg>
        </button>`).join('')}
      <button type="button" class="inicio-opcao inicio-novo" data-pedido>
        <span class="inicio-sigla">+</span>
        <span class="inicio-texto"><b>Outro curso da ${esc(uni.sigla)}</b><small>Peça a grade do seu curso</small></span>
      </button>
    </div>`, (passo) => {
    passo.querySelector('[data-voltar]').addEventListener('click', passoUniversidades);
    passo.querySelectorAll('[data-curso]').forEach((b) => b.addEventListener('click', () => {
      try { localStorage.setItem(CHAVE_CURSO, b.dataset.curso); } catch { /* sem armazenamento: só fecha */ }
      // outro curso: a página recarrega com a grade, as turmas e as marcações dele
      if (b.dataset.curso !== CURSO.id) { registrarUso(`acao:curso_${b.dataset.curso.replace(/^ufrn-/, '').replace(/[^a-z]/g, '_')}`); location.reload(); return; }
      fecharInicio();
    }));
    passo.querySelector('[data-pedido]').addEventListener('click', () => passoPedido(uni));
  });
}

function passoPedido(uni) {
  mostrarPasso(`
    ${htmlVoltar(uni ? `Cursos da ${esc(uni.sigla)}` : 'Universidades')}
    <h1 id="inicioTitulo" tabindex="-1">Pedir a grade de outro curso</h1>
    <p class="inicio-sub">Para montar a página, precisamos do <b>PPC</b> (projeto pedagógico), da <b>grade curricular com os pré-requisitos</b>,
      da logo do curso, do calendário acadêmico e do resultado da consulta de turmas do próximo semestre. Só o seu nome e o seu e-mail são opcionais.</p>
    <form class="inicio-form" novalidate>
      <div class="sug-linha">
        <label class="sug-campo"><span>Universidade</span>
          <input name="universidade" maxlength="120" required value="${uni ? esc(uni.sigla) : ''}" autocomplete="organization"></label>
        <label class="sug-campo"><span>Curso</span>
          <input name="curso" maxlength="120" required placeholder="Ex.: Engenharia de Software"></label>
      </div>
      <label class="sug-campo"><span>Campus ou unidade</span>
        <input name="campus" maxlength="120" required></label>
      <label class="sug-campo"><span>Link do PPC</span>
        <input name="linkPpc" type="url" maxlength="400" required placeholder="https://"></label>
      <label class="sug-campo"><span>Link da grade com pré-requisitos <em>(ex.: estrutura curricular no SIGAA)</em></span>
        <input name="linkGrade" type="url" maxlength="400" required placeholder="https://"></label>
      <fieldset class="sug-anexos">
        <legend>Arquivos</legend>
        <label class="sug-campo sug-arquivo"><span>Logo do curso <em>PNG, JPG, SVG ou WEBP, até 300 KB</em></span>
          <input name="logo" type="file" required accept="image/png,image/jpeg,image/webp,image/svg+xml,.svg"></label>
        <label class="sug-campo sug-arquivo"><span>Calendário acadêmico <em>PDF, imagem ou página salva do SIGAA, até 1,2 MB</em></span>
          <input name="calendario" type="file" required accept="application/pdf,image/png,image/jpeg,image/webp,text/html,.html,.htm"></label>
        <label class="sug-campo sug-arquivo"><span>Consulta de turmas do próximo semestre <em>PDF, imagem ou página salva do SIGAA (Ctrl+S), até 1,2 MB</em></span>
          <input name="turmas" type="file" required accept="application/pdf,image/png,image/jpeg,image/webp,text/html,.html,.htm"></label>
        <p class="sug-anexos-nota">De página salva do SIGAA, só as tabelas são enviadas: seu nome, login e e-mail do topo da página ficam de fora.</p>
      </fieldset>
      <div class="sug-linha">
        <label class="sug-campo"><span>Seu nome <em>(opcional)</em></span>
          <input name="nome" maxlength="80" autocomplete="name"></label>
        <label class="sug-campo"><span>Seu e-mail <em>(opcional, para avisarmos quando a página ficar pronta)</em></span>
          <input name="email" type="email" maxlength="120" autocomplete="email"></label>
      </div>
      <label class="sug-campo"><span>Observações</span>
        <textarea name="observacao" rows="3" maxlength="800" required></textarea></label>
      <input class="sug-isca" type="text" name="site" tabindex="-1" autocomplete="off" aria-hidden="true">
      <div class="sug-acoes">
        <button type="submit" class="sug-enviar">Enviar pedido</button>
        <p class="sug-status" role="status"></p>
      </div>
    </form>`, (passo) => {
    passo.querySelector('[data-voltar]').addEventListener('click', () => (uni ? passoCursos(uni) : passoUniversidades()));
    passo.querySelector('form').addEventListener('submit', enviarPedido);
  });
}

// anexos do pedido de curso: limites iguais aos do servidor
const ANEXOS_PEDIDO = {
  logo: { rotulo: 'A logo', max: 300 * 1024, tipos: /^image\/(png|jpeg|webp|svg\+xml)$|\.svg$/i },
  calendario: { rotulo: 'O calendário', max: 1200 * 1024, tipos: /^(application\/pdf|image\/(png|jpeg|webp)|text\/html)$|\.html?$/i },
  turmas: { rotulo: 'A consulta de turmas', max: 1200 * 1024, tipos: /^(application\/pdf|image\/(png|jpeg|webp)|text\/html)$|\.html?$/i },
};

// página salva do SIGAA: fica só com as tabelas (o topo tem nome, login e e-mail de quem salvou)
function tabelasDaPagina(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  let tabelas = [...doc.querySelectorAll('table.listagem, table.visualizacao')];
  if (!tabelas.length) tabelas = [...doc.querySelectorAll('table')].filter((t) => !t.closest('table table') && /\b[A-Z]{3}\d{4}\b|\d{2}\/\d{2}\/\d{4}/.test(t.textContent));
  if (!tabelas.length) return null;
  const limpas = tabelas.map((t) => {
    const c = t.cloneNode(true);
    c.querySelectorAll('script, style, input, button, select, textarea, img, iframe, form').forEach((x) => x.remove());
    [c, ...c.querySelectorAll('*')].forEach((el) => [...el.attributes].forEach((a) => {
      if (!['class', 'colspan', 'rowspan'].includes(a.name)) el.removeAttribute(a.name);
    }));
    return c.outerHTML;
  });
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>${esc(doc.title || 'SIGAA')}</title></head><body>\n${limpas.join('\n')}\n</body></html>`;
}

const paraBase64 = (buf) => {
  const bytes = new Uint8Array(buf);
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
};

async function lerAnexosPedido(form) {
  const arquivos = {};
  for (const [campo, regra] of Object.entries(ANEXOS_PEDIDO)) {
    const arquivo = form.elements[campo]?.files?.[0];
    if (!arquivo) continue;
    if (!regra.tipos.test(arquivo.type) && !regra.tipos.test(arquivo.name)) {
      throw Object.assign(new Error(`${regra.rotulo}: esse tipo de arquivo não é aceito.`), { campo });
    }
    let conteudo = await arquivo.arrayBuffer();
    if (/html/i.test(arquivo.type) || /\.html?$/i.test(arquivo.name)) {
      // o SIGAA manda em windows-1252; o navegador às vezes salva em UTF-8
      let texto = new TextDecoder('utf-8').decode(conteudo);
      if (texto.includes('\uFFFD')) texto = new TextDecoder('windows-1252').decode(conteudo);
      const limpo = tabelasDaPagina(texto);
      if (!limpo) throw Object.assign(new Error(`${regra.rotulo}: não achei nenhuma tabela nessa página. Salve a tela de resultado do SIGAA (Ctrl+S).`), { campo });
      conteudo = new TextEncoder().encode(limpo).buffer;
    }
    if (conteudo.byteLength > regra.max) {
      throw Object.assign(new Error(`${regra.rotulo} passa de ${Math.round(regra.max / 1024)} KB.`), { campo });
    }
    arquivos[campo] = { nome: arquivo.name, dados: paraBase64(conteudo) };
  }
  return arquivos;
}

async function enviarPedido(e) {
  e.preventDefault();
  const form = e.currentTarget;
  const status = form.querySelector('.sug-status');
  const botao = form.querySelector('.sug-enviar');
  const dados = Object.fromEntries([...new FormData(form)].filter(([, v]) => typeof v === 'string'));
  status.className = 'sug-status';
  // só nome e e-mail são opcionais
  const OBRIGATORIOS = {
    universidade: 'Informe a universidade.', curso: 'Informe o curso.', campus: 'Informe o campus ou a unidade.',
    linkPpc: 'Informe o link do PPC.', linkGrade: 'Informe o link da grade com pré-requisitos.',
    logo: 'Anexe a logo do curso.', calendario: 'Anexe o calendário acadêmico.', turmas: 'Anexe a consulta de turmas do próximo semestre.',
    observacao: 'Escreva uma observação sobre o pedido.',
  };
  const faltando = Object.keys(OBRIGATORIOS).find((c) => {
    const campo = form.elements[c];
    return campo.type === 'file' ? !campo.files?.length : !(dados[c] || '').trim();
  });
  const linkRuim = !faltando && ['linkPpc', 'linkGrade'].find((c) => !/^https?:\/\/\S+\.\S+/i.test(dados[c].trim()));
  const emailRuim = !faltando && !linkRuim && (dados.email || '').trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dados.email.trim());
  if (faltando || linkRuim || emailRuim) {
    status.classList.add('erro');
    status.textContent = faltando ? OBRIGATORIOS[faltando] : linkRuim ? 'Os links precisam começar com http:// ou https://.' : 'Confira o e-mail, ou deixe o campo em branco.';
    form.elements[faltando || linkRuim || 'email'].focus();
    return;
  }
  try {
    dados.arquivos = await lerAnexosPedido(form);
  } catch (erro) {
    status.classList.add('erro');
    status.textContent = erro.message;
    form.elements[erro.campo]?.focus();
    return;
  }
  botao.disabled = true;
  botao.textContent = 'Enviando…';
  try {
    const r = await fetch('/api/solicitacoes', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dados),
    });
    const corpo = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(corpo.erro || 'Não foi possível enviar agora.');
    mostrarPasso(`
      <h1 id="inicioTitulo" tabindex="-1">Pedido enviado. Obrigado!</h1>
      <p class="inicio-sub">${dados.email.trim() ? `Vamos analisar e avisar em <b>${esc(dados.email.trim())}</b> quando a página ficar pronta.` : 'Vamos analisar e montar a página do curso.'}${corpo.aviso ? ` ${esc(corpo.aviso)}` : ''}</p>
      <div class="inicio-opcoes">
        <button type="button" class="inicio-opcao" data-recomecar>
          <span class="inicio-texto"><b>Voltar ao início</b><small>Ver as universidades e cursos disponíveis</small></span>
          <svg class="inicio-seta" viewBox="0 0 24 24" aria-hidden="true"><path d="m10 6 6 6-6 6"/></svg>
        </button>
      </div>`, (passo) => passo.querySelector('[data-recomecar]').addEventListener('click', passoUniversidades));
  } catch (erro) {
    status.classList.add('erro');
    status.textContent = erro.message;
    botao.disabled = false;
    botao.textContent = 'Enviar pedido';
  }
}

// toques em disciplinas que não vão para o mural (valem a visita toda)
const toquesSemMural = {};
let avisouSemMural = false;
let primeiraSemMural = null;

// aviso no meio da tela, curto, que some sozinho (ou ao tocar)
let avisoCentralTempo = null;
function avisoCentral(titulo, texto) {
  let caixa = document.getElementById('avisoCentral');
  if (!caixa) {
    caixa = document.createElement('div');
    caixa.id = 'avisoCentral';
    caixa.className = 'aviso-central';
    caixa.setAttribute('role', 'alert');
    caixa.addEventListener('click', () => esconderAvisoCentral());
    document.body.append(caixa);
  }
  caixa.innerHTML = `
    <svg class="aviso-central-ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8.5 3v4M15.5 3v4M9.5 13.5l5 4.5M14.5 13.5l-5 4.5"/></svg>
    <p><b>${esc(titulo)}</b>${esc(texto)}</p>
    <i class="aviso-central-barra" aria-hidden="true"></i>`;
  caixa.classList.remove('visivel');
  void caixa.offsetWidth;
  caixa.classList.add('visivel');
  // some quando a barrinha termina de encher
  clearTimeout(avisoCentralTempo);
  const barra = caixa.querySelector('.aviso-central-barra');
  barra.addEventListener('animationend', esconderAvisoCentral, { once: true });
  avisoCentralTempo = setTimeout(esconderAvisoCentral, 4500);   // garantia sem animação
}
function esconderAvisoCentral() {
  clearTimeout(avisoCentralTempo);
  document.getElementById('avisoCentral')?.classList.remove('visivel');
}

// contagem de uso anônima: só o nome do evento e o tipo de aparelho (sem cookie,
// sem identificador). Uma "visita" por sessão do navegador.
// o navegador do administrador fica de fora (marcado ao entrar no painel)
// link "?sem-metricas" (o painel mostra): marca este navegador para não contar, sem precisar entrar no painel
try {
  const u = new URL(location.href);
  if (u.searchParams.has('sem-metricas')) {
    localStorage.setItem('grade_sem_metricas', '1');
    u.searchParams.delete('sem-metricas');
    history.replaceState(null, '', u.pathname + u.search + u.hash);
  }
} catch { /* sem armazenamento: segue contando */ }
const semMetricas = () => { try { return localStorage.getItem('grade_sem_metricas') === '1'; } catch { return false; } };
window.semMetricas = semMetricas;
function registrarUso(evento) {
  if (semMetricas()) return;
  try {
    const aparelho = matchMedia('(pointer: coarse)').matches ? 'celular' : 'computador';
    fetch('/api/uso', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ evento, aparelho, curso: CURSO.codigo.toLowerCase() }), keepalive: true,
    }).catch(() => {});
  } catch { /* contagem nunca atrapalha a página */ }
}
window.registrarUso = registrarUso;

// junta o que a conferência com o SIGAA atualizou aos dados de public/planejamento.js
function aplicarAtualizacaoPlanejamento(dados) {
  const P = window.PLANEJAMENTO;
  if (!dados || !P) return;
  // as turmas que o robô traz do SIGAA são as do TADS (Lista de Solicitações da EAJ)
  if (CURSO.codigo === 'TADS') Object.entries(dados.ofertas || {}).forEach(([per, turmas]) => {
    if (turmas && typeof turmas === 'object' && Object.keys(turmas).length) P.OFERTAS[per] = turmas;
  });
  P.CALENDARIO ||= {};
  Object.entries(dados.calendario || {}).forEach(([per, datas]) => {
    if (datas && typeof datas === 'object') P.CALENDARIO[per] = { ...(P.CALENDARIO[per] || {}), ...datas };
  });
}

async function iniciar() {
  try {
    if (!sessionStorage.getItem('grade_visita')) { sessionStorage.setItem('grade_visita', '1'); registrarUso('visita'); }
  } catch { /* sem sessionStorage: não conta */ }
  prepararTemas();
  prepararDetalhe();
  // horários e datas atualizados pela conferência semanal com o SIGAA
  // (no máximo 3 s de espera; sem resposta, valem os de public/planejamento.js)
  const atualizacaoPlanejamento = Promise.race([
    fetch('/api/planejamento').then((r) => (r.ok ? r.json() : null)).catch(() => null),
    new Promise((ok) => setTimeout(() => ok(null), 3000)),
  ]);
  try {
    consultas = await (await fetch('/api/consultas')).json();
    const r = await fetch('/api/opcoes');
    if (!r.ok) throw new Error((await r.json()).erro);
    opcoes = await r.json();
    aplicarAtualizacaoPlanejamento(await atualizacaoPlanejamento);
    // só as grades do curso escolhido e, delas, a em vigor (a de 2015 do TADS não é mais oferecida)
    const doCurso = (opcoes.estruturas || []).filter((e) => (opcoes.detalhes?.[e]?.curso_codigo || 'TADS') === CURSO.codigo);
    opcoes.estruturas = doCurso.sort().reverse().slice(0, 1);
    if (!opcoes.estruturas.length) throw new Error(`A grade de ${CURSO.sigla} ainda não está no banco de dados.`);
  } catch (e) {
    $('#resultado').innerHTML = `<p class="vazio erro">${esc(e.message || 'Não foi possível carregar a grade.')} Tente recarregar a página em alguns segundos.</p>`;
    if (!consultas.length) return;
  }

  $('#tipos').innerHTML = consultas.filter((c) => !ABAS_FORA_DO_MENU.has(c.id))
    .map((c) => htmlAba(c.id, c.id === 'prerequisitos' ? 'O que uma disciplina exige antes e o que ela libera depois'
      : c.id === 'grade' ? 'A grade por período, as optativas e as horas complementares' : c.descricao, abaDe(c.id) === abaDe(tipoAtual))).join('')
    + htmlAba('sugestoes', 'Envie uma sugestão ou avise sobre um erro', false, 'tipo-sugestoes');
  prepararPilulaAbas();
  $('#modoCadeia').addEventListener('click', (e) => {
    const b = e.target.closest('[data-modo]');
    if (!b || b.dataset.modo === tipoAtual) return;
    trocarModoCadeia(b.dataset.modo);
  });
  $('.marca').addEventListener('click', (e) => {
    if (e.target.closest('[data-ir]')) return;   // os contadores têm atalho próprio
    e.preventDefault();
    abrirInicio();
  });
  if (!cursoEscolhido()) abrirInicio(true);

  $('#cargas').addEventListener('click', (e) => {
    const link = e.target.closest('[data-ir]');
    if (!link) return;
    e.preventDefault();   // o contador fica dentro do link do logotipo
    const ancora = link.dataset.ancora || null;
    const alvo = ancora && tipoAtual === link.dataset.ir && document.getElementById(ancora);
    if (alvo) {
      // a aba já está aberta com a seção na tela: só abre e rola até ela
      if (alvo.tagName === 'DETAILS') alvo.open = true;
      alvo.scrollIntoView({ behavior: semAnimacao() ? 'auto' : 'smooth', block: 'start' });
      return;
    }
    ancoraPendente = ancora;
    irParaAba(link.dataset.ir);
    if (!ancora && !ehCelular()) $('#formulario').scrollIntoView({ behavior: semAnimacao() ? 'auto' : 'smooth', block: 'start' });
  });
  $('#tipos').addEventListener('click', (e) => {
    const botao = e.target.closest('.tipo');
    if (!botao) return;
    fecharEscolha(false);
    fecharDetalhe();
    // a aba de pré-requisitos volta no modo que estava (precisa antes ou libera)
    tipoAtual = botao.dataset.tipo === 'prerequisitos' ? modoCadeia : botao.dataset.tipo;
    registrarUso(`aba:${tipoAtual}`);
    $('#resultado').hidden = tipoAtual === 'disponiveis';
    document.querySelectorAll('.tipo').forEach((b) => b.setAttribute('aria-selected', b === botao));
    // no celular, a barra fica embaixo: ao trocar de aba, volta para o topo da pergunta
    if (ehCelular()) window.scrollTo({ top: 0, behavior: semAnimacao() ? 'auto' : 'smooth' });
    atualizarModoCadeia();
    if (tipoAtual === 'sugestoes') mostrarSugestoes();
    else montarFrase();
  });

  // a resposta atualiza sozinha a cada mudança na frase
  $('#formulario').addEventListener('submit', (e) => e.preventDefault());
  $('#frase').addEventListener('change', () => agendar(0));
  $('#frase').addEventListener('input', (e) => { if (e.target.matches('input[type="text"]')) agendar(350); });
  $('#resultado').addEventListener('click', (e) => {
    const disc = e.target.closest('[data-ver-prereq]');
    if (disc) verPrerequisitos(disc.dataset.verPrereq, disc.dataset.estrutura);
  });
  $('#frase').addEventListener('click', (e) => {
    const botao = e.target.closest('.escolha');
    if (!botao) return;
    if (painel && painel.dataset.nome === botao.dataset.nome) fecharEscolha(false);
    else abrirEscolha(botao);
  });
  montarFrase();
}

// ---------------------------------------------------------------------
// Aba "Horas complementares": tabela da resolução do curso, com busca
// ---------------------------------------------------------------------
const UNIDADE_COMP = { mes: '/mês', item: '' };
function valorAtividade(item) {
  if (item.valor) return item.valor;
  if (item.por === 'total') return 'carga do curso';
  if (item.por === 'dobro') return '2× a carga';
  if (item.por === 'metade') return '½ da carga';
  return `${item.chi} h${UNIDADE_COMP[item.por]}`;
}

function htmlAtividade(item, grupo) {
  const busca = semAcento(`${grupo.titulo} ${item.d} ${(item.niveis || []).map((n) => n[0]).join(' ')}`);
  const niveis = item.niveis
    ? `<span class="comp-niveis">${item.niveis.map(([rotulo, h]) => `<span>${esc(rotulo)} <b>${h} h</b></span>`).join('')}</span>`
    : '';
  return `<li class="comp-item" data-busca="${esc(busca)}">
    <span class="comp-desc">${esc(item.d)}${niveis}</span>
    <span class="comp-lado">
      ${item.niveis ? '' : `<b class="comp-valor">${valorAtividade(item)}</b>`}
      <span class="comp-teto">${item.tetoTexto ? `máx. ${esc(item.tetoTexto)}` : `máx. ${item.teto} h`}</span>
    </span>
  </li>`;
}

// ícone de cada grupo de complementares (mesmo visual das áreas das optativas)
const iconeGrupoComp = (g) => (g.icone
  ? `<span class="des-icone"><svg class="icone-area" viewBox="0 0 24 24" aria-hidden="true">${g.icone}</svg></span>` : '');

// fonte da tabela de complementares do curso escolhido
function htmlFonteComplementares() {
  const f = window.FONTE_COMPLEMENTARES || {};
  const onde = f.link
    ? `Na dúvida, vale o texto oficial nos <a href="${esc(f.link)}" target="_blank" rel="noopener">documentos do curso no SIGAA</a>.`
    : 'Na dúvida, vale o texto oficial: confira com a coordenação do curso.';
  return `${esc(f.texto || '')} ${onde}`;
}

// seção recolhível da grade completa, logo abaixo das optativas
function htmlComplementares(estrutura) {
  const grupos = window.ATIVIDADES_COMPLEMENTARES || [];
  const det = (opcoes.detalhes || {})[estrutura];
  if (!grupos.length) {
    return det?.horas_complementares ? `
    <details class="optativas comp-secao" id="secao-complementares">
      <summary>
        <span class="opt-titulo">Horas complementares</span>
        <span class="opt-meta">${det.horas_complementares} h exigidas</span>
        <svg class="comp-seta" viewBox="0 0 24 24" aria-hidden="true"><path d="m8 10 4 4 4-4"/></svg>
      </summary>
      <div class="opt-corpo complementares">
        <p class="comp-resumo">A tabela do que conta como atividade complementar no ${esc(CURSO.sigla)}, e quanto vale cada uma,
          ainda não está aqui. Confira a resolução do curso com a coordenação.</p>
      </div>
    </details>` : '';
  }
  const total = grupos.reduce((n, g) => n + g.itens.length, 0);
  return `
    <details class="optativas comp-secao" id="secao-complementares">
      <summary>
        <span class="opt-titulo">Horas complementares</span>
        <span class="opt-meta">${det ? `${det.horas_complementares} h exigidas · ` : ''}${plural(total, 'atividade', 'atividades')}</span>
        <svg class="comp-seta" viewBox="0 0 24 24" aria-hidden="true"><path d="m8 10 4 4 4-4"/></svg>
      </summary>
      <div class="opt-corpo complementares">
        <label class="comp-busca">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></svg>
          <input type="search" class="busca-comp" placeholder="Procure: monitoria, estágio, hackathon…" autocomplete="off" aria-label="Procurar atividade complementar">
        </label>
        <p class="comp-resumo">Cada atividade vale um número de horas e tem um máximo no curso.</p>
        ${grupos.map((g) => `
        <details class="comp-grupo com-icone" style="--cor:${g.cor || 'var(--baoba)'}">
          <summary>
            ${iconeGrupoComp(g)}
            <span class="comp-titulo">${esc(g.titulo)}</span>
            <span class="comp-conta">${plural(g.itens.length, 'atividade', 'atividades')}</span>
            <svg class="comp-seta" viewBox="0 0 24 24" aria-hidden="true"><path d="m8 10 4 4 4-4"/></svg>
          </summary>
          <ul class="comp-lista">${g.itens.map((item) => htmlAtividade(item, g)).join('')}</ul>
        </details>`).join('')}
        <p class="comp-vazio" hidden>Nenhuma atividade encontrada.</p>
        <p class="comp-fonte">${htmlFonteComplementares()}</p>
      </div>
    </details>`;
}
// a busca das complementares (vale para a seção da grade)
document.addEventListener('input', (e) => {
  const campo = e.target.closest?.('.busca-comp');
  if (!campo) return;
  const secao = campo.closest('.complementares');
  const cartoes = [...secao.querySelectorAll('.comp-grupo')];
  const termos = semAcento(campo.value.trim()).split(/\s+/).filter(Boolean);
  if (termos.length && !secao.abertosAntes) secao.abertosAntes = cartoes.map((c) => c.open);
  let algum = false;
  cartoes.forEach((cartao, i) => {
    let visiveis = 0;
    cartao.querySelectorAll('.comp-item').forEach((li) => {
      const ok = termos.every((t) => li.dataset.busca.includes(t));
      li.hidden = !ok;
      if (ok) visiveis++;
    });
    cartao.hidden = visiveis === 0;
    if (termos.length) cartao.open = visiveis > 0;
    else if (secao.abertosAntes) cartao.open = secao.abertosAntes[i];
    if (visiveis) algum = true;
  });
  if (!termos.length) secao.abertosAntes = null;
  secao.querySelector('.comp-vazio').hidden = algum;
});

function mostrarComplementares() {
  const grupos = window.ATIVIDADES_COMPLEMENTARES || [];
  const det = (opcoes.detalhes || {})[[...(opcoes.estruturas || [])].sort().reverse()[0]];
  $('#frase').textContent = 'O que conta como hora complementar?';
  $('#erroForm').textContent = '';
  $('#extra').innerHTML = `
    <label class="comp-busca">
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></svg>
      <input type="search" id="buscaComp" placeholder="Procure: monitoria, estágio, hackathon…" autocomplete="off" aria-label="Procurar atividade">
    </label>`;
  if (!grupos.length) {
    $('#extra').innerHTML = '';
    $('#resultado').innerHTML = `
    <section class="complementares">
      <p class="comp-resumo">${det ? `Você precisa de <b>${det.horas_complementares} h</b> de atividades complementares. ` : ''}A tabela do que conta e quanto vale cada atividade no ${esc(CURSO.sigla)} ainda não está aqui: confira a resolução do curso com a coordenação.</p>
    </section>`;
    return;
  }
  $('#resultado').innerHTML = `
    <section class="complementares">
      <p class="comp-resumo">${det ? `Você precisa de <b>${det.horas_complementares} h</b>. ` : ''}Cada atividade vale um número de horas e tem um máximo no curso.</p>
      ${grupos.map((g) => {
        return `
        <details class="comp-grupo com-icone" style="--cor:${g.cor || 'var(--baoba)'}">
          <summary>
            ${iconeGrupoComp(g)}
            <span class="comp-titulo">${esc(g.titulo)}</span>
            <span class="comp-conta">${plural(g.itens.length, 'atividade', 'atividades')}</span>
            <svg class="comp-seta" viewBox="0 0 24 24" aria-hidden="true"><path d="m8 10 4 4 4-4"/></svg>
          </summary>
          <ul class="comp-lista">${g.itens.map((item) => htmlAtividade(item, g)).join('')}</ul>
        </details>`;
      }).join('')}
      <p class="comp-vazio" hidden>Nenhuma atividade encontrada.</p>
      <p class="comp-fonte">${htmlFonteComplementares()}</p>
    </section>`;

  const cartoes = [...document.querySelectorAll('.comp-grupo')];
  let abertosAntes = null;   // lembra o que estava aberto antes de buscar
  $('#buscaComp').addEventListener('input', (e) => {
    const termos = semAcento(e.target.value.trim()).split(/\s+/).filter(Boolean);
    if (termos.length && !abertosAntes) abertosAntes = cartoes.map((c) => c.open);
    let algum = false;
    cartoes.forEach((cartao, i) => {
      let visiveis = 0;
      cartao.querySelectorAll('.comp-item').forEach((li) => {
        const ok = termos.every((t) => li.dataset.busca.includes(t));
        li.hidden = !ok;
        if (ok) visiveis++;
      });
      cartao.hidden = visiveis === 0;
      if (termos.length) cartao.open = visiveis > 0;
      else if (abertosAntes) cartao.open = abertosAntes[i];
      if (visiveis) algum = true;
    });
    if (!termos.length) abertosAntes = null;
    document.querySelector('.comp-vazio').hidden = algum;
  });
}

// abre uma aba como se o botão dela tivesse sido clicado
function irParaAba(id) {
  document.querySelector(`#tipos .tipo[data-tipo="${id}"]`)?.click();
}

// ---------------------------------------------------------------------
// Aba "Sugestões": formulário enviado ao servidor e guardado no banco
// ---------------------------------------------------------------------
const TIPOS_SUGESTAO = [
  ['SUGESTAO', 'Sugestão de melhoria'],
  ['ERRO_DADOS', 'Erro nos dados da grade'],
  ['OUTRO', 'Outro assunto'],
];

function mostrarSugestoes() {
  $('#frase').textContent = 'Tem uma ideia ou encontrou um erro na grade? Conte pra gente.';
  $('#extra').innerHTML = '';
  $('#erroForm').textContent = '';
  $('#resultado').innerHTML = `
    <section class="resposta-visual sugestoes">
      <form id="formSugestao" novalidate>
        <fieldset class="sug-tipos">
          <legend>Sobre o quê?</legend>
          ${TIPOS_SUGESTAO.map(([valor, rotulo], i) => `
            <label class="sug-tipo"><input type="radio" name="tipo" value="${valor}" ${i === 0 ? 'checked' : ''}><span>${rotulo}</span></label>`).join('')}
        </fieldset>
        <label class="sug-campo">
          <span>Mensagem</span>
          <textarea name="mensagem" rows="6" maxlength="2000" required
            placeholder="Ex.: seria útil mostrar os horários das turmas; ou: o pré-requisito de Programação Web está diferente do SIGAA."></textarea>
          <small class="sug-contador" id="contadorSugestao">0 / 2000</small>
        </label>
        <div class="sug-linha">
          <label class="sug-campo"><span>Nome <em>(opcional)</em></span>
            <input type="text" name="nome" maxlength="80" autocomplete="name"></label>
          <label class="sug-campo"><span>E-mail <em>(opcional, se quiser resposta)</em></span>
            <input type="email" name="email" maxlength="120" autocomplete="email"></label>
        </div>
        <input class="sug-isca" type="text" name="site" tabindex="-1" autocomplete="off" aria-hidden="true">
        <p class="sug-aviso">Não coloque CPF, matrícula ou outros dados pessoais na mensagem.
          Saiba como tratamos o que você envia na <a href="privacidade.html">Política de Privacidade</a>.</p>
        <div class="sug-acoes">
          <button type="submit" class="sug-enviar">Enviar sugestão</button>
          <p class="sug-status" id="statusSugestao" role="status"></p>
        </div>
      </form>
    </section>`;
  const form = $('#formSugestao');
  const mensagem = form.elements.mensagem;
  mensagem.addEventListener('input', () => {
    $('#contadorSugestao').textContent = `${mensagem.value.length} / 2000`;
  });
  form.addEventListener('submit', enviarSugestao);
}

async function enviarSugestao(e) {
  e.preventDefault();
  const form = e.currentTarget;
  const status = $('#statusSugestao');
  const botao = form.querySelector('.sug-enviar');
  const dados = { ...Object.fromEntries(new FormData(form)), curso: CURSO.codigo };
  status.className = 'sug-status';
  if ((dados.mensagem || '').trim().length < 10) {
    status.classList.add('erro');
    status.textContent = 'Escreva pelo menos 10 caracteres na mensagem.';
    form.elements.mensagem.focus();
    return;
  }
  botao.disabled = true;
  botao.textContent = 'Enviando…';
  try {
    const r = await fetch('/api/sugestoes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados),
    });
    const corpo = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(corpo.erro || 'Não foi possível enviar agora.');
    $('#resultado').innerHTML = `
      <section class="resposta-visual sugestoes sug-obrigado">
        <h2>Mensagem enviada. Obrigado!</h2>
        <p>Vamos ler com atenção${dados.email ? ' e, se for o caso, responder no e-mail que você informou' : ''}.</p>
        <button type="button" class="sug-enviar" id="novaSugestao">Enviar outra</button>
      </section>`;
    $('#novaSugestao').addEventListener('click', mostrarSugestoes);
  } catch (erro) {
    status.classList.add('erro');
    status.textContent = erro.message;
    botao.disabled = false;
    botao.textContent = 'Enviar sugestão';
  }
}

// ---------------------------------------------------------------------
// A frase com lacunas
// ---------------------------------------------------------------------
const consultaAtual = () => consultas.find((c) => c.id === tipoAtual);

function montarFrase() {
  $('#resultado').hidden = tipoAtual === 'disponiveis';
  atualizarModoCadeia();
  const c = consultaAtual();
  const campos = Object.fromEntries(c.campos.map((f) => [f.nome, f]));
  const umaGrade = opcoes.estruturas.length === 1;
  let partes = FRASES[c.id];
  if (umaGrade) {
    partes = partes.flatMap((parte, i) => {
      if (parte === '{estrutura}') return [];
      return partes[i + 1] === '{estrutura}' ? [parte.replace(/,? *(da|na) grade$/, '')].filter(Boolean) : [parte];
    });
  }
  $('#frase').innerHTML = partes.map((parte) => {
    const m = parte.match(/^\{(\w+)\}$/);
    return m ? htmlLacuna(campos[m[1]]) : esc(parte);
  }).join(' ').replace(/ ([.?,])/g, '$1')
    + (umaGrade && campos.estrutura ? `<span hidden>${htmlLacuna(campos.estrutura)}</span>` : '');

  const temConcluidas = c.campos.some((f) => f.tipo === 'concluidas');
  $('#extra').innerHTML = temConcluidas ? `
    <div class="historico" id="zonaHistorico">
      <div class="historico-texto">
        <strong>Tem o histórico do SIGAA?</strong>
        <span>Envie o PDF e as disciplinas aprovadas são marcadas sozinhas. O arquivo é lido no seu navegador e não é enviado para nenhum servidor.</span>
      </div>
      <label class="historico-botao">Importar histórico (PDF)
        <input type="file" id="arquivoHistorico" accept="application/pdf,.pdf"></label>
      <div class="historico-feito">
        <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>Histórico importado</span>
        <button type="button" class="link" id="limparHistorico">Limpar e importar outro</button>
      </div>
    </div>
    <p class="historico-aviso" id="avisoHistorico" role="status"></p>
    <div class="concluidas">
      <div class="concluidas-topo">
        <span><strong id="qtdConcluidas">Nenhuma marcada</strong><button type="button" class="info-botao" aria-label="Como marcar"
          data-dica="Um toque põe a disciplina no mural da matrícula; dois toques marcam como concluída, junto com o que ela exige.">i</button></span>
        <button type="button" class="link" id="limparConcluidas">Limpar</button>
      </div>
      <ul class="dica-mapa legenda-trilha" aria-label="Como marcar">
        <li><span class="leg-cartao plan"></span>vou cursar <small>1 toque</small></li>
        <li><span class="leg-cartao conc"></span>concluída <small>2 toques</small></li>
        <li><span class="leg-cartao lib"></span>liberada</li>
        <li><span class="leg-cartao bloq"></span>bloqueada</li>
        <li><span class="leg-cartao sem"></span>sem turma no semestre <small>1 toque conclui</small></li>
        <li><small>3 toques desmarca</small></li>
      </ul>
      <div class="etiquetas" id="etiquetas"></div>
    </div>
    <section class="mural" id="plano" aria-label="Mural da matrícula"></section>
    <section class="desempenho" id="desempenho" aria-label="Desempenho por área"></section>` : '';
  $('#erroForm').textContent = '';

  $('#frase [name="estrutura"]')?.addEventListener('change', atualizarDependentes);
  const arquivo = $('#arquivoHistorico');
  $('#limparHistorico')?.addEventListener('click', limparHistorico);
  if (arquivo) {
    arquivo.addEventListener('change', () => arquivo.files[0] && importarHistorico(arquivo.files[0]));
    const zona = $('#zonaHistorico');
    ['dragenter', 'dragover'].forEach((ev) => zona.addEventListener(ev, (e) => { e.preventDefault(); zona.classList.add('arrastando'); }));
    ['dragleave', 'drop'].forEach((ev) => zona.addEventListener(ev, (e) => { e.preventDefault(); zona.classList.remove('arrastando'); }));
    zona.addEventListener('drop', (e) => e.dataTransfer.files[0] && importarHistorico(e.dataTransfer.files[0]));
  }
  atualizarDependentes();
  // "O que posso cursar" é calculado na própria página; as demais perguntas vão ao banco
  if (consultaAtual().id !== 'disponiveis') agendar(0);
}

// ---------------------------------------------------------------------
// Lacunas da frase. As de escolha usam um seletor próprio (botão + painel),
// no lugar do <select> nativo, para seguir o visual da página e mostrar
// o texto inteiro.
// ---------------------------------------------------------------------
const nomeGrade = (e) => `${CURSO.sigla} ${anoDa(e)}`;

function htmlLacuna(campo) {
  if (['estrutura', 'componente', 'filtro'].includes(campo.tipo)) {
    const rotulos = { estrutura: 'Grade', componente: 'Disciplina', filtro: 'Quais disciplinas mostrar' };
    return `<span class="lacuna"><button type="button" class="escolha" data-nome="${campo.nome}"
        aria-haspopup="listbox" aria-expanded="false" data-rotulo="${rotulos[campo.tipo]}" aria-label="${rotulos[campo.tipo]}">
        <span class="escolha-texto"></span></button><input type="hidden" name="${campo.nome}"></span>`;
  }
  return `<span class="lacuna texto"><input type="text" name="${campo.nome}" placeholder="${esc(campo.exemplo || '...')}"
    aria-label="${esc(campo.rotulo)}" autocomplete="off" spellcheck="false"></span>`;
}

// Opções de cada lacuna: rotulo (na lista), detalhe (linha menor) e naFrase (no botão)
const escolhas = {};

function opcoesDoCampo(campo, estrutura) {
  if (campo.tipo === 'estrutura') {
    const grades = [...opcoes.estruturas].sort().reverse().map((e) => ({
      valor: e,
      rotulo: nomeGrade(e),
      detalhe: `Estrutura curricular de ${anoDa(e)}`,
      naFrase: campo.obrigatorio ? nomeGrade(e) : `na grade ${nomeGrade(e)}`,
    }));
    return campo.obrigatorio || grades.length === 1 ? grades : [
      { valor: '', rotulo: 'Todas as grades', detalhe: grades.map((g) => g.rotulo).join(' e '), naFrase: 'em todas as grades' },
      ...grades,
    ];
  }
  if (campo.tipo === 'filtro') {
    return [
      { valor: 'todos', rotulo: 'Todas as disciplinas', detalhe: 'A grade inteira', naFrase: 'todas as disciplinas' },
      { valor: 'com', rotulo: 'Só as que têm pré-requisito', detalhe: 'Exigem outra disciplina antes', naFrase: 'só as que têm pré-requisito' },
      { valor: 'sem', rotulo: 'Só as sem pré-requisito', detalhe: 'Podem ser cursadas a qualquer momento', naFrase: 'só as sem pré-requisito' },
    ];
  }
  const lista = componentesDaGrade(estrutura).map((c) => ({
    valor: c.codigo, rotulo: bonito(c.nome), detalhe: c.codigo, naFrase: bonito(c.nome),
  }));
  // optativas entram no fim da lista, identificadas (o servidor responde por elas também)
  const ja = new Set(lista.map((o) => o.valor));
  const grades = estrutura ? [estrutura] : Object.keys(opcoes.optativas || {});
  grades.flatMap((g) => (opcoes.optativas || {})[g] || []).forEach((o) => {
    if (ja.has(o.codigo)) return;
    ja.add(o.codigo);
    lista.push({ valor: o.codigo, rotulo: bonito(o.nome), detalhe: `${o.codigo} · optativa`, naFrase: bonito(o.nome) });
  });
  // em ordem alfabética pelo nome (ignorando acentos); optativas misturadas, com o selo no detalhe
  return lista.sort((a, b) => a.rotulo.localeCompare(b.rotulo, 'pt-BR', { sensitivity: 'base' }));
}

function definirOpcoes(nome, lista, padrao) {
  escolhas[nome] = lista;
  const input = $(`#frase input[name="${nome}"]`);
  if (!input) return;
  const manter = input.dataset.definido && lista.some((o) => o.valor === input.value);
  const valor = manter ? input.value : lista.some((o) => o.valor === padrao) ? padrao : (lista[0]?.valor ?? '');
  aplicarEscolha(nome, valor, false);
}

function aplicarEscolha(nome, valor, avisar = true) {
  const input = $(`#frase input[name="${nome}"]`);
  const botao = $(`#frase .escolha[data-nome="${nome}"]`);
  const opcao = escolhas[nome].find((o) => o.valor === valor);
  input.value = valor;
  input.dataset.definido = '1';
  botao.querySelector('.escolha-texto').textContent = opcao ? opcao.naFrase : '';
  botao.setAttribute('aria-label', opcao ? `${botao.dataset.rotulo}: ${opcao.naFrase}` : botao.dataset.rotulo);
  if (avisar) input.dispatchEvent(new Event('change', { bubbles: true }));
}

// ---------- o painel que abre ao clicar numa lacuna ----------
let painel = null;
const semAcento = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function abrirEscolha(botao) {
  fecharEscolha(false);
  const nome = botao.dataset.nome;
  const externo = typeof botao.aoEscolher === 'function';   // botão fora da frase (ex.: mural)
  const lista = (externo ? botao.opcoes : escolhas[nome]) || [];
  const atual = externo ? botao.dataset.valor : $(`#frase input[name="${nome}"]`).value;
  const comBusca = lista.length > 8;

  painel = document.createElement('div');
  painel.className = 'escolha-painel';
  painel.dataset.nome = nome;
  painel.innerHTML = `
    ${comBusca ? '<input type="search" class="escolha-busca" placeholder="Digite para filtrar" aria-label="Filtrar opções" autocomplete="off">' : ''}
    <ul class="escolha-lista" role="listbox" tabindex="-1" aria-label="${esc(botao.getAttribute('aria-label'))}"></ul>`;
  document.body.appendChild(painel);

  const ul = painel.querySelector('ul');
  const busca = painel.querySelector('.escolha-busca');
  let visiveis = lista;
  let ativo = Math.max(lista.findIndex((o) => o.valor === atual), 0);

  const desenhar = () => {
    ul.innerHTML = visiveis.length
      ? visiveis.map((o, i) => `
        <li role="option" id="opcao-${i}" data-indice="${i}" aria-selected="${o.valor === atual}" class="${i === ativo ? 'ativo' : ''}">
          <span class="opcao-rotulo">${esc(o.rotulo)}</span>
          <span class="opcao-detalhe">${esc(o.detalhe)}</span>
        </li>`).join('')
      : '<li class="opcao-vazia">Nada encontrado com esse nome</li>';
    ul.setAttribute('aria-activedescendant', visiveis.length ? `opcao-${ativo}` : '');
    ul.querySelector('.ativo')?.scrollIntoView({ block: 'nearest' });
  };
  const escolher = (i) => {
    const o = visiveis[i];
    if (!o) return;
    fecharEscolha();
    if (externo) botao.aoEscolher(o.valor);
    else aplicarEscolha(nome, o.valor);
  };

  busca?.addEventListener('input', () => {
    const termo = semAcento(busca.value.trim());
    visiveis = lista.filter((o) => semAcento(`${o.rotulo} ${o.detalhe}`).includes(termo));
    ativo = 0;
    desenhar();
  });
  ul.addEventListener('mousedown', (e) => e.preventDefault());
  ul.addEventListener('click', (e) => {
    const li = e.target.closest('li[data-indice]');
    if (li) escolher(Number(li.dataset.indice));
  });
  ul.addEventListener('mousemove', (e) => {
    const li = e.target.closest('li[data-indice]');
    if (li && Number(li.dataset.indice) !== ativo) { ativo = Number(li.dataset.indice); desenhar(); }
  });
  painel.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); ativo = Math.min(ativo + 1, visiveis.length - 1); desenhar(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); ativo = Math.max(ativo - 1, 0); desenhar(); }
    else if (e.key === 'Enter') { e.preventDefault(); escolher(ativo); }
    else if (e.key === 'Escape') { e.preventDefault(); fecharEscolha(); }
    else if (e.key === 'Tab') { fecharEscolha(false); }
  });

  // no celular: folha que sobe de baixo, sem abrir o teclado de cara
  if (ehCelular()) {
    painel.classList.add('folha');
    botao.setAttribute('aria-expanded', 'true');
    desenhar();
    ul.focus();
    return;
  }
  // no computador: logo abaixo da lacuna, sem sair da tela
  const r = botao.getBoundingClientRect();
  const largura = Math.min(Math.max(r.width, 340), window.innerWidth - 16);
  painel.style.width = `${largura}px`;
  painel.style.left = `${Math.min(Math.max(r.left, 8), window.innerWidth - largura - 8) + window.scrollX}px`;
  painel.style.top = `${r.bottom + window.scrollY + 8}px`;

  botao.setAttribute('aria-expanded', 'true');
  desenhar();
  (busca || ul).focus();
}

function fecharEscolha(devolverFoco = true) {
  if (!painel) return;
  const botao = document.querySelector(`.escolha[data-nome="${painel.dataset.nome}"]`);
  painel.remove();
  painel = null;
  if (botao) {
    botao.setAttribute('aria-expanded', 'false');
    if (devolverFoco) botao.focus();
  }
}

document.addEventListener('mousedown', (e) => {
  if (painel && !painel.contains(e.target) && !e.target.closest('.escolha')) fecharEscolha(false);
});
// no computador, mudar a largura da janela tira o painel do lugar: fecha.
// No celular o painel é uma folha presa embaixo, e o teclado que sobe ao tocar
// na busca muda a altura da tela; isso não pode fechar o seletor.
let larguraJanela = window.innerWidth;
window.addEventListener('resize', () => {
  const mudouLargura = Math.abs(window.innerWidth - larguraJanela) > 1;
  larguraJanela = window.innerWidth;
  if (!painel || painel.classList.contains('folha') || !mudouLargura) return;
  fecharEscolha(false);
});

function componentesDaGrade(estrutura) {
  if (estrutura) return opcoes.componentes[estrutura] || [];
  const todas = new Map();
  Object.values(opcoes.componentes).flat().forEach((c) => todas.set(c.codigo, c));
  return [...todas.values()].sort((a, b) => a.codigo.localeCompare(b.codigo));
}

// Cabeçalho: optativas e atividades complementares da grade em uso (1 crédito = 15 h na UFRN)
function atualizarCabecalho(estrutura) {
  const det = (opcoes.detalhes || {})[estrutura || [...opcoes.estruturas].sort().reverse()[0]];
  if (!det) return;
  const curso = cursoEscolhido() ? CURSO : null;
  // trocar de aba não muda a grade: o cabeçalho fica como está, e as barras
  // de horas não recomeçam do zero (só se movem se o número mudar)
  const chave = `${det.codigo}|${curso?.id || ''}`;
  if (atualizarCabecalho.chave === chave && $('#cargas .carga')) { atualizarProgresso(det.codigo); return; }
  atualizarCabecalho.chave = chave;
  $('#nomeCurso').innerHTML = `<span class="nome-longo">${esc(`${curso ? curso.nome : det.curso}, ${det.instituicao}`)}</span>`
    + `<span class="nome-curto">${esc(curso ? `${curso.sigla} · ${curso.uni}` : det.curso)}</span>`;
  const enchimento = (tipo) => `<span class="carga-fill" data-progresso="${tipo}" aria-hidden="true"></span>`;
  $('#cargas').innerHTML = `
    <button type="button" class="carga carga-link" data-ir="grade" data-ancora="resultado" data-dica="Ver a grade completa">
      ${enchimento('obrigatorias')}<b>${det.creditos_obrigatorios * 15} h</b> obrigatórias</button>
    <button type="button" class="carga carga-link" data-ir="grade" data-ancora="secao-optativas" data-dica="Ver as optativas da grade">
      ${enchimento('optativas')}<b>${det.credito_optativas * 15} h</b> optativas</button>
    <button type="button" class="carga carga-link" data-ir="grade" data-ancora="secao-complementares" data-dica="Ver o que conta como hora complementar">
      <b>${det.horas_complementares} h</b> complementares</button>
    <span class="carga-grade">${esc(nomeGrade(det.codigo))}</span>`;
  atualizarProgresso(det.codigo);
}

// quanto o aluno já cursou (pelas marcações de "O que posso cursar"):
// os chips do cabeçalho enchem de verde até essa porcentagem
function atualizarProgresso(estrutura, feitas) {
  const det = (opcoes.detalhes || {})[estrutura];
  if (!det) return;
  if (!feitas) {
    try {
      const salvo = JSON.parse(localStorage.getItem(chaveCurso('grade_plano')));
      feitas = new Set(salvo && salvo.estrutura === estrutura ? salvo.feitas : []);
    } catch { feitas = new Set(); }
  }
  const creditos = (lista) => lista.filter((c) => feitas.has(c.codigo)).reduce((s, c) => s + (Number(c.creditos) || 0), 0);
  const partes = {
    obrigatorias: [creditos(opcoes.componentes[estrutura] || []), Number(det.creditos_obrigatorios) || 0],
    optativas: [creditos((opcoes.optativas || {})[estrutura] || []), Number(det.credito_optativas) || 0],
  };
  document.querySelectorAll('#cargas [data-progresso]').forEach((el) => {
    const [feito, total] = partes[el.dataset.progresso] || [0, 0];
    const p = total ? Math.min(100, Math.round((feito / total) * 100)) : 0;
    const chip = el.closest('.carga');
    // começa vazio e enche no quadro seguinte, para a transição aparecer
    requestAnimationFrame(() => requestAnimationFrame(() => el.style.setProperty('--p', `${p}%`)));
    el.classList.toggle('cheio', p > 0);
    chip.dataset.dicaExtra = p ? `${p}% cursado` : '';
    chip.setAttribute('aria-label', `${chip.textContent.trim().replace(/\s+/g, ' ')}${p ? `, ${p}% cursado` : ''}`);
  });
}

function atualizarDependentes() {
  const campos = consultaAtual().campos;
  const campoEstrutura = campos.find((f) => f.tipo === 'estrutura');
  if (campoEstrutura) {
    const maisNova = [...opcoes.estruturas].sort().reverse()[0] || '';
    const comecaNaMaisNova = campoEstrutura.obrigatorio || tipoAtual === 'libera' || opcoes.estruturas.length === 1;
    definirOpcoes('estrutura', opcoesDoCampo(campoEstrutura), comecaNaMaisNova ? maisNova : '');
  }
  const estrutura = $('#frase input[name="estrutura"]')?.value || '';
  atualizarCabecalho(estrutura);

  for (const campo of campos) {
    if (campo.tipo === 'componente') {
      definirOpcoes(campo.nome, opcoesDoCampo(campo, estrutura), CURSO.exemplos?.[tipoAtual === 'libera' ? 'libera' : 'exige'] || '');
    }
    if (campo.tipo === 'filtro') definirOpcoes(campo.nome, opcoesDoCampo(campo), 'todos');
  }

  const caixa = $('#etiquetas');
  if (caixa) desenharTrilha(caixa, estrutura);
}

// ---------------------------------------------------------------------
// Importar o histórico do SIGAA (PDF), lido aqui no navegador
// ---------------------------------------------------------------------
const PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174';
const APROVADO = ['APR', 'APRN', 'TRANS', 'DISP', 'INCORP', 'CUMP'];
// aproveitada de outro curso (transferida, dispensada, incorporada, cumprida):
// aprovada, mas sem nota dada pelo curso; no desempenho conta como 7,0
const APROVEITAMENTO = ['TRANS', 'DISP', 'INCORP', 'CUMP'];
const NOTA_APROVEITAMENTO = 7;
const REPROVACAO = ['REP', 'REPN', 'REPF', 'REPMF', 'REPNF'];
const POR_NOTA = ['REP', 'REPN'];   // reprovação só por nota (sem falta)
const SITUACOES = 'APRN|APR|TRANS|DISP|INCORP|CUMP|REPMF|REPNF|REPF|REPN|REP|MATR|TRANC|CANC|REC';
let historico = null;      // resultado da última importação
let trilhaAtual = null;    // funções da linha do tempo em uso

function carregarPdfJs() {
  if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
  return new Promise((ok, falha) => {
    const s = document.createElement('script');
    s.src = `${PDFJS}/pdf.min.js`;
    s.onload = () => {
      const lib = window.pdfjsLib || window['pdfjs-dist/build/pdf'];
      lib.GlobalWorkerOptions.workerSrc = `${PDFJS}/pdf.worker.min.js`;
      window.pdfjsLib = lib;
      ok(lib);
    };
    s.onerror = () => falha(new Error('Não foi possível carregar o leitor de PDF. Verifique a internet.'));
    document.head.appendChild(s);
  });
}

// junta os pedaços de texto do PDF em linhas, pela posição vertical
function agruparLinhas(itens) {
  const ordenados = itens.filter((i) => i.str.trim()).sort((a, b) => b.y - a.y || a.x - b.x);
  const linhas = [];
  for (const it of ordenados) {
    const linha = linhas.find((l) => Math.abs(l.y - it.y) < 3.5);
    if (linha) linha.itens.push(it); else linhas.push({ y: it.y, itens: [it] });
  }
  return linhas.map((l) => l.itens.sort((a, b) => a.x - b.x).map((i) => i.str.trim()).join(' ').replace(/\s+/g, ' '));
}

function analisarHistorico(linhas) {
  const texto = linhas.join('\n');
  const curriculo = texto.match(/Curr[ií]culo:?\s*\d+\s*-\s*(\d{4})/i);
  const nome = texto.match(/Nome:\s*([A-ZÀ-Ü][A-ZÀ-Ü ]+?)(?:\s+Matr|\s+Data|\s*$)/m);
  const registros = {};
  // uma linha de disciplina tem o código e termina com a situação (APR, MATR, REP...)
  const reLinha = new RegExp(`\\b([A-Z]{3}\\d{4})\\b.*\\b(${SITUACOES})\\s*$`);
  // colunas do fim da linha: hora-aula, CH, turma, freq. %, nota mínima, MÉDIA e situação
  const reNotas = new RegExp(`(\\d+)\\s+(\\d+)\\s+(\\d{1,3}|--)\\s+([\\d.,]+|--)\\s+([\\d.,]+|--)\\s+([\\d.,]+|--)\\s+(?:${SITUACOES})\\s*$`);
  for (const l of linhas) {
    const m = l.match(reLinha);
    if (!m) continue;
    const periodo = (l.match(/^\s*(\d{4}\.\d)\b/) || [])[1] || null;
    const n = l.match(reNotas);
    const media = n && n[6] !== '--' ? Number(n[6].replace(',', '.')) : null;
    (registros[m[1]] ||= []).push({
      situacao: m[2], periodo,
      ch: n ? Number(n[2]) : null,
      media: media !== null && media >= 0 && media <= 10 ? media : null,
    });
  }
  // nota de cada disciplina: a da tentativa mais recente com média
  // (o histórico vem em ordem cronológica; quem refez, sobrescreve).
  // Aproveitamento de outro curso vale 7,0, já que o curso não deu nota.
  const notas = {};
  for (const [codigo, regs] of Object.entries(registros)) {
    let ultima = null;
    regs.forEach((r) => {
      if (APROVEITAMENTO.includes(r.situacao)) ultima = { ...r, media: NOTA_APROVEITAMENTO, aproveitada: true };
      else if (r.media !== null) ultima = r;
    });
    if (ultima) {
      notas[codigo] = { media: ultima.media, ch: ultima.ch, periodo: ultima.periodo, situacao: ultima.situacao, aproveitada: !!ultima.aproveitada };
    }
  }
  const mc = texto.match(/\bMC:\s*([\d.]+)/);
  const aprovados = [], matriculados = [];
  for (const [codigo, regs] of Object.entries(registros)) {
    if (regs.some((r) => APROVADO.includes(r.situacao))) aprovados.push(codigo);
    else if (regs.some((r) => r.situacao === 'MATR')) matriculados.push(codigo);
  }
  // cursando de novo uma disciplina reprovada: a nota da reprovação não entra na média
  // (a disciplina aparece no desempenho como "cursando", sem nota, até ter a nova)
  matriculados.forEach((c) => { delete notas[c]; });
  // reprovada só por nota (REP/REPN) na tentativa mais recente: a regra da UFRN
  // permite cursá-la de novo junto com a que ela libera. Reprovação que envolve
  // falta (REPF, REPMF, REPNF) não dá esse direito.
  const reprovadasPorNota = [];
  const reprovadas = [];     // qualquer reprovação e ainda sem aprovação
  for (const [codigo, regs] of Object.entries(registros)) {
    if (aprovados.includes(codigo)) continue;
    if (regs.some((r) => REPROVACAO.includes(r.situacao))) reprovadas.push(codigo);
    const ultima = regs.filter((r) => REPROVACAO.includes(r.situacao)).pop();
    if (ultima && POR_NOTA.includes(ultima.situacao)) reprovadasPorNota.push(codigo);
  }
  const periodoMatr = Object.values(registros).flat().filter((r) => r.situacao === 'MATR')
    .map((r) => r.periodo).filter(Boolean).sort().pop() || null;
  return {
    ehDoCurso: new RegExp(CURSO.historico, 'i').test(texto),
    anoCurriculo: curriculo ? curriculo[1] : null,
    primeiroNome: nome ? bonito(nome[1].trim().split(' ')[0]) : null,
    aprovados, matriculados, periodoMatr, notas, reprovadasPorNota, reprovadas,
    mc: mc ? Number(mc[1]) : null,
  };
}

async function importarHistorico(arquivo) {
  const aviso = $('#avisoHistorico');
  aviso.className = 'historico-aviso';
  aviso.textContent = 'Lendo o histórico…';
  try {
    if (!/\.pdf$/i.test(arquivo.name)) throw new Error('Envie o arquivo em PDF, do jeito que o SIGAA gera.');
    const lib = await carregarPdfJs();
    const pdf = await lib.getDocument({ data: await arquivo.arrayBuffer() }).promise;
    let linhas = [];
    for (let p = 1; p <= pdf.numPages; p++) {
      const conteudo = await (await pdf.getPage(p)).getTextContent();
      linhas = linhas.concat(agruparLinhas(conteudo.items.map((i) => ({ str: i.str, x: i.transform[4], y: i.transform[5] }))));
    }
    const r = analisarHistorico(linhas);
    if (r.aprovados.length + r.matriculados.length === 0) {
      throw new Error('Não encontrei disciplinas nesse PDF. Confira se é o histórico escolar emitido pelo SIGAA.');
    }
    const estrutura = opcoes.estruturas.find((e) => anoDa(e) === r.anoCurriculo);
    historico = { ...r, estrutura, contarMatriculadas: false };
    registrarUso('acao:importar_historico');
    guardarHistorico();
    if (estrutura && $('#frase input[name="estrutura"]').value !== estrutura) aplicarEscolha('estrutura', estrutura);
    else aplicarHistorico();
  } catch (e) {
    historico = null;
    aviso.className = 'historico-aviso erro';
    aviso.textContent = e.message || 'Não consegui ler esse arquivo.';
  }
}

// o histórico lido fica só no navegador (sem as notas, que ficam no desempenho)
const CHAVE_HISTORICO = chaveCurso('grade_historico');
function guardarHistorico() {
  try {
    if (!historico) { localStorage.removeItem(CHAVE_HISTORICO); return; }
    const { notas, ...resto } = historico;
    localStorage.setItem(CHAVE_HISTORICO, JSON.stringify(resto));
  } catch { /* sem armazenamento */ }
}
function lerHistoricoGuardado() {
  try { return JSON.parse(localStorage.getItem(CHAVE_HISTORICO)); } catch { return null; }
}
function limparHistorico() {
  historico = null;
  guardarHistorico();
  // as notas vieram do histórico: saem junto com ele
  Desempenho.limpar();
  $('#zonaHistorico')?.classList.remove('importado');
  const aviso = $('#avisoHistorico');
  if (aviso) { aviso.className = 'historico-aviso'; aviso.innerHTML = ''; }
  const arquivo = $('#arquivoHistorico');
  if (arquivo) arquivo.value = '';
  trilhaAtual?.marcar([]);
}

// marca na linha do tempo o que o histórico diz que foi concluído
function aplicarHistorico() {
  if (!historico || !trilhaAtual) return;
  const estrutura = $('#frase input[name="estrutura"]')?.value;
  const naGrade = new Set([...(opcoes.componentes[estrutura] || []), ...((opcoes.optativas || {})[estrutura] || [])].map((c) => c.codigo));
  const concluidas = [...historico.aprovados, ...(historico.contarMatriculadas ? historico.matriculados : [])];
  if (!historico.notasImportadas) { Desempenho.importar(historico.notas, historico.mc); historico.notasImportadas = true; historico.cursandoSemNota = true; guardarHistorico(); }
  // histórico importado antes da 2.48: tirava a nota da reprovação de quem está cursando de novo
  if (!historico.cursandoSemNota) { Desempenho.esquecer(historico.matriculados || []); historico.cursandoSemNota = true; guardarHistorico(); }
  if (!historico.aplicado) {
    // na importação, os cartões se preenchem em sequência (na troca da chave, não)
    trilhaAtual.marcar(concluidas.filter((c) => naGrade.has(c)), { animar: !historico.jaAnimou });
    historico.jaAnimou = true;
    historico.aplicado = true;
    guardarHistorico();
  }
  $('#zonaHistorico')?.classList.add('importado');

  const matrNaGrade = historico.matriculados.filter((c) => naGrade.has(c));
  const aviso = $('#avisoHistorico');
  aviso.className = 'historico-aviso ok';
  // depois de importar, as marcações já mostram tudo: aqui ficam só os alertas e a chave
  const texto = [
    !(historico.ehDoCurso ?? historico.ehTads) ? `Atenção: esse histórico não parece ser do ${esc(CURSO.sigla)}.` : '',
    historico.anoCurriculo && !historico.estrutura ? `O currículo ${historico.anoCurriculo} não está cadastrado; usei a grade ${esc(nomeGrade(estrutura))}.` : '',
  ].filter(Boolean).join(' ');
  // ao ligar ou desligar a chave, só o texto muda: a chave continua a mesma e anima
  const textoAtual = aviso.querySelector('.aviso-texto');
  if (textoAtual && !!$('#contarMatr') === matrNaGrade.length > 0) {
    textoAtual.innerHTML = texto;
    textoAtual.hidden = !texto;
    if ($('#contarMatr')) $('#contarMatr').checked = historico.contarMatriculadas;
    return;
  }
  if (!texto && !matrNaGrade.length) { aviso.innerHTML = ''; return; }
  aviso.innerHTML = `
    <span class="aviso-texto"${texto ? '' : ' hidden'}>${texto}</span>
    ${matrNaGrade.length ? `<label class="historico-opcao"><input type="checkbox" id="contarMatr" ${historico.contarMatriculadas ? 'checked' : ''}>
      Contar as matriculadas como concluídas, para planejar o próximo semestre</label>` : ''}`;
  $('#contarMatr')?.addEventListener('change', (e) => {
    historico.contarMatriculadas = e.target.checked;
    historico.aplicado = false;
    aplicarHistorico();
  });
}

// resposta de "O que posso cursar", calculada aqui mesmo, sem consultar os bancos
function mostrarDisponiveis(estrutura, feitas) {
  const dados = (opcoes.componentes[estrutura] || [])
    .filter((c) => !feitas.has(c.codigo) && prerequisitosNaGrade(estrutura, c.codigo).every((g) => g.some((a) => feitas.has(a))))
    .map((c) => ({ codigo: c.codigo, nome: c.nome, creditos: Number(c.creditos) || 0 }));
  $('#resultado').hidden = true;
  const html = feitas.size === 0
    ? '<p class="resumo">Marque as disciplinas que você já concluiu, ou importe o seu histórico, e a resposta aparece aqui.</p>'
    : desenharResposta('disponiveis', dados, { estrutura, concluidas: [...feitas] });
  $('#resultado').innerHTML = `<section class="resposta-visual" aria-label="Resposta">${html}</section>`;
}

// ---------------------------------------------------------------------
// "O que posso cursar": disciplinas em etapas, pela ordem dos pré-requisitos
// ---------------------------------------------------------------------
function etapasDaGrade(estrutura) {
  const lista = opcoes.componentes[estrutura] || [];
  const naGrade = new Set(lista.map((c) => c.codigo));
  const memo = {};
  const etapa = (codigo, caminho = new Set()) => {
    if (memo[codigo]) return memo[codigo];
    if (caminho.has(codigo)) return 1;
    const grupos = prerequisitosNaGrade(estrutura, codigo);
    // com alternativas (OU), vale a mais cedo; com várias exigências (E), vale a mais tardia
    const e = grupos.length === 0 ? 1 : 1 + Math.max(...grupos.map((g) =>
      Math.min(...g.map((alt) => (naGrade.has(alt) ? etapa(alt, new Set([...caminho, codigo])) : 0)))));
    return (memo[codigo] = e);
  };
  return lista.map((c) => ({ ...c, etapa: etapa(c.codigo) }));
}

function htmlOptativasTrilha(estrutura) {
  const lista = (opcoes.optativas || {})[estrutura] || [];
  if (!lista.length) return '';
  // uma seção recolhível por área (as mesmas da lista da grade e do desempenho);
  // dentro de cada uma, plano.js põe primeiro as que têm turma no semestre
  const porArea = {};
  lista.forEach((c) => (porArea[areaDaDisciplina(c.codigo)] ||= []).push(c));
  const grupos = [...ORDEM_AREAS, ...Object.keys(porArea).filter((a) => !ORDEM_AREAS.includes(a))]
    .filter((a) => porArea[a]?.length).map((a) => [a, porArea[a]]);
  return `
    <section class="etapa etapa-opt">
      <div class="etapa-marco" aria-hidden="true"><span>+</span></div>
      <div class="etapa-corpo">
        <h4>Optativas <small id="horasOptativas"></small></h4>
        <div class="opt-areas">
          ${grupos.map(([area, itens]) => `
          <details class="comp-grupo opt-area opt-area-trilha" style="--cor:${window.VISUAL_AREAS?.[area]?.cor || 'var(--baoba)'}">
            <summary>
              <span class="des-icone">${window.iconeArea?.(area) || ''}</span>
              <span class="comp-titulo">${esc(area)}</span>
              <span class="comp-conta">${plural(itens.length, 'optativa', 'optativas')}</span>
              <svg class="comp-seta" viewBox="0 0 24 24" aria-hidden="true"><path d="m8 10 4 4 4-4"/></svg>
            </summary>
            <p class="opt-sub opt-sub-oferta" hidden>Com turma em <span class="opt-sub-periodo"></span></p>
            <div class="etapa-itens opt-oferta"></div>
            <p class="opt-sub opt-sub-demais" hidden>Sem turma em <span class="opt-sub-periodo"></span></p>
            <div class="etapa-itens opt-demais">
              ${itens.map((c) => `
                <label class="etiqueta etiqueta-opt" data-codigo="${c.codigo}" data-horas="${horasDe(c.creditos)}">
                  <input type="checkbox" name="concluidas" value="${c.codigo}">
                  <span><code>${c.codigo}</code><b>${esc(bonito(c.nome))}</b><em class="estado"></em></span>
                </label>`).join('')}
            </div>
          </details>`).join('')}
        </div>
      </div>
    </section>`;
}

function desenharTrilha(caixa, estrutura) {
  const porPeriodo = (opcoes.componentes[estrutura] || []).every((c) => c.periodo);
  const itens = porPeriodo
    ? (opcoes.componentes[estrutura] || []).map((c) => ({ ...c, etapa: Number(c.periodo) }))
    : etapasDaGrade(estrutura);
  const total = Math.max(1, ...itens.map((c) => c.etapa));
  const creditosDa = (n) => itens.filter((c) => c.etapa === n).reduce((s, c) => s + (Number(c.creditos) || 0), 0);
  const titulo = (n) => (porPeriodo ? `${n}º período` : `Etapa ${n}`);
  const legenda = (n) => (porPeriodo ? `${horasDe(creditosDa(n))} h`
    : n === 1 ? 'Não exigem nada antes' : `Dependem da etapa ${n - 1}`);
  const dicaLegenda = (n) => (porPeriodo ? ` data-dica="${plural(creditosDa(n), 'crédito', 'créditos')}"` : '');

  caixa.className = 'trilha';
  caixa.innerHTML = Array.from({ length: total }, (_, i) => i + 1).map((n) => `
    <section class="etapa" data-etapa="${n}">
      ${porPeriodo
        ? `<button type="button" class="etapa-marco ponto" data-marcar-etapa="${n}" aria-label="Marcar ou desmarcar o ${n}º período inteiro como concluído"><span data-dica="Marcar o período inteiro como concluído"></span></button>`
        : `<div class="etapa-marco" aria-hidden="true"><span>${n}</span></div>`}
      <div class="etapa-corpo">
        <h4>${titulo(n)} <small${dicaLegenda(n)}>${legenda(n)}</small>
          <button type="button" class="etapa-alternar" aria-expanded="true" aria-label="Mostrar ou esconder as disciplinas do período" hidden></button></h4>
        <div class="etapa-itens">
          ${itens.filter((c) => c.etapa === n).sort((a, b) => a.codigo.localeCompare(b.codigo)).map((c) => `
            <label class="etiqueta" data-codigo="${c.codigo}">
              <input type="checkbox" name="concluidas" value="${c.codigo}">
              <span><code>${c.codigo}</code><b>${esc(bonito(c.nome))}</b><em class="estado"></em></span>
            </label>`).join('')}
        </div>
      </div>
    </section>`).join('') + htmlOptativasTrilha(estrutura);

  const marcadas = () => new Set([...caixa.querySelectorAll('input:checked')].map((i) => i.value));
  const satisfeita = (codigo, feitas) =>
    prerequisitosNaGrade(estrutura, codigo).every((g) => g.some((alt) => feitas.has(alt)));
  const caixaDe = (codigo) => caixa.querySelector(`input[value="${codigo}"]`);
  // Regra da reprovação por nota: quem reprovou SÓ POR NOTA num pré-requisito
  // pode cursá-lo de novo no mesmo semestre da disciplina que ele libera (se ela
  // tiver turma). Reprovou por falta, não pode. Vem do histórico importado.
  const reprovadaPorNota = (c) => (historico?.reprovadasPorNota || []).includes(c);
  // os pré-requisitos que teriam de ser cursados junto (ou null, se algum grupo
  // não fecha nem assim); lista vazia = já está liberada do jeito normal
  const pendentesJunto = (codigo, feitas) => {
    const lista = [];
    for (const g of prerequisitosNaGrade(estrutura, codigo)) {
      if (g.some((alt) => feitas.has(alt))) continue;
      const alt = g.find(reprovadaPorNota);
      if (!alt) return null;
      lista.push(alt);
    }
    return lista;
  };
  // os pré-requisitos que ainda faltam ("A" ou "A ou B" quando há alternativa)
  const avisoFaltam = (codigo, feitas) => {
    const faltam = prerequisitosNaGrade(estrutura, codigo).filter((g) => !g.some((alt) => feitas.has(alt)))
      .map((g) => g.map((alt) => bonito(nomeDe(alt))).join(' ou '));
    return {
      titulo: `Falta concluir ${faltam.join(' e ')}`,
      texto: faltam.length > 1 || /\sou\s/.test(faltam[0] || '') ? `Pré-requisitos de ${bonito(nomeDe(codigo))}` : `Pré-requisito de ${bonito(nomeDe(codigo))}`,
    };
  };
  const podeJunto = (c, feitas) => !satisfeita(c, feitas) && (pendentesJunto(c, feitas) || []).length > 0;
  const liberada = (c, feitas) => satisfeita(c, feitas) || podeJunto(c, feitas);
  const textoJunto = (c, feitas) => {
    const juntas = (pendentesJunto(c, feitas) || []).map((x) => bonito(nomeDe(x)));
    return `Junto com ${juntas.join(' e ')}: você reprovou só por nota, então pode cursar ${juntas.length > 1 ? 'todas' : 'as duas'} no mesmo semestre`;
  };

  // marcar uma disciplina marca o que ela exige (quando não há alternativa)
  const marcarExigidas = (codigo) => {
    prerequisitosNaGrade(estrutura, codigo).forEach((g) => {
      const feitas = marcadas();
      if (g.some((alt) => feitas.has(alt))) return;
      const exigida = caixaDe(g[0]);
      if (g.length === 1 && exigida && !exigida.checked) { exigida.checked = true; marcarExigidas(g[0]); }
    });
  };
  // desmarcar uma disciplina desmarca o que deixou de ser possível
  const desmarcarDependentes = () => {
    let mudou = true;
    while (mudou) {
      mudou = false;
      const feitas = marcadas();
      feitas.forEach((c) => {
        if (!satisfeita(c, feitas)) { caixaDe(c).checked = false; mudou = true; }
      });
    }
  };

  const CHAVE_PLANO = chaveCurso('grade_plano');
  const salvo = Plano.guardado.ler(CHAVE_PLANO, null);
  const doMesmo = salvo && salvo.estrutura === estrutura ? salvo : null;
  const plano = Plano.criar({ estrutura, salvo: doMesmo?.plano, aoMudar: () => atualizar() });

  const atualizar = () => {
    const feitas = marcadas();
    caixa.querySelectorAll('.etiqueta:not(.etiqueta-opt)').forEach((el) => {
      const c = el.dataset.codigo;
      const grupos = prerequisitosNaGrade(estrutura, c);
      const feita = feitas.has(c);
      const livre = liberada(c, feitas);
      el.classList.toggle('concluida', feita);
      el.classList.toggle('liberada', !feita && livre);
      el.classList.toggle('bloqueada', !feita && !livre);
      const faltam = grupos.filter((g) => !g.some((alt) => feitas.has(alt)))
        .map((g) => g.map((alt) => bonito(nomeDe(alt))).join(' ou '));
      el.querySelector('.estado').textContent = feita ? 'Concluída' : !livre ? 'Bloqueada' : 'Liberada';
      el.title = !feita && !livre ? `Falta: ${faltam.join('; ')}` : '';
    });
    // optativas: sem pré-requisitos cadastrados, só contam as horas
    let horasOpt = 0;
    let horasOptPlano = 0;
    caixa.querySelectorAll('.etiqueta-opt').forEach((el) => {
      const feita = feitas.has(el.dataset.codigo);
      const livre = liberada(el.dataset.codigo, feitas);
      el.classList.toggle('concluida', feita);
      el.classList.toggle('bloqueada', !feita && !livre);
      el.querySelector('.estado').textContent = feita ? 'Concluída' : !livre ? 'Bloqueada' : '';
      el.title = !feita && !livre ? `Requer: ${textoRequisitos((((opcoes.optativas || {})[estrutura] || []).find((o) => o.codigo === el.dataset.codigo) || {}).prerequisitos)}` : '';
      if (feita) horasOpt += Number(el.dataset.horas);
      else if (plano.tem(el.dataset.codigo)) horasOptPlano += Number(el.dataset.horas);
    });
    const minimoOpt = ((opcoes.detalhes || {})[estrutura]?.credito_optativas || 0) * 15;
    const marcadorOpt = caixa.querySelector('#horasOptativas');
    if (marcadorOpt) {
      // as que vai cursar entram somadas, em azul, para dar a noção de quanto falta
      const somaOpt = horasOpt + horasOptPlano;
      const vai = horasOptPlano ? ` <span class="horas-plano">+ ${horasOptPlano}</span>` : '';
      marcadorOpt.innerHTML = minimoOpt
        ? `${horasOpt}${vai} de ${minimoOpt} h${horasOpt >= minimoOpt ? ' ✓' : ''}`
        : `${horasOpt}${vai} h`;
      if (horasOptPlano) {
        marcadorOpt.dataset.dica = `${horasOpt} h concluídas + ${horasOptPlano} h que você vai cursar = ${somaOpt} h`
          + (minimoOpt ? (somaOpt >= minimoOpt ? '. Com elas, completa as optativas.' : `. Faltariam ${minimoOpt - somaOpt} h.`) : '');
      } else delete marcadorOpt.dataset.dica;
      marcadorOpt.classList.toggle('completo', minimoOpt > 0 && horasOpt >= minimoOpt);
    }
    const n = feitas.size;
    $('#qtdConcluidas').textContent = n === 0 ? 'Nenhuma marcada' : n === 1 ? '1 marcada' : `${n} marcadas`;
    caixa.querySelectorAll('.etapa[data-etapa]').forEach((sec) => {
      const caixas = [...sec.querySelectorAll('input[name="concluidas"]')];
      const completa = caixas.length > 0 && caixas.every((i) => i.checked);
      sec.classList.toggle('completa', completa);
      // período incompleto se abre sozinho, a não ser que a pessoa o tenha fechado
      if (!completa && !sec.classList.contains('fechada-a-mao')) sec.classList.remove('recolhida');
      const botao = sec.querySelector('.etapa-alternar');
      botao.hidden = false;
      botao.setAttribute('aria-expanded', String(!sec.classList.contains('recolhida')));
    });
    // no mural, a "liberada junto" só fica enquanto a reprovada também estiver nele
    plano.aplicar(caixa, feitas, (c) => liberada(c, feitas),
      (c) => satisfeita(c, feitas) || (podeJunto(c, feitas) && pendentesJunto(c, feitas).every((x) => plano.tem(x))));
    caixa.querySelectorAll('.etiqueta').forEach((el) => {
      const c = el.dataset.codigo;
      if (feitas.has(c) || !podeJunto(c, feitas) || el.classList.contains('conflito') || el.classList.contains('sem-turma')) return;
      el.dataset.dica = textoJunto(c, feitas);
    });
    Desempenho.desenhar(estrutura, feitas, historico?.matriculados || []);
    Plano.guardado.gravar(CHAVE_PLANO, { estrutura, feitas: [...feitas], plano: plano.estado() });
    atualizarProgresso(estrutura, feitas);
    mostrarDisponiveis(estrutura, feitas);
  };

  // ciclo de toques: nada -> cursar no próximo semestre (azul) -> concluída -> nada
  // (a que ainda não está liberada vai direto para concluída)
  const tocar = (codigo) => {
    const entrada = caixaDe(codigo);
    if (!entrada) return;
    // liberada que não pode ir para o mural (sem turma ou choque): explica o
    // motivo no primeiro toque desse tipo; depois, só a cada 3 toques na mesma
    let motivo = null;
    let aviso = null;
    if (!plano.tem(codigo) && satisfeita(codigo, marcadas())) {
      const porque = plano.porQueNao(codigo);
      if (porque) {
        toquesSemMural[codigo] = (toquesSemMural[codigo] || 0) + 1;
        // a do primeiro aviso conta de 3 em 3 a partir dele (1º, 4º, 7º...);
        // as outras, a partir do zero (3º, 6º, 9º...)
        if (!avisouSemMural) { avisouSemMural = true; primeiraSemMural = codigo; motivo = porque; }
        else if ((toquesSemMural[codigo] - (codigo === primeiraSemMural ? 1 : 0)) % 3 === 0) motivo = porque;
      }
    }
    if (plano.tem(codigo)) {
      plano.remover(codigo);
      // ia para concluída, mas falta concluir um pré-requisito (ela estava no
      // mural pela regra da reprovação por nota): sai do mural e o aviso explica
      if (!satisfeita(codigo, marcadas())) motivo = avisoFaltam(codigo, marcadas());
      else entrada.checked = true;
    } else if (entrada.checked) {
      entrada.checked = false;
      desmarcarDependentes();
    } else if (podeJunto(codigo, marcadas())) {
      // liberada pela regra da reprovação por nota: entra no mural junto com a
      // reprovada; se uma das duas não couber, nenhuma entra e o motivo aparece
      const novas = pendentesJunto(codigo, marcadas()).filter((x) => !plano.tem(x));
      const naoCabe = novas.find((x) => !plano.adicionar(x));
      if (naoCabe) {
        const porque = plano.porQueNao(naoCabe);
        novas.forEach((x) => plano.remover(x));
        motivo = { titulo: `Precisa cursar junto ${bonito(nomeDe(naoCabe))}`, texto: porque ? porque.titulo : 'Ela não cabe no mural' };
      } else if (!plano.adicionar(codigo)) {
        motivo = plano.porQueNao(codigo);
        novas.forEach((x) => plano.remover(x));
      } else if (novas.length) {
        aviso = { titulo: `${novas.map((x) => bonito(nomeDe(x))).join(' e ')} entrou junto`, texto: 'Reprovou só por nota: pode cursar as duas' };
      }
    } else if (satisfeita(codigo, marcadas())) {
      // sem turma no semestre ou chocando horário, não entra no mural:
      // o toque segue o ciclo e marca como concluída (antes não fazia nada)
      if (!plano.adicionar(codigo)) {
        entrada.checked = true;
        marcarExigidas(codigo);
        plano.foiConcluida();
      }
    } else {
      // bloqueada: não marca nada; o aviso diz qual pré-requisito falta concluir
      motivo = avisoFaltam(codigo, marcadas());
    }
    atualizar();
    if (motivo) avisoCentral(motivo.titulo, motivo.texto);
    else if (aviso) avisoCentral(aviso.titulo, aviso.texto);
  };
  caixa.onchange = null;
  // recolhe os períodos já completos (depois de importar o histórico ou ao reabrir a página)
  const recolherCompletos = () => {
    caixa.querySelectorAll('.etapa.completa').forEach((sec) => sec.classList.add('recolhida'));
    atualizar();
  };
  // abre ou fecha as disciplinas de um período, com a altura acompanhando
  const alternarPeriodo = (sec) => {
    const itens = sec.querySelector('.etapa-itens');
    const botao = sec.querySelector('.etapa-alternar');
    const fechar = !sec.classList.contains('recolhida');
    itens.getAnimations().forEach((a) => a.cancel());
    sec.classList.toggle('fechada-a-mao', fechar);
    botao?.setAttribute('aria-expanded', String(!fechar));
    if (semAnimacao()) { sec.classList.toggle('recolhida', fechar); return; }
    const suave = { duration: 280, easing: 'cubic-bezier(.45,0,.2,1)' };
    itens.style.overflow = 'hidden';
    if (fechar) {
      const h = itens.getBoundingClientRect().height;
      itens.animate([{ height: `${h}px`, opacity: 1 }, { height: '0px', opacity: 0 }], suave)
        .finished.then(() => { sec.classList.add('recolhida'); itens.style.overflow = ''; }, () => { itens.style.overflow = ''; });
    } else {
      sec.classList.remove('recolhida');
      const h = itens.getBoundingClientRect().height;
      itens.animate([{ height: '0px', opacity: 0 }, { height: `${h}px`, opacity: 1 }], suave)
        .finished.then(() => { itens.style.overflow = ''; }, () => { itens.style.overflow = ''; });
    }
  };
  caixa.onclick = (e) => {
    // a seta ou o nome do período (o número de horas ao lado só mostra a dica)
    const alternar = e.target.closest('.etapa-alternar')
      || (!e.target.closest('small') && e.target.closest('.etapa[data-etapa] h4'));
    if (alternar) {
      alternarPeriodo(alternar.closest('.etapa'));
      return;
    }
    // o ponto do período marca (ou desmarca) todas as disciplinas dele
    const marco = e.target.closest('[data-marcar-etapa]');
    if (marco) {
      const sec = marco.closest('.etapa');
      const entradas = [...sec.querySelectorAll('.etiqueta:not(.etiqueta-opt) input')];
      const todas = entradas.length && entradas.every((i) => i.checked);
      if (todas) {
        entradas.forEach((i) => { i.checked = false; });
        desmarcarDependentes();
      } else {
        entradas.forEach((i) => {
          if (plano.tem(i.value)) plano.remover(i.value);
          i.checked = true;
          marcarExigidas(i.value);
        });
      }
      marco.querySelector('span').dataset.dica = todas ? 'Marcar o período inteiro como concluído' : 'Desmarcar o período inteiro';
      atualizar();
      // período completo pelo ponto: ele já se recolhe
      if (!todas && sec.classList.contains('completa')) {
        sec.classList.add('recolhida');
        sec.querySelector('.etapa-alternar')?.setAttribute('aria-expanded', 'false');
      }
      return;
    }
    const etiqueta = e.target.closest('.etiqueta');
    if (!etiqueta || !caixa.contains(etiqueta)) return;
    e.preventDefault();
    tocar(etiqueta.dataset.codigo);
  };
  $('#limparConcluidas').onclick = () => {
    plano.limpar();
    caixa.querySelectorAll('input').forEach((i) => (i.checked = false));
    historico = null;
    $('#avisoHistorico').className = 'historico-aviso';
    $('#avisoHistorico').textContent = '';
    atualizar();
  };
  trilhaAtual = {
    marcar(codigos, { animar = false } = {}) {
      const lista = new Set(codigos);
      caixa.querySelectorAll('.etapa').forEach((sec) => sec.classList.remove('recolhida', 'recolhendo', 'fechada-a-mao'));
      const novas = [];
      caixa.querySelectorAll('input').forEach((i) => {
        if (lista.has(i.value) && !i.checked) novas.push(i.closest('.etiqueta'));
        i.checked = lista.has(i.value);
      });
      atualizar();
      if (!animar || !novas.length || semAnimacao()) { recolherCompletos(); return; }
      // importação: os cartões se preenchem um a um, na ordem dos períodos;
      // depois, cada período completo se fecha em sequência
      const passo = Math.min(55, 1600 / novas.length);
      novas.forEach((el, n) => {
        el.style.setProperty('--atraso', `${Math.round(n * passo)}ms`);
        el.classList.add('enchendo');
      });
      const fim = novas.length * passo + 650;
      setTimeout(() => {
        novas.forEach((el) => { el.classList.remove('enchendo'); el.style.removeProperty('--atraso'); });
        const completas = [...caixa.querySelectorAll('.etapa.completa')];
        completas.forEach((sec, n) => setTimeout(() => {
          sec.classList.add('recolhendo');
          setTimeout(() => { sec.classList.remove('recolhendo'); sec.classList.add('recolhida'); atualizar(); }, 320);
        }, n * 140));
      }, fim);
    },
  };
  // o histórico guardado vem antes do primeiro desenho: a regra da reprovação
  // por nota depende dele para mostrar o que já pode ser cursado junto
  if (!historico) {
    const guardado = lerHistoricoGuardado();
    if (guardado) historico = { ...guardado, aplicado: true, notasImportadas: true };
  }
  if (doMesmo?.feitas?.length) {
    const lista = new Set(doMesmo.feitas);
    caixa.querySelectorAll('input').forEach((i) => (i.checked = lista.has(i.value)));
  }
  atualizar();
  if (doMesmo?.feitas?.length) recolherCompletos();
  aplicarHistorico();
}

function lerParametros() {
  const p = {};
  for (const campo of consultaAtual().campos) {
    if (campo.tipo === 'concluidas') {
      p.concluidas = [...document.querySelectorAll('#etiquetas input:checked')].map((i) => i.value);
    } else {
      p[campo.nome] = $(`#frase [name="${campo.nome}"]`)?.value ?? '';
    }
  }
  return p;
}

// ---------------------------------------------------------------------
// Execução e resposta
// ---------------------------------------------------------------------
// agenda a consulta (com espera curta enquanto a pessoa digita)
let espera = null;
let pedido = 0;
function agendar(ms) {
  clearTimeout(espera);
  espera = setTimeout(executar, ms);
}

// respostas já buscadas nesta visita (a grade não muda enquanto a página
// está aberta). Serve para a troca "Precisa antes" ↔ "Libera depois" ser
// imediata: o outro lado é buscado de antemão.
const respostasGuardadas = new Map();
function buscarConsulta(tipo, parametros) {
  const chave = `${tipo}|${JSON.stringify(Object.keys(parametros || {}).sort().map((k) => [k, parametros[k]]))}`;
  if (!respostasGuardadas.has(chave)) {
    if (respostasGuardadas.size > 60) respostasGuardadas.delete(respostasGuardadas.keys().next().value);
    const pedidoRede = fetch('/api/consulta', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tipo, parametros }),
    }).then(async (r) => ({ ok: r.ok, corpo: await r.json() }));
    // erro não fica guardado: a próxima tentativa vai à rede de novo
    pedidoRede.then((x) => { if (!x.ok) respostasGuardadas.delete(chave); }, () => respostasGuardadas.delete(chave));
    respostasGuardadas.set(chave, pedidoRede);
  }
  return respostasGuardadas.get(chave);
}
function adiantarOutroLado() {
  if (abaDe(tipoAtual) !== 'prerequisitos' || !ultimoContexto?.codigo) return;
  buscarConsulta(tipoAtual === 'libera' ? 'prerequisitos' : 'libera', ultimoContexto).catch(() => {});
}

async function executar() {
  if (!consultaAtual() || consultaAtual().id === 'disponiveis') return;
  const meu = ++pedido;
  ultimoContexto = lerParametros();
  $('#erroForm').textContent = '';
  $('#resultado').classList.add('carregando');
  try {
    const { ok, corpo } = await buscarConsulta(tipoAtual, ultimoContexto);
    if (meu !== pedido) return;            // chegou uma resposta mais nova
    if (!ok) { cancelarSaidaCadeia(); $('#erroForm').textContent = corpo.erro; return; }
    await prontoParaTrocar();
    if (meu !== pedido) return;
    mostrar(corpo.dados);
    adiantarOutroLado();
  } catch {
    if (meu === pedido) cancelarSaidaCadeia();
    if (meu === pedido) $('#erroForm').textContent = 'O servidor não respondeu. Tente de novo em alguns segundos.';
  } finally {
    if (meu === pedido) $('#resultado').classList.remove('carregando');
  }
}

function mostrar(dados) {
  $('#resultado').hidden = false;
  fecharDetalhe();
  cadeiasNaTela = [];
  mapasNaTela = [];
  const alturaAntes = $('#resultado .resposta-visual')?.getBoundingClientRect().height;
  $('#resultado').innerHTML = `<section class="resposta-visual" aria-label="Resposta">
    ${desenharResposta(tipoAtual, dados, ultimoContexto)}</section>`;
  prepararLigacoes();
  prepararMapas();
  entrarCadeia(alturaAntes);
  // as missões de "primeiros passos" escutam isto
  document.dispatchEvent(new CustomEvent('grade:resposta', { detail: { tipo: tipoAtual } }));
  if (ancoraPendente) {
    const alvo = document.getElementById(ancoraPendente);
    ancoraPendente = null;
    if (alvo?.tagName === 'DETAILS') alvo.open = true;
    alvo?.scrollIntoView({ behavior: semAnimacao() ? 'auto' : 'smooth', block: 'start' });
  }
}

// ---------------------------------------------------------------------
// Cadeia completa de pré-requisitos (expande até a base)
// ---------------------------------------------------------------------
function prerequisitosNaGrade(estrutura, codigo) {
  const c = [...(opcoes.componentes[estrutura] || []), ...((opcoes.optativas || {})[estrutura] || [])]
    .find((x) => x.codigo === codigo);
  return lerGrupos(c?.prerequisitos);
}

function montarCadeia(alvo, estrutura, gruposDiretos) {
  const nos = new Map();
  const arestas = new Map();
  const ligar = (de, para, nivel) => arestas.set(`${de}>${para}`, { de, para, nivel });
  const visitar = (codigo, nivel, elemento, caminho) => {
    const grupos = codigo === alvo ? gruposDiretos : prerequisitosNaGrade(estrutura, codigo);
    grupos.forEach((g, gi) => {
      if (g.length === 1) {
        const c = g[0];
        if (caminho.has(c)) return;
        const id = `n-${c}`;
        const no = nos.get(id) || { id, tipo: 'disc', codigo: c, nivel: 0 };
        no.nivel = Math.max(no.nivel, nivel + 1);
        nos.set(id, no);
        ligar(id, elemento, nivel + 1);
        visitar(c, nivel + 1, id, new Set([...caminho, c]));
      } else {
        const id = `g-${codigo}-${gi}`;
        const no = nos.get(id) || { id, tipo: 'grupo', codigos: g, nivel: 0 };
        no.nivel = Math.max(no.nivel, nivel + 1);
        nos.set(id, no);
        ligar(id, elemento, nivel + 1);
        g.forEach((alt) => { if (!caminho.has(alt)) visitar(alt, nivel + 1, `${id}-${alt}`, new Set([...caminho, alt])); });
      }
    });
  };
  visitar(alvo, 0, 'alvo', new Set([alvo]));
  const lista = [...nos.values()];
  const codigos = new Set(lista.flatMap((n) => (n.tipo === 'disc' ? [n.codigo] : n.codigos)));
  const niveis = Math.max(0, ...lista.map((n) => n.nivel));
  // o pulso sai da disciplina escolhida (direita) e vai até a base (esquerda), nível a nível
  const listaArestas = [...arestas.values()].map((a) => ({ ...a, ordem: a.nivel - 1 }));
  return { nos: lista, arestas: listaArestas, niveis, total: codigos.size, inverso: true };
}

// a disciplina é optativa nesta grade? (a mesma pode ser obrigatória em outra)
function ehOptativa(estrutura, codigo) {
  return !!estrutura && ((opcoes.optativas || {})[estrutura] || []).some((o) => o.codigo === codigo);
}
const SELO_OPTATIVA = '<span class="selo selo-opt">optativa</span>';

function htmlNo(codigo, estrutura, id, classe = '') {
  return `<button type="button" class="no ${classe}" data-no="${id}" data-ver-prereq="${esc(codigo)}" data-estrutura="${esc(estrutura)}"
      title="Ver os pré-requisitos de ${esc(bonito(nomeDe(codigo)))}">
      <code class="chip-cod">${esc(codigo)}</code><span class="no-nome">${esc(bonito(nomeDe(codigo)))}</span>${ehOptativa(estrutura, codigo) ? SELO_OPTATIVA : ''}</button>`;
}

function desenharCadeia(ctx, dados) {
  const alvo = ctx.codigo;
  const nomeAlvo = bonito(nomeDe(alvo));
  const diretos = dados.map((l) => l.exigencia.split(' OU '));
  const cadeia = montarCadeia(alvo, ctx.estrutura, diretos);
  const idCadeia = registrarCadeia(cadeia);

  const obrig = diretos.filter((g) => g.length === 1).length;
  const partes = [];
  if (obrig) partes.push(`<strong>${plural(obrig, 'disciplina exigida', 'disciplinas exigidas')}</strong>`);
  diretos.filter((g) => g.length > 1).forEach((g) => partes.push(`<strong>uma entre ${g.length} alternativas</strong>`));

  let resumo;
  if (diretos.length === 0) {
    resumo = `<strong>${esc(nomeAlvo)}</strong> não tem pré-requisito na grade ${nomeGrade(ctx.estrutura)}. Dá para cursar a qualquer momento.`;
  } else {
    resumo = `Para fazer <strong>${esc(nomeAlvo)}</strong> na grade ${nomeGrade(ctx.estrutura)}, você precisa ter cursado ${partes.join(' e ')}.`;
    resumo += cadeia.niveis > 1
      ? ` Contando os pré-requisitos dos pré-requisitos, a cadeia envolve <strong>${plural(cadeia.total, 'disciplina', 'disciplinas')}</strong> em <strong>${cadeia.niveis} etapas</strong>.`
      : ' Nenhuma delas exige outra disciplina antes.';
  }

  const colunas = [];
  for (let n = cadeia.niveis; n >= 1; n--) {
    const doNivel = cadeia.nos.filter((x) => x.nivel === n)
      .sort((a, b) => (a.codigo || a.codigos[0]).localeCompare(b.codigo || b.codigos[0]));
    const rotulo = n === 1 ? 'Exigidas diretamente' : n === cadeia.niveis ? 'Base da cadeia' : 'Antes disso';
    colunas.push(`<div class="coluna"><span class="coluna-rotulo">${rotulo}</span><div class="coluna-nos">
      ${doNivel.map((x) => x.tipo === 'disc'
        ? htmlNo(x.codigo, ctx.estrutura, x.id)
        : `<div class="no-grupo" data-no="${x.id}"><span class="no-grupo-rotulo">Basta uma</span>
            ${x.codigos.map((c) => htmlNo(c, ctx.estrutura, `${x.id}-${c}`, 'no-mini')).join('<span class="ou">ou</span>')}</div>`
      ).join('')}</div></div>`);
  }
  colunas.push(`<div class="coluna coluna-alvo"><span class="coluna-rotulo">Sua escolha</span><div class="coluna-nos">
    <button type="button" class="no no-alvo" data-no="alvo" data-ver-detalhe="${esc(alvo)}" data-estrutura="${esc(ctx.estrutura)}" data-dica="Ver ementa e detalhes"><code class="chip-cod">${esc(alvo)}</code><span class="no-nome">${esc(nomeAlvo)}</span>${ehOptativa(ctx.estrutura, alvo) ? SELO_OPTATIVA : ''}</button>
  </div></div>`);

  return `<p class="resumo">${resumo}</p>
    <div class="cadeia"><div class="cadeia-palco cadeia-requer" data-cadeia="${idCadeia}">
      <svg class="ligacoes" aria-hidden="true"></svg>
      ${diretos.length ? colunas.join('') : colunas[colunas.length - 1]}
    </div></div>
    <p class="dica-clique">${diretos.length ? 'Toque numa disciplina para ver a cadeia dela, ou na sua escolha (em destaque) para ver a ementa.' : 'Toque na disciplina para ver a ementa.'}</p>`;
}

// ---------------------------------------------------------------------
// "Grade completa": mapa por período, com fios entre as disciplinas.
// Passar o mouse enche de azul os fios do que a disciplina libera;
// clicar segue o fluxo pelos níveis seguintes.
// ---------------------------------------------------------------------
let mapasNaTela = [];

function desenharGradeFluxo(ctx, dados) {
  const comReq = dados.filter((l) => l.prerequisitos !== '—').length;
  const filtro = { com: 'com pré-requisito', sem: 'sem pré-requisito' }[ctx.filtro] || '';
  if (dados.length === 0) return '<p class="resumo">Nenhuma disciplina com esse filtro.</p>';

  const semPeriodo = dados.some((l) => !l.periodo);
  const periodos = [...new Set(dados.map((l) => l.periodo || 0))].sort((a, b) => a - b);
  const colunas = Math.max(...periodos.map((p) => dados.filter((l) => (l.periodo || 0) === p).length));
  const mostradas = new Set(dados.map((l) => l.codigo));
  const arestas = [];
  dados.forEach((l) => lerGrupos(l.prerequisitos).forEach((g) => g.forEach((alt) => {
    if (mostradas.has(alt)) arestas.push({ de: alt, para: l.codigo, alt: g.length > 1 });
  })));
  const id = mapasNaTela.push({ arestas }) - 1;

  const resumo = `A grade ${nomeGrade(ctx.estrutura)} tem <strong>${plural(dados.length, `disciplina ${filtro}`.trim(), `disciplinas ${filtro}`.trim())}</strong>`
    + (semPeriodo ? '' : ` em <strong>${plural(periodos.length, 'período', 'períodos')}</strong>`)
    + `, somando <strong>${plural(somaCreditos(dados), 'crédito', 'créditos')}</strong>`
    + (ctx.filtro === 'todos' ? `. ${comReq} delas exigem alguma disciplina antes.` : '.');

  const linhas = periodos.map((p) => {
    const doPeriodo = dados.filter((l) => (l.periodo || 0) === p).sort((a, b) => a.codigo.localeCompare(b.codigo));
    return `<div class="mapa-periodo" data-periodo="${p}">
      <div class="mapa-rotulo">${p ? `<b>${p}º</b><span>período</span>` : '<span>sem período</span>'}<small data-dica="${plural(somaCreditos(doPeriodo), 'crédito', 'créditos')}">${horasDe(somaCreditos(doPeriodo))} h</small></div>
      <div class="mapa-linha">${doPeriodo.map((l) => `
        <button type="button" class="mapa-disc" data-cod="${esc(l.codigo)}" title="${esc(bonito(l.nome))}">
          <code class="chip-cod">${esc(l.codigo)}</code>
          <span class="mapa-nome">${esc(bonito(l.nome))}</span>
          <span class="mapa-cred">${horasDe(l.creditos)} h · até ${limiteFaltas(l.creditos)} faltas</span>
        </button>`).join('')}</div>
    </div>`;
  }).join('');

  return `<p class="resumo">${resumo}</p>
    ${semPeriodo ? '<p class="aviso-fonte">Os períodos ainda não estão no banco. Rode o script de períodos para organizar a grade por semestre.</p>' : ''}
    <ul class="dica-mapa so-mouse" aria-label="Como usar o mapa">
      <li><span class="dica-ponto azul"></span><b>1 clique</b> o que libera</li>
      <li><span class="dica-ponto verde"></span><b>2 cliques</b> pré-requisitos</li>
      <li><b>3 cliques</b> solta</li>
    </ul>
    <ul class="dica-mapa so-toque" aria-label="Como usar o mapa">
      <li><span class="dica-ponto azul raso"></span><b>1 toque</b> o que libera</li>
      <li><span class="dica-ponto azul"></span><b>2 toques</b> fluxo completo</li>
      <li><span class="dica-ponto verde"></span><b>3 toques</b> pré-requisitos</li>
    </ul>
    <div class="mapa-rolagem"><div class="mapa" data-mapa="${id}" data-estrutura="${esc(ctx.estrutura)}" style="--colunas:${colunas}">
      <svg class="mapa-fios" aria-hidden="true"><g class="fios-base"></g><g class="fios-ativos"></g></svg>
      ${linhas}
    </div></div>
    ${(ctx.filtro || 'todos') === 'todos' ? htmlOptativas(ctx.estrutura) + htmlComplementares(ctx.estrutura) : ''}`;
}

// optativas criadas depois do PPC: o pré-requisito delas não está no banco
const OPTATIVAS_FORA_DO_PPC = new Set([
  'CCA0405', 'CCA0406', 'CCA0407', 'CCA0408', 'TAD0066', 'TAD0067',
  'TAD0068', 'TAD0069', 'TAD0070', 'TAD0072', 'TAD0473',
]);

// 'TAD0103 E (TAD0009 OU TAD0102)' -> 'Banco de Dados e Programação… ou Algoritmos…'
function textoRequisitos(texto) {
  return lerGrupos(texto).map((g) => g.map((c) => bonito(nomeDe(c))).join(' ou ')).join(' e ');
}

// optativas da grade: barra fechada embaixo do mapa; ao abrir, uma seção por
// área (as mesmas do gráfico de desempenho, em public/planejamento.js)
const ORDEM_AREAS = ['Programação', 'Engenharia de Software', 'Dados e IA', 'Infraestrutura e Sistemas', 'Matemática e Estatística', 'Formação geral'];
function areaDaDisciplina(codigo) {
  const areas = window.PLANEJAMENTO?.AREAS || {};
  return Object.keys(areas).find((a) => areas[a].includes(codigo)) || 'Formação geral';
}
function htmlOptativas(estrutura) {
  const lista = (opcoes.optativas || {})[estrutura] || [];
  if (!lista.length) return '';
  const det = (opcoes.detalhes || {})[estrutura];
  const minimo = det ? det.credito_optativas * 15 : null;
  const porArea = {};
  lista.forEach((o) => (porArea[areaDaDisciplina(o.codigo)] ||= []).push(o));
  const grupos = [...ORDEM_AREAS, ...Object.keys(porArea).filter((a) => !ORDEM_AREAS.includes(a))]
    .filter((a) => porArea[a]?.length).map((a) => [a, porArea[a]]);
  const semInformacao = lista.some((o) => OPTATIVAS_FORA_DO_PPC.has(o.codigo));
  const item = (o) => {
    const req = textoRequisitos(o.prerequisitos);
    const asterisco = OPTATIVAS_FORA_DO_PPC.has(o.codigo) ? ' <span class="opt-asterisco" title="Criada depois do PPC: confira o pré-requisito no SIGAA">*</span>' : '';
    // tocar abre o painel da disciplina, igual aos cartões do mapa
    return `<li><button type="button" class="opt-item" data-ver-opt="${esc(o.codigo)}" data-dica="Ver ementa e detalhes"><span class="opt-nome"><span class="opt-nome-texto">${esc(bonito(o.nome))}</span>${asterisco}${req ? `<small class="opt-req">requer ${esc(req)}</small>` : ''}</span><span class="opt-horas">${horasDe(o.creditos)} h</span></button></li>`;
  };
  return `
    <details class="optativas" id="secao-optativas" data-estrutura="${esc(estrutura)}">
      <summary>
        <span class="opt-titulo">Optativas</span>
        <span class="opt-meta">${minimo ? `${minimo} h exigidas · ` : ''}${plural(lista.length, 'opção', 'opções')}</span>
        <svg class="comp-seta" viewBox="0 0 24 24" aria-hidden="true"><path d="m8 10 4 4 4-4"/></svg>
      </summary>
      <div class="opt-corpo">
        ${grupos.map(([area, itens]) => `
          <details class="comp-grupo opt-area" style="--cor:${window.VISUAL_AREAS?.[area]?.cor || 'var(--baoba)'}">
            <summary>
              <span class="des-icone">${window.iconeArea?.(area) || ''}</span>
              <span class="comp-titulo">${esc(area)}</span>
              <span class="comp-conta">${plural(itens.length, 'optativa', 'optativas')}</span>
              <svg class="comp-seta" viewBox="0 0 24 24" aria-hidden="true"><path d="m8 10 4 4 4-4"/></svg>
            </summary>
            <ul class="opt-lista">${itens.map(item).join('')}</ul>
          </details>`).join('')}
        ${semInformacao ? '<p class="opt-rodape"><span class="opt-asterisco">*</span> criada depois do PPC: confira o pré-requisito no SIGAA</p>' : ''}
      </div>
    </details>`;
}

// caminho com cantos arredondados passando pelos pontos dados
function caminhoArredondado(pontos, raio = 9) {
  let d = `M ${pontos[0][0]} ${pontos[0][1]}`;
  for (let i = 1; i < pontos.length - 1; i++) {
    const [ax, ay] = pontos[i - 1]; const [bx, by] = pontos[i]; const [cx, cy] = pontos[i + 1];
    const l1 = Math.hypot(bx - ax, by - ay); const l2 = Math.hypot(cx - bx, cy - by);
    if (l1 < 0.5 || l2 < 0.5) continue;
    const r = Math.min(raio, l1 / 2, l2 / 2);
    const p1 = [bx - ((bx - ax) / l1) * r, by - ((by - ay) / l1) * r];
    const p2 = [bx + ((cx - bx) / l2) * r, by + ((cy - by) / l2) * r];
    d += ` L ${p1[0].toFixed(1)} ${p1[1].toFixed(1)} Q ${bx.toFixed(1)} ${by.toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  const ultimo = pontos[pontos.length - 1];
  return `${d} L ${ultimo[0].toFixed(1)} ${ultimo[1].toFixed(1)}`;
}

// desenha os fios pelos corredores entre os cartões, como no diagrama da grade
function desenharFios(mapa) {
  // um mapa que já saiu da tela não é redesenhado (os dados agora são de outro mapa)
  if (!mapa.isConnected) { mapa._observador?.disconnect(); return; }
  const dadosMapa = mapasNaTela[Number(mapa.dataset.mapa)];
  if (!dadosMapa) return;
  // mede o mapa sem o SVG: com o tamanho antigo, ele mesmo segurava o mapa
  // largo depois de girar a tela ou encolher a janela
  const svg = mapa.querySelector('.mapa-fios');
  const larguraAntes = svg.getAttribute('width');
  const alturaAntes = svg.getAttribute('height');
  svg.setAttribute('width', 0);
  svg.setAttribute('height', 0);
  const largura = mapa.scrollWidth;
  const altura = mapa.scrollHeight;
  // só redesenha quando o tamanho muda de verdade
  const chave = `${mapa.clientWidth}x${largura}x${altura}`;
  if (mapa._chave === chave) {
    svg.setAttribute('width', larguraAntes);
    svg.setAttribute('height', alturaAntes);
    return;
  }
  mapa._chave = chave;
  const base = mapa.getBoundingClientRect();
  svg.setAttribute('width', largura);
  svg.setAttribute('height', altura);
  const rel = (r) => ({ l: r.left - base.left, r: r.right - base.left, t: r.top - base.top, b: r.bottom - base.top, w: r.width });
  const linhas = [...mapa.querySelectorAll('.mapa-periodo')].map((el) => rel(el.getBoundingClientRect()));
  const cartao = {};
  mapa.querySelectorAll('.mapa-disc').forEach((el) => {
    const linha = [...mapa.querySelectorAll('.mapa-periodo')].indexOf(el.closest('.mapa-periodo'));
    cartao[el.dataset.cod] = { ...rel(el.getBoundingClientRect()), linha };
  });
  const estiloLinha = getComputedStyle(mapa.querySelector('.mapa-linha'));
  const vaoColuna = parseFloat(estiloLinha.columnGap) || 24;
  const vaoLinha = parseFloat(estiloLinha.rowGap) || 12;
  // centro de cada período (no celular, os fios descem pelo corredor entre as duas colunas)
  const centros = [...mapa.querySelectorAll('.mapa-linha')].map((el) => {
    const r = el.getBoundingClientRect();
    return (r.left + r.right) / 2 - base.left;
  });
  const celular = ehCelular();
  const corredor = (i) => (linhas[i].b + linhas[i + 1].t) / 2;   // espaço entre o período i e o seguinte

  // espalha os pontos de saída e de chegada em cada cartão
  const saidas = {}; const chegadas = {};
  dadosMapa.arestas.forEach((a) => { (saidas[a.de] ||= []).push(a); (chegadas[a.para] ||= []).push(a); });
  Object.values(saidas).forEach((l) => l.sort((x, y) => cartao[x.para].l - cartao[y.para].l));
  Object.values(chegadas).forEach((l) => l.sort((x, y) => cartao[x.de].l - cartao[y.de].l));

  const fios = dadosMapa.arestas.map((a, n) => {
    const s = cartao[a.de]; const t = cartao[a.para];
    if (!s || !t || t.linha <= s.linha) return '';
    const iS = saidas[a.de].indexOf(a); const iT = chegadas[a.para].indexOf(a);
    const sx = s.l + (s.w * (iS + 1)) / (saidas[a.de].length + 1);
    const tx = t.l + (t.w * (iT + 1)) / (chegadas[a.para].length + 1);
    const desvio = ((n % 5) - 2) * 3;                    // evita fios exatamente sobrepostos
    const y1 = corredor(s.linha) + desvio;
    let pontos;
    if (celular) {
      // celular: sai por baixo do cartão, anda pelo vão até o corredor central,
      // desce por ele (sem passar por trás de outros cartões) e entra por cima do destino
      const d2 = ((n % 5) - 2) * 2;
      const corredorS = centros[s.linha] + d2;
      const corredorT = centros[t.linha] + d2;
      const yS = s.b + vaoLinha / 2;
      const yT = t.t - vaoLinha / 2;
      pontos = [[sx, s.b], [sx, yS], [corredorS, yS], [corredorS, y1], [corredorT, y1], [corredorT, yT], [tx, yT], [tx, t.t]];
    } else if (t.linha === s.linha + 1) {
      pontos = [[sx, s.b], [sx, y1], [tx, y1], [tx, t.t]];
    } else {
      const y2 = corredor(t.linha - 1) + desvio;
      const cx = Math.max(t.l - vaoColuna / 2 + desvio, 3);   // desce pelo vão à esquerda do cartão de destino
      pontos = [[sx, s.b], [sx, y1], [cx, y1], [cx, y2], [tx, y2], [tx, t.t]];
    }
    a.d = caminhoArredondado(pontos);
    a.dInverso = caminhoArredondado([...pontos].reverse());   // para o fluxo de pré-requisitos
    return `<path class="fio ${a.alt ? 'alt' : ''}" d="${a.d}"/>`;
  }).join('');
  svg.querySelector('.fios-base').innerHTML = fios;
  // se havia um fluxo aceso, refaz com os fios nas posições novas
  if (mapa._fonte) ativarFluxo(mapa, mapa._fonte, mapa._cascata, true, mapa._sentido);
}

function limparFluxo(mapa) {
  (mapa._timers || []).forEach(clearTimeout);
  mapa._timers = [];
  mapa._fonte = null;
  mapa.classList.remove('focando', 'modo-requer');
  mapa.querySelector('.fios-ativos').innerHTML = '';
  mapa.querySelectorAll('.fonte-ativa, .alcancado, .emissor').forEach((el) => {
    el.classList.remove('fonte-ativa', 'alcancado', 'emissor');
    el.style.removeProperty('--tom');
  });
}

// enche os fios de azul a partir da disciplina; com "cascata", segue nível a nível
// sentido "libera": azul, da disciplina para o que ela libera (para baixo)
// sentido "requer": verde, da disciplina para os pré-requisitos dela (para cima)
function ativarFluxo(mapa, codigo, cascata, refazer = false, sentido = 'libera') {
  const dadosMapa = mapasNaTela[Number(mapa.dataset.mapa)];
  if (!dadosMapa) return;
  if (!refazer && mapa._fonte === codigo && !cascata) return;
  if (!refazer && mapa._fonte === codigo && cascata && mapa._cascata) return;
  limparFluxo(mapa);
  mapa._fonte = codigo;
  mapa._cascata = cascata;
  mapa._sentido = sentido;
  const inverso = sentido === 'requer';
  mapa.classList.add('focando');
  if (inverso) mapa.classList.add('modo-requer');
  mapa.querySelector(`.mapa-disc[data-cod="${codigo}"]`)?.classList.add('fonte-ativa');

  const reduzir = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DUR = reduzir ? 0 : 650;
  const TONS = 6;
  const ativos = mapa.querySelector('.fios-ativos');
  const cartaoDe = (c) => mapa.querySelector(`.mapa-disc[data-cod="${c}"]`);
  // cada disciplina que solta fios ganha o próximo tom de azul da sequência
  let proximoTom = 0;
  const tomDe = {};
  const paleta = inverso ? 'verde' : 'tom';
  const tomPara = (c) => (tomDe[c] ??= `var(--${paleta}-${(proximoTom++ % TONS) + 1})`);
  // no sentido inverso, o fio sai da disciplina que exige e chega no pré-requisito
  const origem = (a) => (inverso ? a.para : a.de);
  const destino = (a) => (inverso ? a.de : a.para);
  const caminho = (a) => (inverso ? a.dInverso : a.d);

  const visitados = new Set([codigo]);
  let fronteira = [codigo];
  let nivel = 0;
  while (fronteira.length) {
    const arestas = dadosMapa.arestas
      .filter((a) => fronteira.includes(origem(a)) && a.d)
      .sort((x, y) => fronteira.indexOf(origem(x)) - fronteira.indexOf(origem(y)));
    if (!arestas.length) break;
    const atraso = nivel * DUR;
    // o cartão que solta fios passa a ter a borda na cor dos fios dele
    [...new Set(arestas.map(origem))].forEach((emissor) => {
      const tom = tomPara(emissor);
      if (emissor !== codigo) {
        mapa._timers.push(setTimeout(() => {
          const el = cartaoDe(emissor);
          if (el) { el.style.setProperty('--tom', tom); el.classList.add('emissor'); }
        }, atraso));
      }
    });
    arestas.forEach((a) => {
      const tom = tomPara(origem(a));
      // o brilho é um halo (traço largo e translúcido) por baixo do fio:
      // bem mais leve que filter: drop-shadow, que travava a animação no celular
      ['fio-carga halo', 'fio-carga'].forEach((classe) => {
        const carga = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        carga.setAttribute('d', caminho(a));
        carga.setAttribute('pathLength', '100');
        carga.setAttribute('class', `${classe} ${a.alt ? 'alt' : ''}`);
        carga.style.setProperty('--tom', tom);
        carga.style.animationDelay = `${atraso}ms`;
        ativos.appendChild(carga);
      });
      mapa._timers.push(setTimeout(() => {
        const alvo = cartaoDe(destino(a));
        if (alvo) {
          if (!alvo.classList.contains('alcancado') && !alvo.classList.contains('emissor')) alvo.style.setProperty('--tom', tom);
          alvo.classList.add('alcancado');
        }
        if (reduzir) return;
        ['fio-pulso halo', 'fio-pulso'].forEach((classe) => {
          const pulso = document.createElementNS('http://www.w3.org/2000/svg', 'path');
          pulso.setAttribute('d', caminho(a));
          pulso.setAttribute('pathLength', '100');
          pulso.setAttribute('class', classe);
          pulso.style.setProperty('--tom', tom);
          ativos.appendChild(pulso);
        });
      }, atraso + DUR));
    });
    if (!cascata) break;
    fronteira = [...new Set(arestas.map(destino))].filter((c) => !visitados.has(c));
    fronteira.forEach((c) => visitados.add(c));
    nivel++;
  }
}

// aparelho sem mouse (celular, tablet): não há "passar por cima"
const semMouse = () => matchMedia('(hover: none)').matches;

function prepararMapas() {
  document.querySelectorAll('.mapa[data-mapa]').forEach((mapa) => {
    const desenhar = () => desenharFios(mapa);
    requestAnimationFrame(desenhar);
    document.fonts?.ready.then(desenhar);
    mapa._observador = new ResizeObserver(desenhar);
    mapa._observador.observe(mapa);
    // sem nada fixado, o hover mostra o que a disciplina libera
    // (só com mouse: no toque, o "passar" acontecia junto do toque e atrapalhava)
    const aoPassar = (e) => {
      if (mapa._fixo || semMouse() || (e.pointerType && e.pointerType !== 'mouse')) return;
      const disc = e.target.closest('.mapa-disc');
      if (disc) ativarFluxo(mapa, disc.dataset.cod, false);
    };
    mapa.addEventListener('pointerover', aoPassar);
    mapa.addEventListener('focusin', aoPassar);
    // saiu de cima da disciplina (para o vazio ou para fora do mapa): apaga o destaque.
    // A espera curta evita piscar quando o mouse passa de um cartão direto para outro.
    let saida = null;
    const aoSair = (e) => {
      if (mapa._fixo || semMouse() || (e.pointerType && e.pointerType !== 'mouse')) return;
      if (e.relatedTarget?.closest?.('.mapa-disc') && mapa.contains(e.relatedTarget)) return;
      clearTimeout(saida);
      saida = setTimeout(() => {
        if (!mapa._fixo && !mapa.querySelector('.mapa-disc:hover')) limparFluxo(mapa);
      }, 60);
    };
    mapa.addEventListener('pointerout', aoSair);
    mapa.addEventListener('pointerleave', aoSair);
    mapa.addEventListener('focusout', (e) => {
      if (!mapa._fixo && !mapa.contains(e.relatedTarget)) limparFluxo(mapa);
    });
    // clique fixa o fluxo completo; clique em outra troca; clique na mesma solta
    mapa.addEventListener('click', (e) => {
      const disc = e.target.closest('.mapa-disc');
      if (!disc) {
        if (!mapa._fixo) limparFluxo(mapa);
        return;
      }
      const cod = disc.dataset.cod;
      const anterior = mapa.querySelector('.mapa-disc.fixado');
      anterior?.classList.remove('fixado');
      anterior?.removeAttribute('aria-pressed');
      anterior?.removeAttribute('data-selo');
      // toque (sem mouse): 1º o que ela libera direto, 2º o fluxo completo, 3º os pré-requisitos, 4º solta
      // mouse: o passar já mostra o direto; 1º clique o fluxo completo, 2º os pré-requisitos, 3º solta
      const passos = semMouse() ? ['raso', 'fundo', 'requer'] : ['fundo', 'requer'];
      const atual = mapa._fixo === cod ? passos.indexOf(mapa._etapa) : -1;
      const etapa = passos[atual + 1];
      if (!etapa) { soltarMapa(mapa); return; }
      const sentido = etapa === 'requer' ? 'requer' : 'libera';
      mapa._fixo = cod;
      mapa._etapa = etapa;
      disc.classList.add('fixado');
      disc.setAttribute('aria-pressed', 'true');
      disc.dataset.selo = { raso: 'O que libera', fundo: 'Fluxo completo', requer: 'Pré-requisitos' }[etapa];
      if (!semMouse() && etapa === 'fundo') disc.dataset.selo = 'O que libera';
      ativarFluxo(mapa, cod, etapa !== 'raso', true, sentido);
      abrirDetalhe(mapa, cod, sentido);
    });
  });
}

// solta o fluxo fixado e fecha o painel de detalhes
function soltarMapa(mapa) {
  const fixado = mapa.querySelector('.mapa-disc.fixado');
  fixado?.classList.remove('fixado');
  fixado?.removeAttribute('aria-pressed');
  fixado?.removeAttribute('data-selo');
  mapa._fixo = null;
  mapa._etapa = null;
  limparFluxo(mapa);
  fecharDetalhe();
}

// ---------------------------------------------------------------------
// Painel de detalhes da disciplina (grade completa)
// ---------------------------------------------------------------------
let mapaDoDetalhe = null;
let estruturaDoDetalhe = null;

function chipsDetalhe(lista, vazio, estrutura) {
  if (!lista.length) return `<p class="detalhe-vazio">${vazio}</p>`;
  return `<div class="detalhe-chips">${lista.map((g) => (g.length > 1
    ? `<div class="detalhe-ou"><span>Basta uma destas</span>${g.map((c) => chipDisc(c, estrutura)).join('')}</div>`
    : chipDisc(g[0], estrutura))).join('')}</div>`;
}
function chipDisc(codigo, estrutura) {
  // cada chip leva o ícone e a cor da área da disciplina
  const area = Plano.areaDe(codigo);
  return `<button type="button" class="detalhe-chip" data-ir="${esc(codigo)}" style="--cor:${Plano.VISUAL[area].cor}">
    <span class="detalhe-chip-icone" data-dica="${esc(area)}">${Plano.icone(area)}</span>
    <code>${esc(codigo)}</code><span>${esc(bonito(nomeDe(codigo)))}</span>${ehOptativa(estrutura, codigo) ? SELO_OPTATIVA : ''}</button>`;
}
// ícones do painel da disciplina
const ICONES_DETALHE = {
  creditos: '<rect x="4" y="5" width="16" height="4" rx="1.5"/><rect x="4" y="10" width="16" height="4" rx="1.5"/><rect x="4" y="15" width="16" height="4" rx="1.5"/>',
  horas: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  faltas: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4M10 13.5l4 4M14 13.5l-4 4"/>',
  requer: '<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/><path d="M4 12h11M11 8l4 4-4 4"/>',
  libera: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.5-2"/><path d="M12 15v2"/>',
  ementa: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5z"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z"/>',
};
const iconeDetalhe = (nome) => `<svg class="detalhe-ic" viewBox="0 0 24 24" aria-hidden="true">${ICONES_DETALHE[nome]}</svg>`;

// mapa: a grade completa de onde veio o clique (ou null, quando vem do mural)
function abrirDetalhe(mapa, codigo, sentido, estrutura = mapa?.dataset.estrutura) {
  const disc = [...(opcoes.componentes[estrutura] || []), ...((opcoes.optativas || {})[estrutura] || [])]
    .find((c) => c.codigo === codigo);
  if (!disc) return;
  mapaDoDetalhe = mapa;
  estruturaDoDetalhe = estrutura;
  const creditos = Number(disc.creditos) || 0;
  const ementa = (opcoes.ementas || {})[codigo];
  const requisitos = prerequisitosNaGrade(estrutura, codigo);
  const libera = dependentesNaGrade(estrutura, codigo).map((d) => [d.codigo]);
  const painel = $('#detalhe');
  const area = Plano.areaDe(codigo);
  painel.style.setProperty('--cor-area', Plano.VISUAL[area].cor);
  painel.innerHTML = `
    <div class="detalhe-topo">
      <span class="detalhe-area-icone" data-dica="${esc(area)}">${Plano.icone(area)}</span>
      <div class="detalhe-cabeca">
        <p class="detalhe-meta"><code class="chip-cod">${esc(codigo)}</code>
          ${disc.periodo ? `${disc.periodo}º período · ` : ''}${esc(nomeGrade(estrutura))}</p>
        <h2 id="detalheTitulo">${esc(bonito(disc.nome))}</h2>
        <p class="detalhe-area">${esc(area)}${ehOptativa(estrutura, codigo) ? ' · optativa' : ''}</p>
      </div>
      <button type="button" class="detalhe-fechar" aria-label="Fechar detalhes">×</button>
    </div>
    <dl class="detalhe-numeros">
      <div><dt>${iconeDetalhe('creditos')}Créditos</dt><dd>${creditos}</dd></div>
      <div><dt>${iconeDetalhe('horas')}Carga</dt><dd>${horasDe(creditos)} h</dd></div>
      <div class="destaque"><dt>${iconeDetalhe('faltas')}Faltas</dt><dd>${limiteFaltas(creditos)}</dd></div>
    </dl>
    <div class="detalhe-linha-curta">
      <p class="detalhe-resumo"><b>${creditos}</b> créditos · <b>${horasDe(creditos)} h</b> · até <b>${limiteFaltas(creditos)}</b> faltas</p>
      <button type="button" class="detalhe-expandir" aria-expanded="false">Ver mais</button>
    </div>
    <p class="detalhe-nota">Máximo de faltas para não reprovar por frequência: a UFRN exige 75% de presença,
      com aulas de 50 minutos. Atividades de orientação, como o TCC, podem seguir regras próprias.</p>
    <section class="${sentido === 'requer' ? 'ativo-requer' : ''}">
      <h3><span class="detalhe-h-ic">${iconeDetalhe('requer')}</span>Pré-requisitos${requisitos.length ? ` <small>${requisitos.length}</small>` : ''}</h3>
      ${chipsDetalhe(requisitos, 'Nenhum. Pode ser cursada a qualquer momento.', estrutura)}
    </section>
    <section class="${sentido === 'libera' ? 'ativo-libera' : ''}">
      <h3><span class="detalhe-h-ic">${iconeDetalhe('libera')}</span>Libera${libera.length ? ` <small>${libera.length}</small>` : ''}</h3>
      ${chipsDetalhe(libera, 'Nenhuma disciplina depende desta.', estrutura)}
    </section>
    <section>
      <h3><span class="detalhe-h-ic">${iconeDetalhe('ementa')}</span>Ementa</h3>
      ${ementa
        ? `${htmlEmenta(ementa)}<p class="detalhe-fonte">Fonte: ${(opcoes.fonteEmenta || {})[codigo] === 'SIGAA' || CURSO.codigo !== 'TADS'
          ? 'página do componente curricular no SIGAA.' : 'Projeto Pedagógico do Curso (PPC) do TADS.'}</p>`
        : `<p class="detalhe-vazio">${ehOptativa(estrutura, codigo) || CURSO.codigo !== 'TADS'
          ? 'Ementa não disponível.'
          : 'Ementa não disponível. Esta disciplina é da estrutura antiga e não consta no PPC atual.'}</p>`}
    </section>`;
  painel.hidden = false;
  painel.scrollTop = 0;
  painel.classList.add('recolhido');       // no celular, começa compacto
  document.body.classList.add('com-detalhe');
  if (ehCelular() && mapa) {
    const card = mapa.querySelector(`.mapa-disc[data-cod="${codigo}"]`);
    card?.scrollIntoView({ block: 'start', behavior: semAnimacao() ? 'auto' : 'smooth' });
  }
}

// A ementa do PPC é uma lista de tópicos separados por ";" ou por frases.
// Cada tópico vira um badge.
function topicosDaEmenta(texto) {
  return texto
    .split(/;\s*/)
    .flatMap((parte) => parte.split(/\.\s+(?=[A-ZÀ-Ü0-9])/))
    .map((t) => t.trim().replace(/[.;:\s]+$/, ''))
    .filter(Boolean);
}
function htmlEmenta(texto) {
  const topicos = topicosDaEmenta(texto);
  return `<p class="detalhe-contagem">${plural(topicos.length, 'tópico', 'tópicos')}</p>
    <ul class="detalhe-topicos">${topicos.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;
}

// aberto de fora da grade completa (ex.: tocando numa aula do mural)
window.abrirDetalheDisciplina = (estrutura, codigo) => {
  if (mapaDoDetalhe) soltarMapa(mapaDoDetalhe);
  abrirDetalhe(null, codigo, null, estrutura);
};

// Pré-requisitos e O que libera: a disciplina escolhida (em destaque) abre o painel dela
document.addEventListener('click', (e) => {
  const alvo = e.target.closest('[data-ver-detalhe]');
  if (alvo) window.abrirDetalheDisciplina(alvo.dataset.estrutura, alvo.dataset.verDetalhe);
});

// clique fora do mapa (e fora do painel da disciplina) apaga o destaque e solta o que estava fixado
document.addEventListener('click', (e) => {
  if (e.target.closest('.mapa, #detalhe, [data-ver-opt], [data-ver-detalhe], .balao')) return;
  document.querySelectorAll('.mapa[data-mapa]').forEach((mapa) => {
    if (mapa._fixo) soltarMapa(mapa);
    else if (mapa.classList.contains('focando')) limparFluxo(mapa);
  });
});

// grade completa: tocar numa optativa da lista abre o painel dela
document.addEventListener('click', (e) => {
  const item = e.target.closest('[data-ver-opt]');
  if (!item) return;
  const secao = item.closest('#secao-optativas');
  document.querySelectorAll('.opt-item.ativo').forEach((b) => b.classList.remove('ativo'));
  item.classList.add('ativo');
  window.abrirDetalheDisciplina(secao.dataset.estrutura, item.dataset.verOpt);
  // no celular o painel cobre o rodapé da tela: traz o item para o meio
  if (ehCelular()) item.scrollIntoView({ block: 'center', behavior: semAnimacao() ? 'auto' : 'smooth' });
});

function fecharDetalhe() {
  const painel = $('#detalhe');
  if (painel) painel.hidden = true;
  document.body.classList.remove('com-detalhe');
  document.querySelectorAll('.opt-item.ativo').forEach((b) => b.classList.remove('ativo'));
  mapaDoDetalhe = null;
}

function prepararDetalhe() {
  const painel = $('#detalhe');
  painel.addEventListener('click', (e) => {
    const expandir = e.target.closest('.detalhe-expandir');
    if (expandir) {
      const recolher = !painel.classList.contains('recolhido');
      painel.classList.toggle('recolhido', recolher);
      expandir.setAttribute('aria-expanded', String(!recolher));
      expandir.textContent = recolher ? 'Ver mais' : 'Recolher';
      painel.scrollTop = 0;
      return;
    }
    if (e.target.closest('.detalhe-fechar')) {
      if (mapaDoDetalhe) soltarMapa(mapaDoDetalhe); else fecharDetalhe();
      return;
    }
    const ir = e.target.closest('[data-ir]');
    const card = ir && mapaDoDetalhe?.querySelector(`.mapa-disc[data-cod="${ir.dataset.ir}"]`);
    if (card) {
      card.scrollIntoView({ block: ehCelular() ? 'start' : 'center', behavior: semAnimacao() ? 'auto' : 'smooth' });
      if (mapaDoDetalhe._fixo === ir.dataset.ir) return;
      card.click();
    } else if (ir && !mapaDoDetalhe && estruturaDoDetalhe) {
      // aberto pelo mural: o chip troca o painel para a outra disciplina
      abrirDetalhe(null, ir.dataset.ir, null, estruturaDoDetalhe);
    } else if (ir && mapaDoDetalhe && ehOptativa(mapaDoDetalhe.dataset.estrutura, ir.dataset.ir)) {
      // optativa não está no mapa: abre o painel dela direto
      window.abrirDetalheDisciplina(mapaDoDetalhe.dataset.estrutura, ir.dataset.ir);
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !painel.hidden) {
      if (mapaDoDetalhe) soltarMapa(mapaDoDetalhe); else fecharDetalhe();
    }
  });
}

// ---------------------------------------------------------------------
// "O que libera": fluxo para a frente, a partir da disciplina escolhida
// ---------------------------------------------------------------------
function dependentesNaGrade(estrutura, codigo) {
  return [...(opcoes.componentes[estrutura] || []), ...((opcoes.optativas || {})[estrutura] || [])].flatMap((c) => {
    const grupo = lerGrupos(c.prerequisitos).find((g) => g.includes(codigo));
    return grupo ? [{ codigo: c.codigo, alt: grupo.length > 1 }] : [];
  });
}

function montarLiberacao(fonte, estrutura, diretos) {
  const nos = new Map();
  const arestas = new Map();
  const visitar = (codigo, nivel, elemento, caminho) => {
    const deps = codigo === fonte ? diretos : dependentesNaGrade(estrutura, codigo);
    deps.forEach(({ codigo: c, alt }) => {
      if (caminho.has(c)) return;
      const id = `n-${c}`;
      const no = nos.get(id) || { id, codigo: c, nivel: 0, entradas: [] };
      no.nivel = Math.max(no.nivel, nivel + 1);
      no.entradas.push(alt);
      nos.set(id, no);
      arestas.set(`${elemento}>${id}`, { de: elemento, para: id, nivel: nivel + 1, alt });
      visitar(c, nivel + 1, id, new Set([...caminho, c]));
    });
  };
  visitar(fonte, 0, 'fonte', new Set([fonte]));
  const lista = [...nos.values()];
  // o pulso sai da disciplina escolhida e avança nível a nível
  const listaArestas = [...arestas.values()].map((a) => ({ ...a, ordem: nos.get(a.de)?.nivel ?? 0 }));
  return { nos: lista, arestas: listaArestas, niveis: Math.max(0, ...lista.map((n) => n.nivel)) };
}

function desenharLiberacao(ctx, dados) {
  const fonte = ctx.codigo;
  const nomeFonte = bonito(nomeDe(fonte));
  if (dados.length === 0) {
    return `<p class="resumo">Nenhuma disciplina depende de <strong>${esc(nomeFonte)}</strong> ${gradeNaFrase(ctx.estrutura)}.</p>`;
  }
  const porGrade = {};
  dados.forEach((l) => (porGrade[l.estrutura] ||= []).push({ codigo: l.codigo, alt: l.condicao !== 'Obrigatória' }));
  const grades = Object.keys(porGrade).sort().reverse();

  let totalGeral = 0;
  let temTracejada = false; // alguma disciplina liberada por "um entre vários" pré-requisitos
  let temOutras = false;    // e alguma dessas opções fica fora da cadeia (aparece no cartão)
  const blocos = grades.map((g) => {
    const cadeia = montarLiberacao(fonte, g, porGrade[g]);
    totalGeral = Math.max(totalGeral, cadeia.nos.length);
    const idCadeia = registrarCadeia(cadeia);
    const colunas = [`<div class="coluna"><span class="coluna-rotulo">Ao concluir</span><div class="coluna-nos">
      <button type="button" class="no no-fonte" data-no="fonte" data-ver-detalhe="${esc(fonte)}" data-estrutura="${esc(g)}" data-dica="Ver ementa e detalhes"><code class="chip-cod">${esc(fonte)}</code><span class="no-nome">${esc(nomeFonte)}</span>${ehOptativa(g, fonte) ? SELO_OPTATIVA : ''}</button>
    </div></div>`];
    for (let n = 1; n <= cadeia.niveis; n++) {
      const rotulo = n === 1 ? 'Libera diretamente' : n === cadeia.niveis ? 'Fim da cadeia' : 'Depois disso';
      const doNivel = cadeia.nos.filter((x) => x.nivel === n).sort((a, b) => a.codigo.localeCompare(b.codigo));
      colunas.push(`<div class="coluna"><span class="coluna-rotulo">${rotulo}</span><div class="coluna-nos">
        ${doNivel.map((x) => {
          // liberada por "uma entre várias": mostra as outras que também liberam,
          // para ficar claro que a disciplina de origem é uma das opções
          const soOpcao = x.entradas.every(Boolean);
          let ou = '';
          if (soOpcao) {
            temTracejada = true;
            const naCadeia = new Set([fonte, ...cadeia.nos.map((n) => n.codigo)]);
            const grupo = prerequisitosNaGrade(g, x.codigo).find((gr) => gr.length > 1 && gr.some((c) => naCadeia.has(c)));
            const outras = (grupo || []).filter((c) => !naCadeia.has(c));
            const via = (grupo || []).filter((c) => naCadeia.has(c)).map((c) => bonito(nomeDe(c))).join(' ou ');
            if (outras.length) {
              temOutras = true;
              ou = `<span class="no-ou" data-dica="${esc(via)} é uma das opções para cursar ${esc(bonito(nomeDe(x.codigo)))}. Também vale ${esc(outras.map((c) => bonito(nomeDe(c))).join(' ou '))}.">também liberada por ${outras.map((c) => `<b>${esc(bonito(nomeDe(c)))}</b>`).join(' ou ')}</span>`;
            }
          }
          return htmlNo(x.codigo, g, x.id).replace('</span></button>', `</span>${ou}</button>`);
        }).join('')}
      </div></div>`);
    }
    const diretas = porGrade[g].length;
    return `<div class="bloco-grade">
      <h3>${esc(nomeGrade(g))} <small>${plural(diretas, 'liberada diretamente', 'liberadas diretamente')}, ${plural(cadeia.nos.length, 'na cadeia toda', 'na cadeia toda')}</small></h3>
      <div class="cadeia"><div class="cadeia-palco fluxo-azul" data-cadeia="${idCadeia}">
        <svg class="ligacoes" aria-hidden="true"></svg>${colunas.join('')}
      </div></div>
    </div>`;
  }).join('');

  const diretasTotal = new Set(dados.map((l) => l.codigo)).size;
  const diretasOpt = new Set(dados.filter((l) => ehOptativa(l.estrutura, l.codigo)).map((l) => l.codigo)).size;
  const notaOpt = diretasOpt ? ` (${diretasOpt === diretasTotal ? (diretasOpt === 1 ? 'optativa' : 'todas optativas') : plural(diretasOpt, 'optativa', 'optativas')})` : '';
  return `<p class="resumo">Ao concluir <strong>${esc(nomeFonte)}</strong>, você libera <strong>${plural(diretasTotal, 'disciplina', 'disciplinas')}</strong>${notaOpt} diretamente ${gradeNaFrase(ctx.estrutura)}.
      ${totalGeral > diretasTotal ? ' Seguindo a cadeia, ela abre caminho para ainda mais disciplinas depois delas.' : ''}</p>
    ${blocos}
    <p class="dica-clique">${temTracejada ? 'Linha tracejada: a disciplina aceita mais de um pré-requisito, e basta concluir um deles. ' : ''}${temOutras ? 'As outras opções aparecem no próprio cartão, em “também liberada por”. ' : ''}Toque numa disciplina para ver a cadeia dela.</p>`;
}

// Linhas entre as disciplinas, com um pulso de luz correndo pelo fluxo
let cadeiasNaTela = [];
let observador = null;
function registrarCadeia(cadeia) {
  cadeiasNaTela.push(cadeia);
  return cadeiasNaTela.length - 1;
}
function prepararLigacoes() {
  if (observador) observador.disconnect();
  redesenharLigacoes = () => {};   // nada de redesenhar um fluxo que já saiu da tela
  const palcos = [...document.querySelectorAll('.cadeia-palco[data-cadeia]')];
  if (palcos.length === 0) return;
  const desenhar = () => palcos.forEach((p) => {
    const cadeia = cadeiasNaTela[Number(p.dataset.cadeia)];
    if (p.isConnected && cadeia) desenharLigacoes(p, cadeia);
  });
  // durante a troca antes/depois as colunas ainda estão se mexendo: medir agora
  // deixaria o desenho torto e maior que a área (e a barra de rolagem aparece)
  const desenharSeParado = () => { if (!$('#resultado').classList.contains('em-troca')) desenhar(); };
  redesenharLigacoes = desenhar;
  requestAnimationFrame(desenharSeParado);
  document.fonts?.ready.then(desenharSeParado);
  observador = new ResizeObserver(desenharSeParado);
  palcos.forEach((p) => observador.observe(p));
}

function desenharLigacoes(palco, cadeia) {
  const svg = palco.querySelector('.ligacoes');
  if (!svg) return;
  const base = palco.getBoundingClientRect();
  // mede sem o SVG, para o tamanho antigo não segurar o palco largo
  svg.setAttribute('width', 0);
  svg.setAttribute('height', 0);
  const largura = palco.scrollWidth;
  const altura = palco.scrollHeight;
  svg.setAttribute('width', largura);
  svg.setAttribute('height', altura);
  svg.setAttribute('viewBox', `0 0 ${largura} ${altura}`);
  const ponto = (id) => palco.querySelector(`[data-no="${id}"]`)?.getBoundingClientRect();

  // no celular as colunas viram linhas empilhadas, e as ligações ficam verticais
  const vertical = getComputedStyle(palco).flexDirection.startsWith('column');
  const caminhos = cadeia.arestas.map((a) => {
    const r1 = ponto(a.de);
    const r2 = ponto(a.para);
    if (!r1 || !r2) return '';
    let x1, y1, x2, y2, c1, c2;
    if (vertical) {
      x1 = r1.left + r1.width / 2 - base.left;
      x2 = r2.left + r2.width / 2 - base.left;
      const deCima = r1.top < r2.top;
      y1 = (deCima ? r1.bottom : r1.top) - base.top;
      y2 = (deCima ? r2.top : r2.bottom) - base.top;
      const k = (y2 - y1) / 2;
      c1 = [x1, y1 + k];
      c2 = [x2, y2 - k];
    } else {
      x1 = r1.right - base.left + palco.scrollLeft;
      y1 = r1.top + r1.height / 2 - base.top;
      x2 = r2.left - base.left + palco.scrollLeft;
      y2 = r2.top + r2.height / 2 - base.top;
      const curva = Math.max((x2 - x1) * 0.5, 24);
      c1 = [x1 + curva, y1];
      c2 = [x2 - curva, y2];
    }
    // na cadeia de pré-requisitos o caminho começa na disciplina escolhida, para o pulso sair dela
    const d = cadeia.inverso
      ? `M ${x2} ${y2} C ${c2[0]} ${c2[1]}, ${c1[0]} ${c1[1]}, ${x1} ${y1}`
      : `M ${x1} ${y1} C ${c1[0]} ${c1[1]}, ${c2[0]} ${c2[1]}, ${x2} ${y2}`;
    const atraso = ((a.ordem ?? 0) * 0.45).toFixed(2);
    return `<path class="lig-base ${a.alt ? 'alt' : ''}" d="${d}"/>`
      + `<path class="lig-pulso halo" d="${d}" pathLength="100" style="animation-delay:${atraso}s"/>`
      + `<path class="lig-pulso" d="${d}" pathLength="100" style="animation-delay:${atraso}s"/>`;
  }).join('');
  svg.innerHTML = caminhos;
}

// ---------------------------------------------------------------------
// A resposta desenhada para o aluno, uma forma para cada pergunta
// ---------------------------------------------------------------------
function nomeDe(codigo) {
  for (const lista of [...Object.values(opcoes.componentes), ...Object.values(opcoes.optativas || {})]) {
    const c = lista.find((x) => x.codigo === codigo);
    if (c) return c.nome;
  }
  return codigo;
}
// Carga horária e limite de faltas (UFRN: 1 crédito = 15 h; aulas de 50 min;
// presença mínima de 75%). 60 h = 72 aulas, 25% = 18 faltas -> horas x 0,3.
const horasDe = (creditos) => (Number(creditos) || 0) * 15;
const limiteFaltas = (creditos) => Math.floor(horasDe(creditos) * 0.3);

// celular: abaixo desta largura a página usa o layout de toque
const ehCelular = () => matchMedia('(max-width: 720px)').matches;
const semAnimacao = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
const somaCreditos = (dados) => dados.reduce((s, l) => s + (Number(l.creditos) || 0), 0);
const gradeNaFrase = (e) => (e ? `na grade ${nomeGrade(e)}` : 'em todas as grades');

// cartão de disciplina; clicável quando dá para ver os pré-requisitos dela
function cartao({ codigo, nome, estrutura = '', extra = '', clicavel = true, classe = '', detalhe = '' }) {
  const conteudo = `<code class="chip-cod">${esc(codigo)}</code>
    <span class="disc-nome">${esc(bonito(nome || nomeDe(codigo)))}</span>${extra}`;
  // detalhe: abre o painel da disciplina (ementa) em vez de levar aos pré-requisitos
  if (detalhe) {
    return `<button type="button" class="disc ${classe}" data-ver-detalhe="${esc(codigo)}" data-estrutura="${esc(detalhe)}"
        data-dica="Ver ementa e detalhes">${conteudo}</button>`;
  }
  return clicavel
    ? `<button type="button" class="disc ${classe}" data-ver-prereq="${esc(codigo)}" data-estrutura="${esc(estrutura)}"
        title="Ver os pré-requisitos desta disciplina">${conteudo}</button>`
    : `<div class="disc ${classe}">${conteudo}</div>`;
}

// 'TAD0102 E (TAD0009 OU TAD0103)' -> [['TAD0102'], ['TAD0009','TAD0103']]
const lerGrupos = (texto) => (!texto || texto === '—') ? []
  : texto.split(' E ').map((g) => g.replace(/[()]/g, '').split(' OU '));

function chipsPrerequisitos(texto) {
  const grupos = lerGrupos(texto);
  if (grupos.length === 0) return '<span class="disc-livre">Sem pré-requisito</span>';
  return `<span class="disc-req"><span class="disc-req-rotulo">Precisa de</span>${grupos.map((g) =>
    g.length > 1
      ? `<span class="chip-ou">${g.map((c) => `<code title="${esc(bonito(nomeDe(c)))}">${c}</code>`).join('<i>ou</i>')}</span>`
      : `<code class="chip-req" title="${esc(bonito(nomeDe(g[0])))}">${g[0]}</code>`).join('')}</span>`;
}

function desenharResposta(tipo, dados, ctx) {
  switch (tipo) {
    case 'prerequisitos':
      return desenharCadeia(ctx, dados);

    case 'libera':
      return desenharLiberacao(ctx, dados);

    case 'buscar': {
      if (dados.length === 0) return '<p class="resumo">Nenhuma disciplina com esse código ou nome. Tente um trecho menor, como "banco" ou "TAD01".</p>';
      const umaGrade = opcoes.estruturas.length === 1;
      const cartaoBusca = (l) => {
          const grades = l.estruturas.split(', ');
          const optativaEm = new Set((l.optativa_em || '').split(', ').filter(Boolean));
          // obrigatória em alguma grade: o clique mostra os pré-requisitos dela
          const obrigatoriaEm = grades.filter((g) => !optativaEm.has(g) && (!ctx.estrutura || g === ctx.estrutura));
          // só optativa: o clique abre o painel com a ementa
          const soOptativa = !obrigatoriaEm.length
            && [...optativaEm].filter((g) => !ctx.estrutura || g === ctx.estrutura).pop();
          return cartao({
            codigo: l.codigo, nome: l.nome, estrutura: obrigatoriaEm[obrigatoriaEm.length - 1] || '',
            clicavel: obrigatoriaEm.length > 0, detalhe: soOptativa || '',
            extra: `<span class="disc-rodape"><span class="disc-cred">${plural(l.creditos, 'crédito', 'créditos')}</span>
              ${umaGrade
                ? (optativaEm.size ? SELO_OPTATIVA : '')
                : grades.map((g) => `<span class="selo selo-grade">${esc(nomeGrade(g))}${optativaEm.has(g) ? ' · optativa' : ''}</span>`).join('')}</span>`,
          });
      };
      // separadas por área (Programação, Dados e IA...), cada uma com sua cor e ícone
      const porArea = new Map(Object.keys(Plano.VISUAL).map((a) => [a, []]));
      dados.forEach((l) => porArea.get(Plano.areaDe(l.codigo)).push(l));
      return `<p class="resumo"><strong>${plural(dados.length, 'disciplina encontrada', 'disciplinas encontradas')}</strong>${umaGrade ? '' : ` ${gradeNaFrase(ctx.estrutura)}`}.</p>
        ${[...porArea].filter(([, lista]) => lista.length).map(([area, lista]) => `
          <section class="busca-area" style="--cor:${Plano.VISUAL[area].cor}">
            <h3><span class="des-icone">${Plano.icone(area)}</span>${esc(area)} <small>${lista.length}</small></h3>
            <div class="grade-cartoes">${lista.map(cartaoBusca).join('')}</div>
          </section>`).join('')}`;
    }

    case 'grade':
      return desenharGradeFluxo(ctx, dados);

    case 'disponiveis': {
      const marcadas = ctx.concluidas?.length || 0;
      if (dados.length === 0) return '<p class="resumo">Nenhuma disciplina nova fica liberada com essas marcadas.</p>';
      return `<p class="resumo">Com ${plural(marcadas, 'disciplina concluída', 'disciplinas concluídas')}, você já pode cursar <strong>${plural(dados.length, 'disciplina', 'disciplinas')}</strong> da grade ${nomeGrade(ctx.estrutura)}, somando <strong>${plural(somaCreditos(dados), 'crédito', 'créditos')}</strong>.</p>
        <div class="grade-cartoes">${dados.map((l) => cartao({
          codigo: l.codigo, nome: l.nome, estrutura: ctx.estrutura,
          extra: `<span class="disc-cred">${plural(l.creditos, 'crédito', 'créditos')}</span>`,
        })).join('')}</div>`;
    }
    default:
      return '';
  }
}

// a aba escolhida tem um fundo só, que desliza de um botão para o outro
function prepararPilulaAbas() {
  const barra = $('#tipos');
  if (!barra) return;
  const pilula = document.createElement('span');
  pilula.className = 'tipos-pilula';
  pilula.setAttribute('aria-hidden', 'true');
  barra.prepend(pilula);
  const posicionar = (suave) => {
    const ativa = barra.querySelector('.tipo[aria-selected="true"]');
    if (!ativa) { pilula.style.opacity = '0'; return; }
    pilula.classList.toggle('desliza', suave && !semAnimacao());
    Object.assign(pilula.style, {
      opacity: '1',
      width: `${ativa.offsetWidth}px`, height: `${ativa.offsetHeight}px`,
      transform: `translate(${ativa.offsetLeft}px, ${ativa.offsetTop}px)`,
    });
  };
  posicionar(false);
  new MutationObserver(() => posicionar(true)).observe(barra, { subtree: true, attributeFilter: ['aria-selected'] });
  if ('ResizeObserver' in window) new ResizeObserver(() => posicionar(false)).observe(barra);
  document.fonts?.ready.then(() => posicionar(false));
}

// o seletor da aba de pré-requisitos: "Precisa antes" ou "Libera depois"
function atualizarModoCadeia() {
  const caixa = $('#modoCadeia');
  if (!caixa) return;
  const naCadeia = abaDe(tipoAtual) === 'prerequisitos';
  caixa.hidden = !naCadeia;
  if (naCadeia) modoCadeia = tipoAtual;
  caixa.querySelectorAll('[data-modo]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.modo === tipoAtual)));
  if (naCadeia) posicionarTraco();
}
// o sublinhado é um traço só, que desliza de uma palavra para a outra (e muda de cor)
let tracoObservado = false;
function posicionarTraco() {
  const caixa = $('#modoCadeia');
  const traco = caixa?.querySelector('.modo-cadeia-traco');
  const ativo = caixa?.querySelector('[aria-checked="true"]');
  if (!traco || !ativo || caixa.hidden) return;
  traco.style.width = `${ativo.offsetWidth}px`;
  traco.style.transform = `translateX(${ativo.offsetLeft}px)`;
  traco.dataset.modo = ativo.dataset.modo;
  // a primeira vez só aparece no lugar; daí em diante, desliza
  if (!traco.classList.contains('pronto')) requestAnimationFrame(() => traco.classList.add('pronto'));
  if (!tracoObservado && 'ResizeObserver' in window) {
    tracoObservado = true;
    new ResizeObserver(() => {
      traco.classList.remove('pronto');
      posicionarTraco();
    }).observe(caixa);
  }
}

// ---------------------------------------------------------------------
// Transição entre "Precisa antes" e "Libera depois": é a mesma disciplina
// vista pelo outro lado. Ela é o elemento que liga as duas telas: uma cópia
// flutuante dela viaja do lugar antigo para o novo (sem ser cortada pela
// área do fluxo) e muda de verde para azul no caminho, enquanto o resto da
// cadeia some, os cartões mudam de altura com suavidade e as colunas novas
// entram a partir dela.
// ---------------------------------------------------------------------
let transicaoCadeia = null;
let redesenharLigacoes = () => {};
const noPrincipal = () => document.querySelector('#resultado .no-alvo, #resultado .no-fonte');
const CURVA = 'cubic-bezier(.45,0,.2,1)';   // começa macio, termina macio
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

// o card muda de altura sem pulo: de "antes" para a altura natural de agora
function animarAltura(el, antes, duracao = 420) {
  if (!el || !antes) return null;
  const depois = el.getBoundingClientRect().height;
  if (Math.abs(depois - antes) < 2) return null;
  const overflow = el.style.overflow;
  el.style.overflow = 'hidden';
  const a = el.animate([{ height: `${antes}px` }, { height: `${depois}px` }], { duration: duracao, easing: CURVA });
  a.finished.catch(() => {}).then(() => { el.style.overflow = overflow; });
  return a;
}

// cópia de um cartão, solta na tela por cima de tudo, no lugar e tamanho dados
function copiaFlutuante(no, caixa) {
  const c = no.cloneNode(true);
  c.removeAttribute('data-no');
  c.removeAttribute('data-dica');
  c.setAttribute('aria-hidden', 'true');
  c.classList.add('no-voando');
  Object.assign(c.style, {
    position: 'fixed', left: `${caixa.left}px`, top: `${caixa.top}px`,
    width: `${caixa.width}px`, height: `${caixa.height}px`, margin: '0', zIndex: '45', pointerEvents: 'none',
  });
  document.body.appendChild(c);
  return c;
}

function sairCadeia() {
  transicaoCadeia = null;
  if (semAnimacao()) return;
  const resultado = $('#resultado');
  const resposta = resultado.querySelector('.resposta-visual');
  const principal = noPrincipal();
  const t = {
    alturaPergunta: $('#formulario').getBoundingClientRect().height,
    caixa: principal?.getBoundingClientRect() || null,
    copia: principal ? principal.cloneNode(true) : null,
    saidas: [],
  };
  resultado.classList.add('em-troca');   // sem o "esmaecido de carregando"
  if (resposta) {
    // tudo some de leve, menos a disciplina escolhida, que fica para viajar
    const somem = [...resposta.querySelectorAll('.resumo, .dica-clique, .bloco-grade > h3, .ligacoes, .coluna-rotulo, .no, .no-grupo, .ou')]
      .filter((el) => !(principal && (el === principal || principal.contains(el))));
    t.saidas = somem.map((el) => el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 170, easing: 'ease-out', fill: 'forwards' }));
  }
  transicaoCadeia = t;
}

// a frase de cima muda (duas linhas ↔ uma): o card acompanha sem pulo
function ajustarPergunta() {
  const t = transicaoCadeia;
  if (!t) return;
  $('#frase').animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
  t.pergunta = animarAltura($('#formulario'), t.alturaPergunta, 180);
}

// chamada antes de trocar o conteúdo: espera o que está saindo terminar
async function prontoParaTrocar() {
  const t = transicaoCadeia;
  if (!t) return;
  await Promise.all([...t.saidas, t.pergunta].filter(Boolean).map((a) => a.finished.catch(() => {})));
}

function cancelarSaidaCadeia() {
  const t = transicaoCadeia;
  if (!t) return;
  transicaoCadeia = null;
  t.saidas.forEach((a) => a.cancel());
  $('#resultado').classList.remove('em-troca');
}

function entrarCadeia(alturaAntes) {
  const t = transicaoCadeia;
  transicaoCadeia = null;
  const resultado = $('#resultado');
  if (!t || semAnimacao() || abaDe(tipoAtual) !== 'prerequisitos') { resultado.classList.remove('em-troca'); return; }
  const resposta = resultado.querySelector('.resposta-visual');
  if (!resposta) { resultado.classList.remove('em-troca'); return; }
  const principal = noPrincipal();
  const svgs = [...resposta.querySelectorAll('.ligacoes')];
  svgs.forEach((svg) => { svg.style.opacity = '0'; });

  // 1. o card do resultado vai da altura antiga para a nova
  const altura = animarAltura(resposta, alturaAntes, 520);

  // 2. a disciplina viaja: duas cópias no mesmo lugar, a antiga (verde) apagando
  //    e a nova (azul ou verde) acendendo, enquanto andam juntas até o destino
  const movimentos = [];
  if (altura) movimentos.push(altura);
  const VIAGEM = 620;
  if (principal && t.caixa && t.copia) {
    const destino = principal.getBoundingClientRect();
    const de = { left: `${t.caixa.left}px`, top: `${t.caixa.top}px`, width: `${t.caixa.width}px`, height: `${t.caixa.height}px` };
    const para = { left: `${destino.left}px`, top: `${destino.top}px`, width: `${destino.width}px`, height: `${destino.height}px` };
    const velha = copiaFlutuante(t.copia, t.caixa);
    const nova = copiaFlutuante(principal, t.caixa);
    principal.style.visibility = 'hidden';
    const opcoesViagem = { duration: VIAGEM, easing: CURVA, fill: 'forwards' };
    movimentos.push(
      velha.animate([{ ...de, opacity: 1 }, { ...para, opacity: 0 }], opcoesViagem),
      nova.animate([{ ...de, opacity: 0 }, { ...para, opacity: 1 }], opcoesViagem),
    );
    Promise.all(movimentos.slice(-2).map((a) => a.finished.catch(() => {}))).then(() => {
      principal.style.visibility = '';
      velha.remove();
      nova.remove();
    });
    // se a pessoa rolar no meio, as cópias não ficam para trás
    addEventListener('scroll', () => { velha.remove(); nova.remove(); principal.style.visibility = ''; }, { once: true, passive: true });
  } else if (principal) {
    movimentos.push(principal.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 360, easing: 'ease-out' }));
  }

  // 3. textos e colunas novas entram de leve; as colunas a partir da disciplina
  resposta.querySelectorAll('.resumo, .bloco-grade > h3').forEach((el) => el.animate(
    [{ opacity: 0 }, { opacity: 1 }], { duration: 380, delay: 80, easing: 'ease-out', fill: 'backwards' }));
  const vertical = !!resposta.querySelector('.cadeia-palco') &&
    getComputedStyle(resposta.querySelector('.cadeia-palco')).flexDirection.startsWith('column');
  const colunas = [...resposta.querySelectorAll('.coluna')];
  const ordem = tipoAtual === 'libera' ? colunas : [...colunas].reverse();
  const sentido = tipoAtual === 'libera' ? 1 : -1;
  let passo = 0;
  ordem.forEach((col) => {
    if (principal && col.contains(principal)) {
      col.querySelector('.coluna-rotulo')?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: VIAGEM - 200, fill: 'backwards' });
      return;
    }
    const desvio = vertical ? `translateY(${sentido * -10}px)` : `translateX(${sentido * -16}px)`;
    movimentos.push(col.animate([{ opacity: 0, transform: desvio }, { opacity: 1, transform: 'none' }],
      { duration: 460, delay: 300 + passo * 80, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }));
    passo++;
  });
  resposta.querySelectorAll('.dica-clique').forEach((el) => el.animate(
    [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 420, fill: 'backwards' }));

  // 4. as ligações são medidas quando tudo parou, e acendem por último
  Promise.all(movimentos.map((a) => a.finished.catch(() => {}))).then(() => {
    resultado.classList.remove('em-troca');
    if (!resposta.isConnected) return;
    redesenharLigacoes();
    svgs.forEach((svg) => {
      svg.style.opacity = '';
      svg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' });
    });
  });
}

function trocarModoCadeia(modo) {
  const codigo = $('#frase input[name="codigo"]')?.value;
  const estrutura = $('#frase input[name="estrutura"]')?.value;
  fecharEscolha(false);
  fecharDetalhe();
  sairCadeia();
  tipoAtual = modo;
  atualizarModoCadeia();
  registrarUso(`aba:${modo}`);
  montarFrase();
  if (estrutura && opcoes.estruturas.includes(estrutura)) aplicarEscolha('estrutura', estrutura, false);
  if (codigo && (escolhas.codigo || []).some((o) => o.valor === codigo)) aplicarEscolha('codigo', codigo, false);
  ajustarPergunta();
  executar();
}

// Clicar numa disciplina abre a pergunta de pré-requisitos dela
async function verPrerequisitos(codigo, estrutura) {
  fecharEscolha(false);
  tipoAtual = 'prerequisitos';
  document.querySelectorAll('.tipo').forEach((b) => b.setAttribute('aria-selected', b.dataset.tipo === abaDe(tipoAtual)));
  montarFrase();
  if (estrutura && opcoes.estruturas.includes(estrutura)) aplicarEscolha('estrutura', estrutura);
  if ((escolhas.codigo || []).some((o) => o.valor === codigo)) aplicarEscolha('codigo', codigo, false);
  window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  executar();
}

iniciar();

// ---------------------------------------------------------------------
// PWA: registra o service worker e mostra "Instalar o app" quando o
// navegador permite (Chrome, Edge, Android). No iPhone: Compartilhar ->
// Adicionar à Tela de Início.
// ---------------------------------------------------------------------
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => { /* sem PWA: o site funciona igual */ });
  });
}
let pedidoInstalacao = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  pedidoInstalacao = e;
  $('#instalarApp').hidden = false;
});
$('#instalarApp').addEventListener('click', async () => {
  if (!pedidoInstalacao) return;
  pedidoInstalacao.prompt();
  await pedidoInstalacao.userChoice.catch(() => null);
  pedidoInstalacao = null;
  $('#instalarApp').hidden = true;
});
window.addEventListener('appinstalled', () => { $('#instalarApp').hidden = true; });
