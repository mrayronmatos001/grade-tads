// =====================================================================
// Mural da próxima matrícula e gráfico de desempenho, em "O que posso cursar".
// Usa os dados de planejamento.js e utilitários de app.js (opcoes, esc,
// bonito, nomeDe, horasDe). Tudo fica só no navegador (localStorage).
// =====================================================================
(() => {
  const P = window.PLANEJAMENTO;
  const DIAS = { 2: 'Seg', 3: 'Ter', 4: 'Qua', 5: 'Qui', 6: 'Sex', 7: 'Sáb' };
  const TURNOS = { M: 'Manhã', T: 'Tarde', N: 'Noite' };
  const CORES = ['#2563eb', '#0e9fb5', '#7c3aed', '#d97706', '#db2777', '#059669', '#4f46e5', '#0284c7', '#b45309', '#9333ea'];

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

  function textoHorario(codigo) {
    // "35M23" -> "Ter e Qui, 08:55–10:35"
    return String(codigo).trim().split(/\s+/).map((parte) => {
      const m = parte.match(/^([2-7]+)([MTN])([1-6]+)$/);
      if (!m) return parte;
      const dias = [...m[1]].map((d) => DIAS[d]);
      const slots = [...m[3]].map(Number);
      const ini = P.HORARIOS[m[2]][slots[0] - 1];
      const fim = P.FIM[m[2]][slots[slots.length - 1] - 1];
      return `${dias.length > 1 ? `${dias.slice(0, -1).join(', ')} e ${dias[dias.length - 1]}` : dias[0]}, ${ini}–${fim}`;
    }).join(' · ');
  }

  // -------------------------------------------------------------------
  // Mural
  // -------------------------------------------------------------------
  function criar({ estrutura, salvo, aoMudar }) {
    const ofertas = Object.keys(P.OFERTAS).sort();
    const sugerido = proximaMatricula();
    let periodo = salvo?.periodo && P.OFERTAS[salvo.periodo] ? salvo.periodo
      : P.OFERTAS[sugerido] ? sugerido : ofertas[ofertas.length - 1];
    const planejadas = new Map(Object.entries(salvo?.planejadas || {})); // codigo -> índice da turma
    let aviso = '';
    let estadoTrilha = { feitas: new Set(), livre: () => false };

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
      get periodo() { return periodo; },
      tem: (codigo) => planejadas.has(codigo),
      adicionar(codigo) {
        const r = encaixe(codigo);
        if (r.semTurma) { aviso = `${nomeCurto(codigo)} não tem turma cadastrada em ${periodo}.`; return false; }
        if (r.choques) { aviso = `${nomeCurto(codigo)} choca com ${r.choques.map(nomeCurto).join(' e ')}.`; return false; }
        planejadas.set(codigo, r.turma);
        aviso = '';
        return true;
      },
      remover(codigo) { planejadas.delete(codigo); aviso = ''; },
      limpar() { planejadas.clear(); aviso = ''; },
      estado: () => ({ periodo, planejadas: Object.fromEntries(planejadas) }),

      // chamado a cada atualização da linha do tempo
      aplicar(caixa, feitas, livre) {
        estadoTrilha = { feitas, livre };
        // tira do mural o que foi concluído ou perdeu o pré-requisito
        [...planejadas.keys()].forEach((c) => { if (feitas.has(c) || !livre(c)) planejadas.delete(c); });
        const temOferta = Object.keys(oferta()).length > 0;
        caixa.querySelectorAll('.etiqueta').forEach((el) => {
          const c = el.dataset.codigo;
          const plan = planejadas.has(c);
          const candidata = !plan && !feitas.has(c) && livre(c) && temOferta;
          const r = candidata ? encaixe(c) : {};
          el.classList.toggle('planejada', plan);
          el.classList.toggle('conflito', !!r.choques);
          const opt = el.classList.contains('etiqueta-opt');
          el.classList.toggle('sem-turma', !!r.semTurma && !opt);
          const estado = el.querySelector('.estado');
          if (plan) { estado.textContent = 'No mural'; el.title = `Cursar em ${periodo}: ${textoHorario(turmasDe(c)[planejadas.get(c)].h)}`; }
          else if (r.choques) { estado.textContent = 'Choca horário'; el.title = `Choca com ${r.choques.map(nomeCurto).join(' e ')}`; }
          else if (r.semTurma && !opt) { estado.textContent = 'Sem turma'; el.title = `Sem turma cadastrada em ${periodo}`; }
          else if (candidata && opt && r.turma !== undefined) { estado.textContent = `Turma em ${periodo}`; }
        });
        desenharMural();
      },
    };

    function blocos() {
      const lista = [];
      let i = 0;
      planejadas.forEach((idx, cod) => {
        const t = turmasDe(cod)[idx];
        const cor = CORES[i++ % CORES.length];
        if (!t) return;
        const porDia = {};
        horariosDe(t.h).forEach((h) => (porDia[`${h.dia}${h.turno}`] ||= []).push(h.slot));
        Object.entries(porDia).forEach(([k, slots]) => {
          slots.sort((a, b) => a - b);
          let ini = slots[0];
          for (let j = 1; j <= slots.length; j++) {
            if (j === slots.length || slots[j] !== slots[j - 1] + 1) {
              lista.push({ cod, cor, dia: Number(k[0]), turno: k[1], de: ini, ate: slots[j - 1] });
              ini = slots[j];
            }
          }
        });
      });
      return lista;
    }

    // linhas do mural: os turnos usados, com todos os horários de cada um
    function geometria(bl) {
      const turnos = ['M', 'T', 'N'].filter((t) => bl.some((b) => b.turno === t));
      const dias = [2, 3, 4, 5, 6, ...(bl.some((b) => b.dia === 7) ? [7] : [])];
      const linhas = [];
      turnos.forEach((t) => P.HORARIOS[t].forEach((_, s) => linhas.push({ turno: t, slot: s + 1 })));
      const linhaDe = (t, s) => linhas.findIndex((l) => l.turno === t && l.slot === s);
      return { turnos, dias, linhas, linhaDe };
    }

    function desenharMural() {
      const caixa = document.getElementById('plano');
      if (!caixa) return;
      const bl = blocos();
      const { dias, linhas, linhaDe } = geometria(bl);
      const opcoesPeriodo = [...new Set([...ofertas, sugerido])].sort();
      const horasTotal = [...planejadas.keys()].reduce((s, c) => s + horasDisc(c), 0);
      const cores = {};
      let i = 0;
      planejadas.forEach((_, c) => { cores[c] = CORES[i++ % CORES.length]; });

      const grade = bl.length ? `
        <div class="mural-grade" style="--dias:${dias.length}">
          <span class="mural-canto"></span>
          ${dias.map((d, j) => `<span class="mural-dia" style="grid-column:${j + 2}">${DIAS[d]}</span>`).join('')}
          ${linhas.map((l, r) => `<span class="mural-hora${l.slot === 1 && r ? ' novo-turno' : ''}" style="grid-row:${r + 2}">${P.HORARIOS[l.turno][l.slot - 1]}</span>
            ${dias.map((d, j) => `<span class="mural-celula${l.slot === 1 && r ? ' novo-turno' : ''}" style="grid-row:${r + 2};grid-column:${j + 2}"></span>`).join('')}`).join('')}
          ${bl.map((b) => `<span class="mural-bloco" style="--cor:${b.cor};grid-column:${dias.indexOf(b.dia) + 2};grid-row:${linhaDe(b.turno, b.de) + 2} / span ${b.ate - b.de + 1}" title="${esc(nomeCurto(b.cod))}">
              <code>${b.cod}</code><b>${esc(nomeCurto(b.cod))}</b></span>`).join('')}
        </div>` : `<p class="mural-vazio">Toque <strong>duas vezes</strong> numa disciplina liberada para colocá-la aqui. As que não couberem no horário ficam em <span class="mural-verm">vermelho</span>.</p>`;

      const lista = [...planejadas.entries()].map(([c, idx]) => {
        const turmas = turmasDe(c);
        const ocup = ocupados(c);
        const seletor = turmas.length > 1 ? `<select class="mural-turma" data-codigo="${c}" aria-label="Turma de ${esc(nomeCurto(c))}">
            ${turmas.map((t, k) => {
              const cabe = k === idx || !horariosDe(t.h).some((h) => ocup.has(chave(h)));
              return `<option value="${k}" ${k === idx ? 'selected' : ''} ${cabe ? '' : 'disabled'}>Turma ${k + 1}: ${t.h}${cabe ? '' : ' (choca)'}</option>`;
            }).join('')}</select>` : `<span class="mural-cod-h">${turmas[idx].h}</span>`;
        return `<li style="--cor:${cores[c]}">
            <span class="mural-ponto" aria-hidden="true"></span>
            <span class="mural-item"><b><code>${c}</code> ${esc(nomeCurto(c))}${ehOptativa(estrutura, c) ? ' <small class="selo-opt">optativa</small>' : ''}</b>
              <small>${textoHorario(turmas[idx].h)} · ${horasDisc(c)} h</small></span>
            ${seletor}
            <button type="button" class="mural-tirar" data-codigo="${c}" aria-label="Tirar ${esc(nomeCurto(c))} do mural">×</button>
          </li>`;
      }).join('');

      caixa.innerHTML = `
        <div class="mural-topo">
          <div>
            <h3>Mural da matrícula</h3>
            <p class="mural-sub">${planejadas.size ? `${planejadas.size === 1 ? '1 disciplina' : `${planejadas.size} disciplinas`} · ${horasTotal} h` : 'O que você quer cursar no próximo semestre'}</p>
          </div>
          <label class="mural-periodo">Período
            <select id="periodoPlano">${opcoesPeriodo.map((p) => `<option value="${p}" ${p === periodo ? 'selected' : ''}>${p}${P.OFERTAS[p] ? '' : ' (sem oferta)'}</option>`).join('')}</select>
          </label>
        </div>
        ${P.OFERTAS[periodo] ? '' : `<p class="mural-aviso">A oferta de turmas de ${periodo} ainda não foi cadastrada.</p>`}
        ${aviso ? `<p class="mural-aviso" role="status">${esc(aviso)}</p>` : ''}
        ${grade}
        ${lista ? `<ul class="mural-lista">${lista}</ul>` : ''}
        ${planejadas.size ? `<div class="mural-acoes">
          <button type="button" class="botao-mural" id="baixarMural">Baixar imagem do mural</button>
          <button type="button" class="link" id="limparMural">Limpar mural</button>
        </div>` : ''}`;
    }

    function horasDisc(codigo) {
      const todas = [...(opcoes.componentes[estrutura] || []), ...((opcoes.optativas || {})[estrutura] || [])];
      return horasDe((todas.find((c) => c.codigo === codigo) || {}).creditos);
    }

    // imagem do mural (sempre no tema claro, para guardar ou imprimir)
    function baixarImagem() {
      const bl = blocos();
      const { dias, linhas, linhaDe } = geometria(bl);
      const W = 1080, margem = 32, colHora = 64, alt = 38, topoGrade = 104;
      const colDia = (W - margem * 2 - colHora) / dias.length;
      const itens = [...planejadas.keys()];
      const H = topoGrade + 30 + linhas.length * alt + 40 + itens.length * 30 + 56;
      const escala = 2;
      const cv = document.createElement('canvas');
      cv.width = W * escala; cv.height = H * escala;
      const g = cv.getContext('2d');
      g.scale(escala, escala);
      const fonte = (peso, tam) => `${peso} ${tam}px Figtree, system-ui, "Segoe UI", sans-serif`;
      g.fillStyle = '#f3f8f5'; g.fillRect(0, 0, W, H);
      g.fillStyle = '#1e1457'; g.font = fonte(700, 28); g.textBaseline = 'alphabetic';
      g.fillText(`Matrícula ${periodo}`, margem, 52);
      g.fillStyle = '#5a5f80'; g.font = fonte(500, 16);
      const horasTotal = itens.reduce((s, c) => s + horasDisc(c), 0);
      g.fillText(`${itens.length} ${itens.length === 1 ? 'disciplina' : 'disciplinas'} · ${horasTotal} h · Grade TADS`, margem, 80);

      const x0 = margem + colHora, y0 = topoGrade;
      g.fillStyle = '#ffffff';
      g.fillRect(margem, y0, W - margem * 2, 30 + linhas.length * alt);
      g.textAlign = 'center'; g.fillStyle = '#1e1457'; g.font = fonte(700, 15);
      dias.forEach((d, j) => g.fillText(DIAS[d], x0 + colDia * j + colDia / 2, y0 + 20));
      g.textAlign = 'right'; g.font = fonte(500, 13);
      linhas.forEach((l, r) => {
        const y = y0 + 30 + r * alt;
        g.strokeStyle = l.slot === 1 && r ? '#9aa8a0' : '#dbe5e0'; g.lineWidth = l.slot === 1 && r ? 1.5 : 1;
        g.beginPath(); g.moveTo(margem, y); g.lineTo(W - margem, y); g.stroke();
        g.fillStyle = '#5a5f80'; g.fillText(P.HORARIOS[l.turno][l.slot - 1], x0 - 10, y + 23);
      });
      g.strokeStyle = '#dbe5e0'; g.lineWidth = 1;
      dias.forEach((_, j) => { g.beginPath(); g.moveTo(x0 + colDia * j, y0); g.lineTo(x0 + colDia * j, y0 + 30 + linhas.length * alt); g.stroke(); });

      const caber = (texto, largura) => {
        if (g.measureText(texto).width <= largura) return texto;
        let t = texto;
        while (t.length > 1 && g.measureText(`${t}…`).width > largura) t = t.slice(0, -1);
        return `${t}…`;
      };
      g.textAlign = 'left';
      bl.forEach((b) => {
        const x = x0 + colDia * dias.indexOf(b.dia) + 3;
        const y = y0 + 30 + linhaDe(b.turno, b.de) * alt + 3;
        const w = colDia - 6, h = (b.ate - b.de + 1) * alt - 6;
        g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(x, y, w, h, 7); g.fill();
        g.fillStyle = `${b.cor}2e`; g.beginPath(); g.roundRect(x, y, w, h, 7); g.fill();
        g.fillStyle = b.cor; g.fillRect(x, y, 4, h);
        g.fillStyle = '#1e1457'; g.font = fonte(700, 13);
        g.fillText(b.cod, x + 11, y + 19);
        g.font = fonte(500, 12.5);
        const palavras = nomeCurto(b.cod).split(' ');
        let linha = '', yy = y + 37;
        for (const p of palavras) {
          const tent = linha ? `${linha} ${p}` : p;
          if (g.measureText(tent).width > w - 16 && linha) {
            if (yy + 16 > y + h) break;
            g.fillText(linha, x + 11, yy); yy += 16; linha = p;
          } else linha = tent;
        }
        if (linha && yy <= y + h - 4) g.fillText(caber(linha, w - 16), x + 11, yy);
      });

      let y = y0 + 30 + linhas.length * alt + 40;
      itens.forEach((c, k) => {
        const t = turmasDe(c)[planejadas.get(c)];
        g.fillStyle = CORES[k % CORES.length]; g.beginPath(); g.arc(margem + 7, y - 5, 6, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#1e1457'; g.font = fonte(700, 15); g.fillText(c, margem + 22, y);
        g.font = fonte(500, 15); g.fillText(caber(nomeCurto(c), 470), margem + 112, y);
        g.fillStyle = '#5a5f80'; g.fillText(`${t.h} · ${textoHorario(t.h)} · ${horasDisc(c)} h`, margem + 600, y);
        y += 30;
      });
      g.fillStyle = '#5a5f80'; g.font = fonte(500, 12);
      g.fillText('Planejamento feito em grade-tads.vercel.app — confirme as turmas no SIGAA.', margem, H - 22);

      cv.toBlob((blob) => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `mural-${periodo}.png`;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      }, 'image/png');
    }

    // eventos do mural (o conteúdo é redesenhado; o ouvinte fica na caixa)
    const caixa = document.getElementById('plano');
    if (caixa) {
      caixa.onclick = (e) => {
        const tirar = e.target.closest('.mural-tirar');
        if (tirar) { ctl.remover(tirar.dataset.codigo); aoMudar(); }
        else if (e.target.closest('#limparMural')) { ctl.limpar(); aoMudar(); }
        else if (e.target.closest('#baixarMural')) baixarImagem();
      };
      caixa.onchange = (e) => {
        if (e.target.id === 'periodoPlano') { periodo = e.target.value; planejadas.clear(); aviso = ''; aoMudar(); }
        else if (e.target.classList.contains('mural-turma')) { planejadas.set(e.target.dataset.codigo, Number(e.target.value)); aoMudar(); }
      };
    }
    return ctl;
  }

  // -------------------------------------------------------------------
  // Desempenho: média (0 a 10) por área, ponderada pela carga horária
  // -------------------------------------------------------------------
  const CHAVE_NOTAS = 'grade_notas';
  const lerNotas = () => guardado.ler(CHAVE_NOTAS, { notas: {}, mc: null });

  function areaDe(codigo) {
    for (const [area, codigos] of Object.entries(P.AREAS)) if (codigos.includes(codigo)) return area;
    return 'Formação geral';
  }

  function importarNotas(notas, mc) {
    const atual = lerNotas();
    // o histórico manda: a tentativa mais recente de cada disciplina sobrescreve
    Object.entries(notas || {}).forEach(([c, n]) => { atual.notas[c] = n.media; });
    if (mc != null) atual.mc = mc;
    guardado.gravar(CHAVE_NOTAS, atual);
  }

  function radar(medias, geral) {
    const areas = Object.keys(P.AREAS);
    const N = areas.length, cx = 210, cy = 168, R = 112;
    const ponto = (i, v) => {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / N;
      return [cx + Math.cos(a) * (R * v) / 10, cy + Math.sin(a) * (R * v) / 10];
    };
    const poli = (vals) => vals.map((v, i) => ponto(i, v).map((n) => n.toFixed(1)).join(',')).join(' ');
    const aneis = [2, 4, 6, 8, 10].map((v) => `<polygon class="radar-anel" points="${poli(areas.map(() => v))}"/>`).join('');
    const eixos = areas.map((_, i) => { const [x, y] = ponto(i, 10); return `<line class="radar-eixo" x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`; }).join('');
    const escala = [2, 4, 6, 8, 10].map((v) => `<text class="radar-escala" x="${cx + 4}" y="${(cy - (R * v) / 10 + 4).toFixed(1)}">${v}</text>`).join('');
    const rotulos = areas.map((a, i) => {
      const [x, y] = ponto(i, 12.2);
      const ancora = Math.abs(x - cx) < 8 ? 'middle' : x > cx ? 'start' : 'end';
      const partes = a.split(' ');
      const meio = Math.ceil(partes.length / 2);
      const linhas = partes.length > 2 ? [partes.slice(0, meio).join(' '), partes.slice(meio).join(' ')] : [a];
      const v = medias[a];
      const dy = y < cy - 20 ? -((linhas.length) * 14) + 6 : y > cy + 20 ? 6 : -((linhas.length - 1) * 7);
      return `<text class="radar-rotulo" text-anchor="${ancora}" x="${x.toFixed(1)}" y="${(y + dy).toFixed(1)}">${linhas.map((l, k) => `<tspan x="${x.toFixed(1)}" dy="${k ? 14 : 0}">${esc(l)}</tspan>`).join('')}<tspan class="radar-valor" x="${x.toFixed(1)}" dy="15">${v == null ? '—' : fmt(v)}</tspan></text>`;
    }).join('');
    const vals = areas.map((a) => medias[a] ?? 0);
    const pontos = vals.map((v, i) => { const [x, y] = ponto(i, v); return medias[areas[i]] == null ? '' : `<circle class="radar-ponto" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4"/>`; }).join('');
    return `<svg class="radar" viewBox="0 0 420 340" role="img" aria-label="Média por área: ${areas.map((a) => `${a} ${medias[a] == null ? 'sem nota' : fmt(medias[a])}`).join(', ')}">
      ${aneis}${eixos}${escala}
      ${geral != null ? `<polygon class="radar-geral" points="${poli(areas.map(() => geral))}"/>` : ''}
      <polygon class="radar-aluno" points="${poli(vals)}"/>
      ${pontos}${rotulos}
    </svg>`;
  }

  let chaveEditor = '';
  let ultimo = { estrutura: null, feitas: new Set() };
  function desenharDesempenho(estrutura, feitas) {
    const caixa = document.getElementById('desempenho');
    if (!caixa) return;
    ultimo = { estrutura, feitas };
    const { notas, mc } = lerNotas();
    const todas = [...(opcoes.componentes[estrutura] || []), ...((opcoes.optativas || {})[estrutura] || [])];
    const naGrade = new Map(todas.map((c) => [c.codigo, c]));
    const comNota = Object.entries(notas).filter(([c, n]) => naGrade.has(c) && Number.isFinite(n));

    const soma = {}, peso = {}, qtd = {};
    let somaG = 0, pesoG = 0;
    comNota.forEach(([c, n]) => {
      const a = areaDe(c), h = horasDe(naGrade.get(c).creditos) || 1;
      soma[a] = (soma[a] || 0) + n * h; peso[a] = (peso[a] || 0) + h; qtd[a] = (qtd[a] || 0) + 1;
      somaG += n * h; pesoG += h;
    });
    const medias = {};
    Object.keys(P.AREAS).forEach((a) => { medias[a] = peso[a] ? soma[a] / peso[a] : null; });
    const geral = pesoG ? somaG / pesoG : null;

    let grafico = caixa.querySelector('.des-grafico');
    if (!grafico) {
      caixa.innerHTML = `
        <div class="des-topo"><h3>Desempenho por área</h3><p class="mural-sub">Média de 0 a 10, pesada pela carga horária. Se refez uma disciplina, vale a nota mais recente.</p></div>
        <div class="des-grafico"></div>
        <details class="des-notas"><summary>Notas por disciplina</summary><div class="des-lista"></div></details>`;
      grafico = caixa.querySelector('.des-grafico');
      caixa.oninput = (e) => {
        const ent = e.target.closest('input[data-codigo]');
        if (!ent) return;
        const atual = lerNotas();
        const v = ent.value.trim() === '' ? null : Number(ent.value.replace(',', '.'));
        if (v === null) delete atual.notas[ent.dataset.codigo];
        else if (Number.isFinite(v) && v >= 0 && v <= 10) atual.notas[ent.dataset.codigo] = v;
        else return;
        guardado.gravar(CHAVE_NOTAS, atual);
        desenharDesempenho(ultimo.estrutura, ultimo.feitas);
      };
    }

    grafico.innerHTML = comNota.length ? `
      ${radar(medias, geral)}
      <div class="radar-legenda">
        <span><i class="leg-aluno"></i>Sua média por área</span>
        <span><i class="leg-geral"></i>Sua média geral: <strong>${fmt(geral)}</strong></span>
        ${mc != null ? `<span>MC no SIGAA: <strong>${mc.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}</strong></span>` : ''}
      </div>
      <ul class="radar-tabela">${Object.keys(P.AREAS).map((a) => `<li><span>${esc(a)}</span><strong>${medias[a] == null ? '—' : fmt(medias[a])}</strong><small>${qtd[a] ? (qtd[a] === 1 ? '1 disciplina' : `${qtd[a]} disciplinas`) : 'sem nota'}</small></li>`).join('')}</ul>`
      : '<p class="mural-vazio">Importe o histórico do SIGAA ou digite as notas em “Notas por disciplina” para ver o gráfico.</p>';

    // editor: concluídas e as que já têm nota (refeitas ou reprovadas)
    const codigos = todas.filter((c) => feitas.has(c.codigo) || notas[c.codigo] != null)
      .sort((a, b) => (Number(a.periodo) || 99) - (Number(b.periodo) || 99) || a.codigo.localeCompare(b.codigo))
      .map((c) => c.codigo);
    const nova = `${estrutura}|${codigos.join(',')}`;
    const lista = caixa.querySelector('.des-lista');
    if (nova !== chaveEditor || !lista.childElementCount) {
      chaveEditor = nova;
      lista.innerHTML = codigos.length ? codigos.map((c) => `
        <label><code>${c}</code><span>${esc(nomeCurto(c))}<small>${esc(areaDe(c))}</small></span>
          <input type="number" inputmode="decimal" min="0" max="10" step="0.1" data-codigo="${c}" value="${notas[c] ?? ''}" placeholder="—" aria-label="Nota de ${esc(nomeCurto(c))}"></label>`).join('')
        : '<p class="mural-sub">Marque as disciplinas concluídas para digitar as notas.</p>';
    }
  }

  window.Plano = { criar, proximaMatricula, horariosDe, guardado };
  window.Desempenho = { desenhar: desenharDesempenho, importar: importarNotas };
})();
