// =====================================================================
// Banner do desempenho para o LinkedIn (capa do link, 1200×627).
// A página monta um link com as médias por área; o LinkedIn lê a tag
// og:image desse link e mostra esta imagem como capa do post.
// Só as médias vão no link: nenhuma disciplina, nota ou nome.
// =====================================================================
const fs = require('fs');
const path = require('path');

// mesma ordem, nomes e cores de public/plano.js
const AREAS = [
  ['Programação', '#2563eb'],
  ['Engenharia de Software', '#7c3aed'],
  ['Dados e IA', '#0d9488'],
  ['Infraestrutura e Sistemas', '#d97706'],
  ['Matemática e Estatística', '#db2777'],
  ['Formação geral', '#5b6b82'],
];

// cursos que podem aparecer no banner (?c=BTI); sem c, é o TADS
const CURSOS = {
  // cor e corEscura: as do logotipo de cada curso
  TADS: { sigla: 'TADS', nome: 'Análise e Desenvolvimento de Sistemas', cor: '#457e51', corEscura: '#36673f' },
  BTI: { sigla: 'BTI', nome: 'Tecnologia da Informação', cor: '#0b47c4', corEscura: '#0a3a9e' },
};
const cursoDe = (c) => CURSOS[String(c || '').toUpperCase()] || CURSOS.TADS;

// "7.6" -> 7.6; aceita só 0 a 10 com uma casa; "-" = área sem nota
function lerNota(texto) {
  if (texto === '-' || texto === '') return null;
  if (!/^\d{1,2}(\.\d)?$/.test(texto || '')) return undefined;
  const n = Number(texto);
  return n >= 0 && n <= 10 ? n : undefined;
}

// valida ?m=7.6&a=8.5,4.9,5.1,9.2,9.0,9.7 -> { media, notas } ou null
function lerParametros(query) {
  const media = lerNota(String(query.m ?? ''));
  const partes = String(query.a ?? '').split(',');
  if (media == null || partes.length !== AREAS.length) return null;
  const notas = partes.map(lerNota);
  if (notas.some((n) => n === undefined)) return null;
  return { media, notas, curso: cursoDe(query.c) };
}

const fmt = (n) => n.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

let fontes = null;
function carregarFontes() {
  if (!fontes) {
    fontes = [
      { name: 'Sora', weight: 800, style: 'normal', data: fs.readFileSync(path.join(__dirname, 'fonts', 'sora-latin-800-normal.woff')) },
      { name: 'Figtree', weight: 500, style: 'normal', data: fs.readFileSync(path.join(__dirname, 'fonts', 'figtree-latin-500-normal.woff')) },
      { name: 'Figtree', weight: 700, style: 'normal', data: fs.readFileSync(path.join(__dirname, 'fonts', 'figtree-latin-700-normal.woff')) },
    ];
  }
  return fontes;
}

// radar desenhado como SVG (sem texto), embutido como imagem
function svgRadar(notas, media) {
  const N = AREAS.length, cx = 170, cy = 170, R = 130;
  const ponto = (i, v) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / N;
    return [cx + Math.cos(a) * R * v / 10, cy + Math.sin(a) * R * v / 10];
  };
  const poli = (vals) => vals.map((v, i) => ponto(i, v).map((n) => n.toFixed(1)).join(',')).join(' ');
  const aneis = [5, 7.5, 10].map((v) => `<polygon points="${poli(AREAS.map(() => v))}" fill="none" stroke="#d5e0da" stroke-width="1.5"/>`).join('');
  const eixos = AREAS.map((_, i) => {
    const [x0, y0] = ponto(i, 3.6); const [x, y] = ponto(i, 10);
    return `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#d5e0da" stroke-width="1.5"/>`;
  }).join('');
  const temNota = notas.some((n) => n != null);
  const aluno = temNota ? `<polygon points="${poli(notas.map((n) => n ?? 0))}" fill="rgba(30,20,87,0.10)" stroke="#1e1457" stroke-width="3" stroke-linejoin="round"/>` : '';
  const geral = `<polygon points="${poli(AREAS.map(() => media))}" fill="none" stroke="#9aa0bd" stroke-width="1.5" stroke-dasharray="7 7"/>`;
  const pontos = notas.map((n, i) => {
    if (n == null) return '';
    const [x, y] = ponto(i, n);
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="10" fill="#ffffff"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" fill="${AREAS[i][1]}"/>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="340" height="340" viewBox="0 0 340 340">${aneis}${eixos}${geral}${aluno}${pontos}</svg>`;
}

// elemento no formato do satori: { type, props: { style, children } }
const el = (type, style, children, extra = {}) => ({ type, props: { style: { display: 'flex', ...style }, children, ...extra } });

async function gerarBanner({ media, notas, curso = CURSOS.TADS }) {
  const { ImageResponse } = await import('@vercel/og');
  const W = 1200, H = 627;
  const radarX = 690, radarY = 115;          // canto do radar dentro da imagem
  const N = AREAS.length, cx = radarX + 170, cy = radarY + 170, R = 130;
  const tecnicas = AREAS.map(([nome], i) => [nome, notas[i]]).filter(([nome, n]) => n != null && nome !== 'Formação geral');
  const destaque = tecnicas.sort((a, b) => b[1] - a[1])[0];

  // rótulos em volta do radar, com o valor na cor da área
  const rotulos = AREAS.map(([nome, cor], i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / N;
    const x = cx + Math.cos(a) * R * 1.18, y = cy + Math.sin(a) * R * 1.18;
    const centro = Math.abs(x - cx) < 10;
    const partes = nome.split(' ');
    const linhas = partes.length > 2 ? [partes[0], partes.slice(1).join(' ')] : [nome];
    const altura = linhas.length * 20 + 30;
    const largura = 170;
    const left = centro ? x - largura / 2 : x > cx ? x + 4 : x - largura - 4;
    const top = y < cy - 40 ? y - altura : y > cy + 40 ? y + 2 : y - altura / 2;
    const alinha = centro ? 'center' : x > cx ? 'flex-start' : 'flex-end';
    return el('div', {
      position: 'absolute', left, top, width: largura, flexDirection: 'column', alignItems: alinha,
    }, [
      ...linhas.map((l) => el('div', { fontFamily: 'Figtree', fontWeight: 700, fontSize: 16, lineHeight: 1.25, color: '#4a4f72' }, l)),
      el('div', { fontFamily: 'Sora', fontWeight: 800, fontSize: 24, color: cor }, notas[i] == null ? '—' : fmt(notas[i])),
    ]);
  });

  const raiz = el('div', {
    width: W, height: H, position: 'relative', backgroundColor: '#f3f8f5', fontFamily: 'Figtree',
  }, [
    el('div', { position: 'absolute', left: 64, top: 64, width: 560, flexDirection: 'column' }, [
      el('div', { fontFamily: 'Sora', fontWeight: 800, fontSize: 48, color: '#1e1457', lineHeight: 1.05 }, 'Meu desempenho'),
      el('div', { fontFamily: 'Sora', fontWeight: 800, fontSize: 48, color: curso.cor, lineHeight: 1.05, marginTop: 4 }, `no ${curso.sigla} · UFRN`),
      el('div', { fontSize: 21, fontWeight: 500, color: '#5a5f80', marginTop: 16, lineHeight: 1.35 }, 'Média por área, de 0 a 10'),
      el('div', { alignItems: 'flex-end', marginTop: 44 }, [
        el('div', { fontFamily: 'Sora', fontWeight: 800, fontSize: 120, color: '#1e1457', lineHeight: 1 }, fmt(media)),
        el('div', { fontWeight: 700, fontSize: 22, color: curso.corEscura, marginLeft: 18, marginBottom: 18, letterSpacing: 2 }, 'MÉDIA GERAL'),
      ]),
      destaque ? el('div', { fontSize: 24, fontWeight: 700, color: '#1e1457', marginTop: 18, lineHeight: 1.3 },
        `Destaque: ${destaque[0]} (${fmt(destaque[1])})`) : el('div', {}, ''),
    ]),
    el('img', { position: 'absolute', left: radarX, top: radarY, width: 340, height: 340 }, undefined,
      { src: `data:image/svg+xml;base64,${Buffer.from(svgRadar(notas, media)).toString('base64')}`, width: 340, height: 340 }),
    ...rotulos,
    el('div', { position: 'absolute', left: 64, right: 64, bottom: 40, borderTop: '2px solid #d5e0da', paddingTop: 18, justifyContent: 'space-between', alignItems: 'center' }, [
      el('div', { fontFamily: 'Sora', fontWeight: 800, fontSize: 26, color: curso.corEscura }, 'grade-tads.vercel.app'),
      el('div', { fontSize: 19, fontWeight: 500, color: '#5a5f80' }, `${curso.nome} · UFRN`),
    ]),
  ]);

  const resposta = new ImageResponse(raiz, { width: W, height: H, fonts: carregarFontes() });
  return Buffer.from(await resposta.arrayBuffer());
}

module.exports = { AREAS, lerParametros, gerarBanner, fmt, cursoDe };
