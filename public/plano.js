// =====================================================================
// Mural da próxima matrícula e gráfico de desempenho, em "O que posso cursar".
// Usa os dados de planejamento.js e utilitários de app.js (opcoes, esc,
// bonito, nomeDe, horasDe, abrirEscolha). Tudo fica só no navegador.
// =====================================================================
(() => {
  const P = window.PLANEJAMENTO;
  const SIGLA = window.CURSO?.sigla || 'TADS';
  // cores fixas da imagem baixada (sempre no tema claro), as do logotipo do curso
  const COR_IMG = SIGLA === 'BTI' ? { cor: '#0b47c4', escura: '#0a3a9e' } : { cor: '#457e51', escura: '#36673f' };
  const DIAS = { 2: 'Seg', 3: 'Ter', 4: 'Qua', 5: 'Qui', 6: 'Sex', 7: 'Sáb' };
  // cada área tem uma cor e um ícone, usados no mural e no desempenho
  const VISUAL = {
    'Programação': { cor: '#2563eb', icone: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/>' },
    'Engenharia de Software': { cor: '#7c3aed', icone: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>' },
    'Dados e IA': { cor: '#0d9488', icone: '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>' },
    'Infraestrutura e Sistemas': { cor: '#d97706', icone: '<rect x="4" y="4" width="16" height="7" rx="1.5"/><rect x="4" y="13" width="16" height="7" rx="1.5"/><path d="M8 7.5h.01M8 16.5h.01"/>' },
    'Matemática e Estatística': { cor: '#db2777', icone: '<path d="M18 5H6l6 7-6 7h12"/>' },
    'Formação geral': { cor: '#5b6b82', icone: '<path d="M4 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4z"/><path d="M20 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z"/>' },
  };
  const icone = (area) => `<svg class="icone-area" viewBox="0 0 24 24" aria-hidden="true">${VISUAL[area].icone}</svg>`;
  // a lista de optativas (app.js) usa as mesmas cores e ícones
  window.VISUAL_AREAS = VISUAL;
  window.iconeArea = (area) => (VISUAL[area] ? icone(area) : '');
  function areaDe(codigo) {
    for (const [area, codigos] of Object.entries(P.AREAS)) if (codigos.includes(codigo)) return area;
    return 'Formação geral';
  }
  const corArea = (codigo) => VISUAL[areaDe(codigo)].cor;
  const SEM_HORARIO = new Set(P.SEM_HORARIO || []);

  const guardado = {
    ler(chave, padrao) { try { return JSON.parse(localStorage.getItem(chave)) ?? padrao; } catch { return padrao; } },
    gravar(chave, valor) { try { localStorage.setItem(chave, JSON.stringify(valor)); } catch { /* sem armazenamento */ } },
  };

  // período da próxima matrícula, pelo calendário da UFRN:
  // dez → (ano+1).1 · jan–fev → ano.1 · mar–jul → ano.2 · ago–nov → (ano+1).1
  function proximaMatricula(d = new Date()) {
    const ano = d.getFullYear();
    const mes = d.getMonth() + 1;
    if (mes === 12) return `${ano + 1}.1`;
    if (mes <= 2) return `${ano}.1`;
    if (mes <= 7) return `${ano}.2`;
    return `${ano + 1}.1`;
  }

  // "4M45 6M23" -> [{dia:4,turno:'M',slot:4}, ...]
  function horariosDe(codigo) {
    const lista = [];
    for (const parte of String(codigo).trim().split(/\s+/)) {
      const m = parte.match(/^([2-7]+)([MTN])([1-6]+)$/);
      if (!m) continue;
      for (const dia of m[1]) for (const slot of m[3]) lista.push({ dia: Number(dia), turno: m[2], slot: Number(slot) });
    }
    return lista;
  }
  const chave = (h) => `${h.dia}${h.turno}${h.slot}`;
  const nomeCurto = (codigo) => bonito(nomeDe(codigo));
  const fmt = (n) => n.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  // "35M23" -> "Ter e Qui 07:50–09:45"
  function textoHorario(codigo) {
    return String(codigo).trim().split(/\s+/).map((parte) => {
      const m = parte.match(/^([2-7]+)([MTN])([1-6]+)$/);
      if (!m) return parte;
      const dias = [...m[1]].map((d) => DIAS[d]);
      const slots = [...m[3]].map(Number);
      const ini = P.HORARIOS[m[2]][slots[0] - 1];
      const fim = P.FIM[m[2]][slots[slots.length - 1] - 1];
      return `${dias.length > 1 ? `${dias.slice(0, -1).join(', ')} e ${dias[dias.length - 1]}` : dias[0]} ${ini}–${fim}`;
    }).join(' · ');
  }

  // botão no padrão das lacunas do site, que abre o mesmo painel de opções
  function botaoEscolha(nome, valor, texto, rotulo) {
    return `<button type="button" class="escolha" data-nome="${nome}" data-valor="${esc(valor)}" data-rotulo="${esc(rotulo)}"
      aria-haspopup="listbox" aria-expanded="false" aria-label="${esc(`${rotulo}: ${texto}`)}"><span class="escolha-texto">${esc(texto)}</span></button>`;
  }

  // -------------------------------------------------------------------
  // Mural
  // -------------------------------------------------------------------
  function criar({ estrutura, salvo, aoMudar }) {
    const ofertas = Object.keys(P.OFERTAS).sort();
    const sugerido = proximaMatricula();
    let periodo = salvo?.periodo && P.OFERTAS[salvo.periodo] ? salvo.periodo
      : P.OFERTAS[sugerido] ? sugerido : ofertas[ofertas.length - 1];
    const planejadas = new Map(Object.entries(salvo?.planejadas || {})); // codigo -> índice da turma (-1 = sem horário)
    let aviso = '';

    const oferta = () => P.OFERTAS[periodo] || {};
    const turmasDe = (codigo) => oferta()[codigo] || [];
    const ocupados = (exceto) => {
      const mapa = new Map();
      planejadas.forEach((idx, cod) => {
        if (cod === exceto) return;
        const t = turmasDe(cod)[idx];
        if (t) horariosDe(t.h).forEach((h) => mapa.set(chave(h), cod));
      });
      return mapa;
    };
    // turma que cabe no mural; se nenhuma couber, quem atrapalha
    const encaixe = (codigo) => {
      if (SEM_HORARIO.has(codigo)) return { turma: -1 };
      const turmas = turmasDe(codigo);
      if (!turmas.length) return { semTurma: true };
      const ocup = ocupados(codigo);
      const choques = new Set();
      for (let i = 0; i < turmas.length; i++) {
        const bate = horariosDe(turmas[i].h).map((h) => ocup.get(chave(h))).filter(Boolean);
        if (!bate.length) return { turma: i };
        bate.forEach((c) => choques.add(c));
      }
      return { choques: [...choques] };
    };

    const ctl = {
      tem: (codigo) => planejadas.has(codigo),
      adicionar(codigo) {
        const r = encaixe(codigo);
        if (r.semTurma) { aviso = `${nomeCurto(codigo)} não tem turma em ${periodo}.`; return false; }
        if (r.choques) { aviso = `${nomeCurto(codigo)} choca com ${r.choques.map(nomeCurto).join(' e ')}.`; return false; }
        planejadas.set(codigo, r.turma);
        aviso = '';
        window.registrarUso?.('acao:planejar');
        return true;
      },
      // por que a disciplina não pode ir para o mural (ou '' se pode)
      porQueNao(codigo) {
        const r = encaixe(codigo);
        if (r.semTurma) return { titulo: `Sem turma em ${periodo}`, texto: '“Vou cursar” indisponível' };
        if (r.choques) return { titulo: `Choca com ${r.choques.map(nomeCurto).join(' e ')}`, texto: '“Vou cursar” indisponível' };
        return null;
      },
      // não coube no mural (sem turma ou choque): o toque marca como concluída
      foiConcluida() { if (aviso) aviso = `${aviso.replace(/\.$/, '')}: marcada como concluída. Toque de novo para desmarcar.`; },
      remover(codigo) { planejadas.delete(codigo); aviso = ''; },
      limpar() { planejadas.clear(); aviso = ''; },
      estado: () => ({ periodo, planejadas: Object.fromEntries(planejadas) }),

      // chamado a cada atualização da linha do tempo
      // livre: pode ser escolhida; manter: pode continuar no mural (padrão: a mesma regra)
      aplicar(caixa, feitas, livre, manter = livre) {
        [...planejadas.keys()].forEach((c) => { if (feitas.has(c) || !manter(c)) planejadas.delete(c); });
        const temOferta = Object.keys(oferta()).length > 0;
        caixa.querySelectorAll('.etiqueta').forEach((el) => {
          const c = el.dataset.codigo;
          const plan = planejadas.has(c);
          const opt = el.classList.contains('etiqueta-opt');
          const candidata = !plan && !feitas.has(c) && livre(c) && temOferta;
          const r = candidata ? encaixe(c) : {};
          el.classList.toggle('planejada', plan);
          el.classList.toggle('conflito', !!r.choques);
          el.classList.toggle('sem-turma', !!r.semTurma && !opt);
          const estado = el.querySelector('.estado');
          // a dica é refeita a cada atualização (senão ficaria a de antes)
          el.removeAttribute('title');
          delete el.dataset.dica;
          if (plan) {
            estado.textContent = 'Vou cursar';
            const t = turmasDe(c)[planejadas.get(c)];
            el.title = t ? `${periodo}: ${textoHorario(t.h)}` : `${periodo}: sem horário fixo`;
          } else if (r.choques) {
            estado.textContent = 'choca horário';
            el.title = `Choca com ${r.choques.map(nomeCurto).join(' e ')}`;
          } else if (r.semTurma && !opt) {
            estado.textContent = 'Sem turma';
            el.title = `Sem turma em ${periodo}`;
          }
        });
        separarOptativas(caixa);
        desenharMural();
      },
    };

    // optativas: uma seção por área; dentro dela, primeiro as que têm turma
    // no período e depois as outras. A seção abre sozinha na primeira vez se
    // tiver alguma optativa marcada; depois fica como a pessoa deixar.
    // "sem turma" aparece aos poucos: uma fileira e, a cada toque, mais duas.
    // As concluídas e as marcadas para cursar ficam sempre à vista.
    function paginarSemTurma(area, demais) {
      const cartoes = [...demais.children];
      const fixa = (el) => el.querySelector('input').checked || el.classList.contains('planejada');
      // quantos cartões cabem numa fileira agora (a grade muda com a largura da tela)
      const colunas = Math.max(1, (getComputedStyle(demais).gridTemplateColumns || '').split(' ').filter((c) => c && c !== 'none').length || 4);
      const fixas = cartoes.filter(fixa).length;
      const pedidas = Number(area.dataset.fileiras || 1);
      // completa a fileira, para não sobrar cartão sozinho
      const limite = Math.max(0, Math.ceil(Math.max(fixas, pedidas * colunas) / colunas) * colunas - fixas);
      let vistos = 0;
      cartoes.forEach((el) => {
        if (fixa(el)) return;
        el.hidden = vistos >= limite;
        if (!el.hidden) vistos++;
      });
      const escondidas = cartoes.filter((el) => el.hidden).length;
      let botao = area.querySelector('.opt-mais');
      if (!botao) {
        botao = document.createElement('button');
        botao.type = 'button';
        botao.className = 'link opt-mais';
        demais.after(botao);
        botao.addEventListener('click', () => {
          const resta = [...demais.children].some((el) => el.hidden);
          area.dataset.fileiras = resta ? String(Number(area.dataset.fileiras || 1) + 2) : '1';
          paginarSemTurma(area, demais);
          if (!resta) area.querySelector('.opt-sub-demais')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        });
      }
      const proximas = Math.min(escondidas, colunas * 2);
      botao.textContent = escondidas ? `Ver mais ${proximas} de ${escondidas}` : 'Mostrar menos';
      botao.hidden = demais.hidden || cartoes.length - fixas <= colunas;
    }

    function separarOptativas(caixa) {
      const feita = (el) => (el.querySelector('input').checked ? 0 : 1);
      caixa.querySelectorAll('.opt-area-trilha').forEach((area) => {
        const grupoOferta = area.querySelector('.opt-oferta');
        const demais = area.querySelector('.opt-demais');
        // concluídas primeiro; dentro de cada grupo, pela ordem do código
        const todas = [...area.querySelectorAll('.etiqueta-opt')]
          .sort((a, b) => feita(a) - feita(b) || a.dataset.codigo.localeCompare(b.dataset.codigo));
        const comTurma = todas.filter((el) => turmasDe(el.dataset.codigo).length);
        todas.forEach((el) => { el.hidden = false; (comTurma.includes(el) ? grupoOferta : demais).appendChild(el); });
        const semTurma = todas.length - comTurma.length;
        // cada rótulo aparece quando a área tem optativas daquele tipo; "sem turma" só
        // quando as turmas do período já estão cadastradas (sem elas, não dá para saber)
        const temTurmas = !!P.OFERTAS[periodo];
        area.querySelector('.opt-sub-oferta').hidden = !comTurma.length;
        area.querySelector('.opt-sub-demais').hidden = !semTurma || !temTurmas;
        grupoOferta.hidden = !comTurma.length;
        demais.hidden = !semTurma;
        paginarSemTurma(area, demais);
        area.querySelectorAll('.opt-sub-periodo').forEach((s) => { s.textContent = periodo; });
        const marcadas = todas.filter((el) => el.querySelector('input').checked || el.classList.contains('planejada')).length;
        area.querySelector('.comp-conta').textContent = [
          `${todas.length} ${todas.length === 1 ? 'optativa' : 'optativas'}`,
          comTurma.length ? `${comTurma.length} com turma` : temTurmas ? 'nenhuma com turma' : '',
          marcadas ? `${marcadas} ${marcadas === 1 ? 'marcada' : 'marcadas'}` : '',
        ].filter(Boolean).join(' · ');
        if (!area.dataset.iniciada) {
          area.dataset.iniciada = '1';
          // ao abrir, recalcula a fileira (fechada, a grade não tem largura para medir)
          area.addEventListener('toggle', () => { if (area.open) paginarSemTurma(area, demais); });
          if (marcadas) area.open = true;
        }
      });
    }

    function blocos() {
      const lista = [];
      planejadas.forEach((idx, cod) => {
        const t = turmasDe(cod)[idx];
        if (!t) return;
        const porDia = {};
        horariosDe(t.h).forEach((h) => (porDia[`${h.dia}${h.turno}`] ||= []).push(h.slot));
        Object.entries(porDia).forEach(([k, slots]) => {
          slots.sort((a, b) => a - b);
          let ini = slots[0];
          for (let j = 1; j <= slots.length; j++) {
            if (j === slots.length || slots[j] !== slots[j - 1] + 1) {
              lista.push({ cod, cor: corArea(cod), dia: Number(k[0]), turno: k[1], de: ini, ate: slots[j - 1] });
              ini = slots[j];
            }
          }
        });
      });
      return lista;
    }

    // linhas do mural: os turnos usados, com todos os horários de cada um
    function geometria(bl) {
      // sem aulas ainda: a base do mural mostra manhã e tarde inteiras
      const turnos = bl.length ? ['M', 'T', 'N'].filter((t) => bl.some((b) => b.turno === t)) : ['M', 'T'];
      const dias = [2, 3, 4, 5, 6, ...(bl.some((b) => b.dia === 7) ? [7] : [])];
      const linhas = [];
      turnos.forEach((t) => {
        const doTurno = bl.filter((b) => b.turno === t);
        const de = doTurno.length ? Math.min(...doTurno.map((b) => b.de)) : 1;
        const ate = doTurno.length ? Math.max(...doTurno.map((b) => b.ate)) : P.HORARIOS[t].length;
        for (let slot = de; slot <= ate; slot++) linhas.push({ turno: t, slot, primeira: slot === de });
      });
      const linhaDe = (t, s) => linhas.findIndex((l) => l.turno === t && l.slot === s);
      return { dias, linhas, linhaDe };
    }

    function horasDisc(codigo) {
      const todas = [...(opcoes.componentes[estrutura] || []), ...((opcoes.optativas || {})[estrutura] || [])];
      return horasDe((todas.find((c) => c.codigo === codigo) || {}).creditos);
    }

    // '2027-01-11'..'2027-01-18' -> '11 a 18 jan'; meses diferentes -> '22 fev a 10 jul'
    function faixaDatas([a, b]) {
      const M = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
      const [, ma, da] = a.split('-').map(Number), [, mb, db] = b.split('-').map(Number);
      if (a === b) return `${da} ${M[ma - 1]}`;
      return ma === mb ? `${da} a ${db} ${M[mb - 1]}` : `${da} ${M[ma - 1]} a ${db} ${M[mb - 1]}`;
    }
    // datas do calendário acadêmico do período: matrícula em destaque, com quanto falta
    function datasDoPeriodo(per) {
      const cal = (P.CALENDARIO || {})[per];
      if (!cal) return '';
      const dia = (t) => new Date(`${t}T12:00:00`);
      const curto = (t) => faixaDatas([t, t]).split(' a ')[0];
      const faixa = faixaDatas;
      const hoje = new Date(); hoje.setHours(12, 0, 0, 0);
      const situacao = ([a, b]) => {
        const ini = dia(a), fim = dia(b);
        if (hoje < ini) {
          const n = Math.round((ini - hoje) / 864e5);
          return { classe: 'futura', texto: n === 1 ? 'abre amanhã' : n <= 60 ? `abre em ${n} dias` : '' };
        }
        if (hoje <= fim) return { classe: 'aberta', texto: `aberta até ${curto(b)}` };
        return { classe: 'passou', texto: 'encerrada' };
      };
      // folhinhas de calendário: o mês no topo e os dias grandes, como numa agenda
      const M = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
      const folha = (rotulo, datas, principal) => {
        if (!datas) return '';
        const [, ma, da] = datas[0].split('-').map(Number), [, mb, db] = datas[1].split('-').map(Number);
        const st = situacao(datas);
        const mes = ma === mb ? M[ma - 1] : `${M[ma - 1]} – ${M[mb - 1]}`;
        const dias = ma === mb ? `${da}–${db}` : `${da} → ${db}`;
        const nota = st.classe === 'aberta' ? 'aberta agora' : st.classe === 'passou' ? 'encerrada' : st.texto;
        return `<div class="mural-folha ${principal} ${st.classe}">
          <div class="folha-cal" aria-hidden="true"><span>${mes}</span><b>${dias}</b></div>
          <div class="folha-texto"><strong>${rotulo}</strong><span><i class="folha-faixa">${faixa(datas)}</i>${nota ? `<i class="folha-nota">${nota}</i>` : ''}</span></div>
        </div>`;
      };
      const html = folha('Matrícula', cal.matricula, 'matricula') + folha('Rematrícula', cal.rematricula, 'rematricula') + folha('Aulas', cal.letivo, 'aulas');
      return html ? `<div class="mural-datas" aria-label="Datas de ${per} no calendário da UFRN">${html}</div>` : '';
    }

    function desenharMural() {
      const caixa = document.getElementById('plano');
      if (!caixa) return;
      const bl = blocos();
      const { dias, linhas, linhaDe } = geometria(bl);
      const horasTotal = [...planejadas.keys()].reduce((s, c) => s + horasDisc(c), 0);
      const fim = (b) => P.FIM[b.turno][b.ate - 1];

      const grade = `
        <div class="mural-grade${bl.length ? '' : ' vazia'}" style="--dias:${dias.length}">
          ${dias.map((d, j) => `<span class="mural-dia" style="grid-column:${j + 2}">${DIAS[d]}</span>`).join('')}
          ${linhas.map((l, r) => `<span class="mural-hora${l.primeira && r ? ' novo-turno' : ''}" style="grid-row:${r + 2}">${P.HORARIOS[l.turno][l.slot - 1]}</span>
            <span class="mural-linha${l.primeira && r ? ' novo-turno' : ''}" style="grid-row:${r + 2}"></span>`).join('')}
          ${bl.map((b) => `<span class="mural-bloco" role="button" tabindex="0" data-ver="${b.cod}" style="--cor:${b.cor};grid-column:${dias.indexOf(b.dia) + 2};grid-row:${linhaDe(b.turno, b.de) + 2} / span ${b.ate - b.de + 1}" data-dica="Ver informações de ${esc(nomeCurto(b.cod))}">
              <b>${esc(nomeCurto(b.cod))}</b><small>${P.HORARIOS[b.turno][b.de - 1]}–${fim(b)}</small></span>`).join('')}
        </div>`;

      const chips = [...planejadas.entries()].map(([c, idx]) => {
        const turmas = turmasDe(c);
        const extra = idx < 0 ? '<small>sem horário</small>'
          : turmas.length > 1 ? `<small>turma ${botaoEscolha(`turma-${c}`, String(idx), String(idx + 1), `Turma de ${nomeCurto(c)}`)}</small>` : '';
        return `<li style="--cor:${corArea(c)}"><button type="button" class="mural-chip-nome" data-ver="${c}" data-dica="Ver informações">${esc(nomeCurto(c))}</button>${extra}
            <button type="button" class="mural-tirar" data-codigo="${c}" aria-label="Tirar ${esc(nomeCurto(c))} do mural" title="Tirar">×</button></li>`;
      }).join('');

      caixa.innerHTML = `
        <div class="mural-topo">
          <h3>Matrícula de ${botaoEscolha('periodoPlano', periodo, periodo, 'Período')}</h3>
          ${planejadas.size ? `<span class="mural-lado"><span class="mural-total">${planejadas.size === 1 ? '1 disciplina' : `${planejadas.size} disciplinas`} · ${horasTotal} h</span>
            <button type="button" class="icone-baixar" id="baixarMural" aria-label="Baixar imagem do mural" data-dica="Baixar imagem do mural"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10.5l5 5 5-5"/><path d="M5 20h14"/></svg></button></span>` : ''}
        </div>
        ${datasDoPeriodo(periodo)}
        ${P.OFERTAS[periodo] ? '' : `<p class="mural-aviso">As turmas de ${periodo} ainda não foram cadastradas.</p>`}
        ${aviso ? `<p class="mural-aviso" role="status">${esc(aviso)}</p>` : ''}
        ${planejadas.size ? '' : '<p class="mural-vazio">Toque numa disciplina liberada para colocá-la aqui. As que não couberem no horário ficam em vermelho.</p>'}
        ${grade}
        ${chips ? `<ul class="mural-chips">${chips}</ul>
          <div class="mural-acoes">
            <button type="button" class="link" id="limparMural">Limpar</button>
          </div>` : ''}`;

      // seletores no padrão do site
      const per = caixa.querySelector('[data-nome="periodoPlano"]');
      per.opcoes = [...new Set([...ofertas, sugerido])].sort().map((p) => ({
        valor: p, rotulo: p, naFrase: p,
        detalhe: P.OFERTAS[p] ? `${Object.keys(P.OFERTAS[p]).length} disciplinas com turma${p === sugerido ? ' · próxima matrícula' : ''}` : 'Turmas ainda não cadastradas',
      }));
      per.aoEscolher = (v) => { if (v !== periodo) { periodo = v; planejadas.clear(); aviso = ''; aoMudar(); } };
      caixa.querySelectorAll('[data-nome^="turma-"]').forEach((b) => {
        const c = b.dataset.nome.slice(6);
        const ocup = ocupados(c);
        b.opcoes = turmasDe(c).map((t, k) => {
          const choca = k !== planejadas.get(c) && horariosDe(t.h).some((h) => ocup.has(chave(h)));
          return { valor: String(k), rotulo: `Turma ${k + 1}`, naFrase: String(k + 1), detalhe: `${textoHorario(t.h)}${choca ? ' · choca com o mural' : ''}`, choca };
        });
        b.aoEscolher = (v) => {
          const o = b.opcoes[Number(v)];
          if (o.choca) { aviso = `A turma ${Number(v) + 1} de ${nomeCurto(c)} choca com o mural.`; aoMudar(); return; }
          planejadas.set(c, Number(v)); aviso = ''; aoMudar();
        };
      });
    }

    // imagem do mural (sempre no tema claro, para guardar ou imprimir)
    function baixarImagem() {
      const bl = blocos();
      const { dias, linhas, linhaDe } = geometria(bl);
      const itens = [...planejadas.keys()];
      const W = 1080, margem = 40, colHora = 64, alt = 38, topoGrade = 112;
      const colDia = (W - margem * 2 - colHora) / dias.length;
      const altGrade = linhas.length ? 30 + linhas.length * alt : 0;
      const H = topoGrade + altGrade + 44 + itens.length * 30 + 50;
      const escala = 2;
      const cv = document.createElement('canvas');
      cv.width = W * escala; cv.height = H * escala;
      const g = cv.getContext('2d');
      g.scale(escala, escala);
      const fonte = (peso, tam) => `${peso} ${tam}px Figtree, system-ui, "Segoe UI", sans-serif`;
      const caber = (texto, largura) => {
        if (g.measureText(texto).width <= largura) return texto;
        let t = texto;
        while (t.length > 1 && g.measureText(`${t}…`).width > largura) t = t.slice(0, -1);
        return `${t}…`;
      };
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H);
      g.fillStyle = '#1e1457'; g.font = fonte(700, 28);
      g.fillText(`Matrícula de ${periodo}`, margem, 58);
      g.fillStyle = '#5a5f80'; g.font = fonte(500, 16);
      const horasTotal = itens.reduce((s, c) => s + horasDisc(c), 0);
      g.fillText(`${itens.length} ${itens.length === 1 ? 'disciplina' : 'disciplinas'} · ${horasTotal} h`, margem, 86);
      // datas do calendário no canto direito do topo
      const cal = (P.CALENDARIO || {})[periodo];
      if (cal) {
        g.textAlign = 'right';
        if (cal.matricula) { g.fillStyle = '#0f62ac'; g.font = fonte(700, 16); g.fillText(`Matrícula: ${faixaDatas(cal.matricula)}`, W - margem, 58); }
        if (cal.letivo) { g.fillStyle = '#5a5f80'; g.font = fonte(500, 15); g.fillText(`Aulas: ${faixaDatas(cal.letivo)}`, W - margem, 86); }
        g.textAlign = 'left';
      }

      const x0 = margem + colHora, y0 = topoGrade;
      if (linhas.length) {
        g.textAlign = 'center'; g.fillStyle = '#1e1457'; g.font = fonte(700, 14);
        dias.forEach((d, j) => g.fillText(DIAS[d], x0 + colDia * j + colDia / 2, y0 + 20));
        g.textAlign = 'right'; g.font = fonte(500, 12.5);
        linhas.forEach((l, r) => {
          const y = y0 + 30 + r * alt;
          const novo = l.primeira && r;
          g.strokeStyle = novo ? '#9aa8a0' : '#e4ebe7'; g.lineWidth = novo ? 1.5 : 1;
          g.beginPath(); g.moveTo(margem, y); g.lineTo(W - margem, y); g.stroke();
          g.fillStyle = '#5a5f80'; g.fillText(P.HORARIOS[l.turno][l.slot - 1], x0 - 10, y + 23);
        });
        g.textAlign = 'left';
        bl.forEach((b) => {
          const x = x0 + colDia * dias.indexOf(b.dia) + 3;
          const y = y0 + 30 + linhaDe(b.turno, b.de) * alt + 3;
          const w = colDia - 6, h = (b.ate - b.de + 1) * alt - 6;
          g.fillStyle = b.cor; g.beginPath(); g.roundRect(x, y, w, h, 5); g.fill();
          g.fillStyle = '#ffffff'; g.font = fonte(600, 13);
          const palavras = nomeCurto(b.cod).split(' ');
          let linha = '', yy = y + 20;
          for (const p of palavras) {
            const tent = linha ? `${linha} ${p}` : p;
            if (g.measureText(tent).width > w - 16 && linha) {
              if (yy + 17 > y + h) break;
              g.fillText(linha, x + 10, yy); yy += 17; linha = p;
            } else linha = tent;
          }
          if (linha && yy <= y + h - 4) g.fillText(caber(linha, w - 16), x + 10, yy);
        });
      }

      let y = y0 + altGrade + 44;
      g.textAlign = 'left';
      itens.forEach((c) => {
        const t = turmasDe(c)[planejadas.get(c)];
        g.fillStyle = corArea(c); g.beginPath(); g.arc(margem + 5, y - 5, 5, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#1e1457'; g.font = fonte(600, 15); g.fillText(caber(nomeCurto(c), 520), margem + 16, y);
        g.fillStyle = '#5a5f80'; g.font = fonte(500, 14);
        g.fillText(`${t ? textoHorario(t.h) : 'sem horário fixo'} · ${horasDisc(c)} h`, margem + 560, y);
        y += 30;
      });
      g.fillStyle = '#8a8fa8'; g.font = fonte(500, 12);
      g.fillText('grade-tads.vercel.app · confirme as turmas no SIGAA', margem, H - 22);

      cv.toBlob((blob) => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `matricula-${periodo}.png`;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      }, 'image/png');
    }

    // eventos do mural (o conteúdo é redesenhado; o ouvinte fica na caixa)
    const caixa = document.getElementById('plano');
    if (caixa) {
      caixa.onclick = (e) => {
        const escolha = e.target.closest('.escolha');
        if (escolha) { if (painel && painel.dataset.nome === escolha.dataset.nome) fecharEscolha(false); else abrirEscolha(escolha); return; }
        const tirar = e.target.closest('.mural-tirar');
        // tocar numa aula do mural (ou no nome embaixo) abre as informações da disciplina
        const ver = e.target.closest('[data-ver]');
        if (ver && !tirar) { window.abrirDetalheDisciplina?.(estrutura, ver.dataset.ver); return; }
        if (tirar) { ctl.remover(tirar.dataset.codigo); aoMudar(); }
        else if (e.target.closest('#limparMural')) { ctl.limpar(); aoMudar(); }
        else if (e.target.closest('#baixarMural')) { baixarImagem(); window.registrarUso?.('acao:baixar_mural'); }
      };
      caixa.onkeydown = (e) => {
        const ver = e.target.closest('.mural-bloco[data-ver]');
        if (ver && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); ver.click(); }
      };
    }
    return ctl;
  }

  // -------------------------------------------------------------------
  // Desempenho: média (0 a 10) por área, pesada pela carga horária
  // -------------------------------------------------------------------
  const CHAVE_NOTAS = (window.chaveCurso || ((c) => c))('grade_notas');
  const lerNotas = () => guardado.ler(CHAVE_NOTAS, { notas: {}, mc: null });

  function importarNotas(notas, mc) {
    // um histórico novo substitui as notas anteriores (pode ser de outra pessoa);
    // dentro dele, a tentativa mais recente de cada disciplina já vem por último
    const atual = { notas: {}, mc: mc ?? null, aproveitadas: [] };
    Object.entries(notas || {}).forEach(([c, n]) => {
      atual.notas[c] = n.media;
      if (n.aproveitada) atual.aproveitadas.push(c);
    });
    guardado.gravar(CHAVE_NOTAS, atual);
  }
  // tira notas (ex.: a da reprovação de uma disciplina que está sendo cursada de novo)
  function esquecerNotas(codigos) {
    const atual = lerNotas();
    let mudou = false;
    codigos.forEach((c) => { if (c in atual.notas) { delete atual.notas[c]; mudou = true; } });
    if (mudou) guardado.gravar(CHAVE_NOTAS, atual);
  }
  function limparNotas() {
    guardado.gravar(CHAVE_NOTAS, { notas: {}, mc: null });
  }

  function radar(medias, geral) {
    const areas = Object.keys(P.AREAS);
    const N = areas.length, cx = 200, cy = 150, R = 104;
    const ponto = (i, v) => {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / N;
      return [cx + Math.cos(a) * (R * v) / 10, cy + Math.sin(a) * (R * v) / 10];
    };
    const poli = (vals) => vals.map((v, i) => ponto(i, v).map((n) => n.toFixed(1)).join(',')).join(' ');
    const aneis = [5, 7.5, 10].map((v) => `<polygon class="radar-anel" points="${poli(areas.map(() => v))}"/>`).join('');
    const eixos = areas.map((_, i) => { const [x0, y0] = ponto(i, 3.4); const [x, y] = ponto(i, 10); return `<line class="radar-eixo" x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`; }).join('');
    const rotulos = areas.map((a, i) => {
      const [x, y] = ponto(i, 11.6);
      const ancora = Math.abs(x - cx) < 8 ? 'middle' : x > cx ? 'start' : 'end';
      const partes = a.split(' ');
      const linhas = partes.length > 2 ? [partes.slice(0, 1).join(' '), partes.slice(1).join(' ')] : [a];
      const dy = y < cy - 20 ? -(linhas.length - 1) * 14 - 2 : y > cy + 20 ? 10 : -((linhas.length - 1) * 7) + 4;
      return `<text class="radar-rotulo${medias[a] == null ? ' sem' : ''}" text-anchor="${ancora}" x="${x.toFixed(1)}" y="${(y + dy).toFixed(1)}">${linhas.map((l, k) => `<tspan x="${x.toFixed(1)}" dy="${k ? 14 : 0}">${esc(l)}</tspan>`).join('')}</text>`;
    }).join('');
    const vals = areas.map((a) => medias[a] ?? 0);
    return `<svg class="radar" viewBox="0 0 400 300" role="img" aria-label="Média por área: ${areas.map((a) => `${a} ${medias[a] == null ? 'sem nota' : fmt(medias[a])}`).join(', ')}">
      ${aneis}${eixos}
      ${geral != null ? `<polygon class="radar-geral" points="${poli(areas.map(() => geral))}"/>
      <polygon class="radar-aluno" points="${poli(vals)}"/>` : ''}
      ${areas.map((a, i) => { if (medias[a] == null) return ''; const [x, y] = ponto(i, medias[a]); return `<circle class="radar-ponto" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5" style="fill:${VISUAL[a].cor}"/>`; }).join('')}
      ${rotulos}
      <text class="radar-media" x="${cx}" y="${cy + 7}" text-anchor="middle" data-alvo="${geral == null ? '' : geral.toFixed(1)}">${geral == null ? '—' : fmt(geral)}</text>
      <text class="radar-media-rotulo" x="${cx}" y="${cy + 20}" text-anchor="middle">média</text>
    </svg>`;
  }

  let ultimo = { estrutura: null, feitas: new Set(), cursando: [] };
  let ultimaChave = '';

  // o radar anima quando aparece na tela (e de novo quando as médias mudam)
  let pendente = false;
  let observador = null;
  function prepararAnimacao(svg) {
    observador?.disconnect();
    if (!svg || !pendente || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { pendente = false; return; }
    if (!('IntersectionObserver' in window)) { pendente = false; animarRadar(svg); return; }
    svg.classList.add('espera');
    observador = new IntersectionObserver((itens) => {
      if (!itens.some((i) => i.isIntersecting)) return;
      observador.disconnect();
      pendente = false;
      svg.classList.remove('espera');
      animarRadar(svg);
    }, { threshold: 0.35 });
    observador.observe(svg);
  }

  function animarRadar(svg) {
    if (!svg) return;
    svg.classList.remove('anima');
    void svg.getBoundingClientRect();
    svg.classList.add('anima');
    const num = svg.querySelector('.radar-media');
    const alvo = Number(num?.dataset.alvo);
    if (!num || !Number.isFinite(alvo)) return;
    const inicio = performance.now(), dur = 900;
    const passo = (t) => {
      const k = Math.min(1, (t - inicio) / dur);
      const e = 1 - Math.pow(1 - k, 3);
      num.textContent = fmt(alvo * e);
      if (k < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  }

  // imagem para o LinkedIn (1080×1350), desenhada na hora, sempre no tema claro
  // publicar: o LinkedIn recebe um link do Grades cuja capa é o banner com as médias
  function compartilharDesempenho(medias, geral) {
    const areas = Object.keys(P.AREAS);
    // mesmo arredondamento da tela (5,05 vira 5,1, não 5,0)
    const um = (n) => (Math.round(n * 10 + 1e-9) / 10).toFixed(1);
    const consulta = `m=${um(geral)}&a=${areas.map((a) => (medias[a] == null ? '-' : um(medias[a]))).join(',')}`;
    const link = `${location.origin}/d?${consulta}${SIGLA !== 'TADS' ? `&c=${SIGLA}` : ''}`;
    const toque = window.matchMedia('(pointer: coarse)').matches;
    if (toque && navigator.share) {
      navigator.share({ url: link, title: `Meu desempenho no ${SIGLA} · UFRN` }).catch(() => {});
    } else {
      window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(link)}`, '_blank', 'noopener');
    }
    const aviso = document.getElementById('avisoLinkedin');
    if (aviso) {
      aviso.hidden = false;
      clearTimeout(aviso.tempo);
      aviso.tempo = setTimeout(() => { aviso.hidden = true; }, 15000);
    }
  }

  // imagem vertical (1080×1350) para baixar e postar como foto, desenhada no navegador
  async function baixarImagemDesempenho(medias, geral) {
    const areas = Object.keys(P.AREAS);
    const W = 1080, H = 1350, esc2 = 2;
    const cv = document.createElement('canvas');
    cv.width = W * esc2; cv.height = H * esc2;
    const g = cv.getContext('2d');
    g.scale(esc2, esc2);
    const fonte = (peso, tam, fam = 'Figtree, system-ui, "Segoe UI", sans-serif') => `${peso} ${tam}px ${fam}`;
    const display = 'Sora, Figtree, system-ui, sans-serif';
    try { await document.fonts?.ready; } catch { /* segue */ }

    g.fillStyle = '#f3f8f5'; g.fillRect(0, 0, W, H);
    // faixa do topo
    g.fillStyle = '#1e1457'; g.font = fonte(800, 58, display);
    g.fillText('Meu desempenho', 80, 150);
    g.fillStyle = COR_IMG.cor; g.fillText(`no ${SIGLA} · UFRN`, 80, 222);
    g.fillStyle = '#5a5f80'; g.font = fonte(500, 26);
    g.fillText('Média por área, de 0 a 10, pesada pela carga horária', 80, 272);

    // radar
    const cx = 540, cy = 625, R = 230, N = areas.length;
    const ponto = (i, v) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / N; return [cx + Math.cos(a) * R * v / 10, cy + Math.sin(a) * R * v / 10]; };
    const poli = (vals) => { g.beginPath(); vals.forEach((v, i) => { const [x, y] = ponto(i, v); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); };
    g.strokeStyle = '#d5e0da'; g.lineWidth = 1.5;
    [5, 7.5, 10].forEach((v) => { poli(areas.map(() => v)); g.stroke(); });
    areas.forEach((_, i) => { const [x0, y0] = ponto(i, 3.4); const [x, y] = ponto(i, 10); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x, y); g.stroke(); });
    if (geral != null) { g.setLineDash([8, 8]); g.strokeStyle = '#9aa0bd'; poli(areas.map(() => geral)); g.stroke(); g.setLineDash([]); }
    poli(areas.map((a) => medias[a] ?? 0));
    g.fillStyle = 'rgba(30, 20, 87, 0.10)'; g.fill();
    g.strokeStyle = '#1e1457'; g.lineWidth = 3; g.lineJoin = 'round'; g.stroke();
    areas.forEach((a, i) => {
      if (medias[a] == null) return;
      const [x, y] = ponto(i, medias[a]);
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, y, 12, 0, Math.PI * 2); g.fill();
      g.fillStyle = VISUAL[a].cor; g.beginPath(); g.arc(x, y, 8, 0, Math.PI * 2); g.fill();
    });
    // rótulos com o valor
    areas.forEach((a, i) => {
      const [x, y] = ponto(i, 12.3);
      g.textAlign = Math.abs(x - cx) < 10 ? 'center' : x > cx ? 'left' : 'right';
      const partes = a.split(' ');
      const linhas = partes.length > 2 ? [partes[0], partes.slice(1).join(' ')] : [a];
      const topo = y < cy - 40 ? y - linhas.length * 26 : y > cy + 40 ? y + 10 : y - linhas.length * 13;
      g.fillStyle = '#4a4f72'; g.font = fonte(600, 23);
      linhas.forEach((l, k) => g.fillText(l, x, topo + 20 + k * 27));
      g.fillStyle = VISUAL[a].cor; g.font = fonte(800, 30, display);
      g.fillText(medias[a] == null ? '—' : fmt(medias[a]), x, topo + 20 + linhas.length * 27 + 8);
    });
    // média no centro
    g.textAlign = 'center';
    // sem círculo: o centro fica livre de linhas e o número aparece sozinho
    g.font = fonte(800, 64, display);
    g.fillStyle = '#1e1457'; g.fillText(geral == null ? '—' : fmt(geral), cx, cy + 14);
    g.font = fonte(700, 18);
    g.fillStyle = COR_IMG.escura; g.fillText('MÉDIA GERAL', cx, cy + 44);

    // melhor área
    const melhor = areas.filter((a) => medias[a] != null && a !== 'Formação geral').sort((a, b) => medias[b] - medias[a])[0];
    if (melhor) {
      g.textAlign = 'center';
      g.fillStyle = '#1e1457'; g.font = fonte(600, 30);
      g.fillText(`Destaque: ${melhor} (${fmt(medias[melhor])})`, cx, 1110);
    }
    // rodapé
    g.textAlign = 'left';
    g.fillStyle = '#d5e0da'; g.fillRect(80, 1180, W - 160, 2);
    g.fillStyle = COR_IMG.escura; g.font = fonte(700, 34, display);
    g.fillText('grade-tads.vercel.app', 80, 1245);
    g.fillStyle = '#5a5f80'; g.font = fonte(500, 22);
    g.fillText('Análise e Desenvolvimento de Sistemas · UFRN', 80, 1282);

    const blob = await new Promise((ok) => cv.toBlob(ok, 'image/png'));
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'meu-desempenho-tads.png';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  const abertas = new Set();
  function desenharDesempenho(estrutura, feitas, listaCursando = []) {
    const caixa = document.getElementById('desempenho');
    if (!caixa) return;
    ultimo = { estrutura, feitas, cursando: listaCursando };
    // em curso agora (histórico): aparece na lista; só entra na média quando tiver nota
    const cursando = new Set(listaCursando);
    const { notas, aproveitadas: listaAprov = [] } = lerNotas();
    const aproveitadas = new Set(listaAprov);
    const todas = [...(opcoes.componentes[estrutura] || []), ...((opcoes.optativas || {})[estrutura] || [])];
    const naGrade = new Map(todas.map((c) => [c.codigo, c]));

    // por área: disciplinas concluídas ou com nota, e a média pesada pela carga horária
    const porArea = {};
    Object.keys(P.AREAS).forEach((a) => { porArea[a] = { itens: [], soma: 0, peso: 0 }; });
    let somaG = 0, pesoG = 0;
    todas.filter((c) => feitas.has(c.codigo) || cursando.has(c.codigo) || Number.isFinite(notas[c.codigo]))
      .sort((a, b) => (Number(a.periodo) || 99) - (Number(b.periodo) || 99) || a.codigo.localeCompare(b.codigo))
      .forEach((c) => {
        const area = porArea[areaDe(c.codigo)];
        area.itens.push(c.codigo);
        const n = notas[c.codigo];
        if (!Number.isFinite(n)) return;
        const h = horasDe(naGrade.get(c.codigo).creditos) || 1;
        area.soma += n * h; area.peso += h; somaG += n * h; pesoG += h;
      });
    const medias = {};
    Object.entries(porArea).forEach(([a, v]) => { medias[a] = v.peso ? v.soma / v.peso : null; });
    const geral = pesoG ? somaG / pesoG : null;

    const focoAntes = document.activeElement?.closest?.('#desempenho') ? document.activeElement.dataset.codigo : null;
    caixa.innerHTML = `
      <div class="mural-topo">
        <h3>Desempenho <button type="button" class="info-botao" aria-label="Como a média é calculada"
          data-dica="Notas de 0 a 10, com peso pela carga horária. Disciplina refeita vale a nota mais recente. Disciplina que você está cursando aparece sem nota e só entra na média quando tiver nota; se é uma que você reprovou, a nota da reprovação sai da média. Disciplina aproveitada de outro curso (sem nota do ${SIGLA}) conta como 7,0.">i</button></h3>
        ${pesoG ? '<button type="button" class="botao-linkedin" id="compartilharDesempenho"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002zM7 8.48H3V21h4V8.48zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68z"/></svg>Publicar no LinkedIn</button>' : ''}
      </div>
      <p class="aviso-linkedin" id="avisoLinkedin" role="status" hidden>O LinkedIn abriu com o link do seu desempenho, e o banner aparece como capa. Escreva um texto e publique. O link mostra só as médias por área, sem disciplinas nem notas. Prefere postar como foto? <button type="button" class="link" id="baixarDesempenho">Baixar a imagem</button></p>
      ${pesoG ? '' : '<p class="mural-vazio">Importe o histórico do SIGAA ou abra uma área abaixo e digite as notas.</p>'}
      <div class="des-corpo">
        ${radar(medias, geral)}
        <div class="des-areas">
          ${Object.entries(porArea).map(([a, v]) => `
            <details data-area="${esc(a)}" style="--cor:${VISUAL[a].cor}" ${abertas.has(a) ? 'open' : ''}>
              <summary>
                <span class="des-icone">${icone(a)}</span>
                <span class="des-nome">${esc(a)}</span>
                <span class="des-barra" aria-hidden="true"><i style="width:${medias[a] == null ? 0 : medias[a] * 10}%"></i></span>
                <strong>${medias[a] == null ? '—' : fmt(medias[a])}</strong>
              </summary>
              ${v.itens.length ? `<ul>${v.itens.map((c) => `
                <li><label for="nota-${c}">${esc(nomeCurto(c))}${cursando.has(c) ? ' <span class="des-aprov des-cursando" data-dica="Você está cursando: entra na média quando tiver nota. Pode digitar a nota parcial se quiser.">cursando</span>' : ''}${aproveitadas.has(c) ? ` <span class="des-aprov" data-dica="Aproveitada de outro curso: sem nota do ${SIGLA}, conta como 7,0. Pode trocar a nota se quiser.">aproveitada</span>` : ''}</label>
                  <input id="nota-${c}" type="text" inputmode="decimal" maxlength="4" data-codigo="${c}"
                    value="${Number.isFinite(notas[c]) ? fmt(notas[c]).replace(',0', '') : ''}" placeholder="—"></li>`).join('')}</ul>`
                : '<p class="des-sem">Nenhuma disciplina concluída nesta área.</p>'}
            </details>`).join('')}
        </div>
      </div>
      ${pesoG ? `<ul class="des-legenda" aria-label="Legenda do gráfico">
          <li><i class="leg-aluno" aria-hidden="true"></i>Sua média em cada área</li>
          <li><i class="leg-geral" aria-hidden="true"></i>Sua média geral (${fmt(geral)}): o que passa da linha está acima dela</li>
        </ul>` : ''}`;
    const chaveMedias = JSON.stringify([medias, geral]);
    if (pesoG && chaveMedias !== ultimaChave) pendente = true;
    ultimaChave = chaveMedias;
    prepararAnimacao(caixa.querySelector('.radar'));
    const botaoLinkedin = caixa.querySelector('#compartilharDesempenho');
    if (botaoLinkedin) botaoLinkedin.onclick = () => { compartilharDesempenho(medias, geral); window.registrarUso?.('acao:linkedin'); };
    const botaoBaixar = caixa.querySelector('#baixarDesempenho');
    if (botaoBaixar) botaoBaixar.onclick = () => { baixarImagemDesempenho(medias, geral); window.registrarUso?.('acao:baixar_desempenho'); };
    if (focoAntes) {
      const ent = caixa.querySelector(`input[data-codigo="${focoAntes}"]`);
      if (ent) { ent.focus(); ent.setSelectionRange(ent.value.length, ent.value.length); }
    }

    caixa.querySelectorAll('details').forEach((d) => d.addEventListener('toggle', () => {
      if (d.open) abertas.add(d.dataset.area); else abertas.delete(d.dataset.area);
    }));
    caixa.onkeydown = (e) => { if (e.key === 'Enter' && e.target.matches('input[data-codigo]')) { e.preventDefault(); e.target.blur(); } };
    // a nota é gravada ao sair do campo (ou Enter), para não redesenhar enquanto digita
    caixa.onchange = (e) => {
      const ent = e.target.closest('input[data-codigo]');
      if (!ent) return;
      const atual = lerNotas();
      const texto = ent.value.trim().replace(',', '.');
      const v = texto === '' ? null : Number(texto);
      // nota digitada à mão deixa de ser a do aproveitamento
      atual.aproveitadas = (atual.aproveitadas || []).filter((c) => c !== ent.dataset.codigo);
      if (v === null) delete atual.notas[ent.dataset.codigo];
      else if (Number.isFinite(v) && v >= 0 && v <= 10) atual.notas[ent.dataset.codigo] = Math.round(v * 10) / 10;
      else { ent.value = ''; return; }
      guardado.gravar(CHAVE_NOTAS, atual);
      desenharDesempenho(ultimo.estrutura, ultimo.feitas, ultimo.cursando);
    };
  }

  window.Plano = { criar, proximaMatricula, horariosDe, guardado, areaDe, icone, VISUAL };
  window.Desempenho = { desenhar: desenharDesempenho, importar: importarNotas, limpar: limparNotas, esquecer: esquecerNotas };
})();
