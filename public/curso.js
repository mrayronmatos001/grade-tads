// =====================================================================
// Cursos da página e o curso escolhido. Carrega antes dos outros scripts:
// a grade, as turmas, as áreas do desempenho e o que fica guardado no
// navegador dependem do curso.
//
// Para um curso novo: acrescente aqui (com o código do curso no banco),
// a grade no banco (veja sql/curso_bti_noturno.sql) e as turmas em
// public/planejamento.js.
// =====================================================================
(function () {
  const CATALOGO = [
    {
      sigla: 'UFRN', nome: 'Universidade Federal do Rio Grande do Norte', logo: 'img/ufrn-selo.png',
      cursos: [
        {
          id: 'ufrn-tads', codigo: 'TADS', sigla: 'TADS', nome: 'Análise e Desenvolvimento de Sistemas',
          unidade: 'Escola Agrícola de Jundiaí · Macaíba', logo: 'img/logo-tads-128.png',
          // como o nome do curso aparece no histórico do SIGAA
          historico: 'AN[ÁA]LISE E DESENVOLVIMENTO DE SISTEMAS',
          // código das disciplinas do próprio curso (as outras são de outros departamentos)
          prefixo: 'TAD',
          // disciplinas que já aparecem escolhidas nas perguntas
          exemplos: { exige: 'TAD0156', libera: 'TAD0009' },
        },
        {
          id: 'ufrn-bti-noturno', codigo: 'BTI', sigla: 'BTI', nome: 'Tecnologia da Informação · Noturno',
          detalhe: 'Bacharelado, formação generalista',
          unidade: 'Instituto Metrópole Digital · Natal', logo: 'img/logo-bti-128.png',
          historico: 'TECNOLOGIA DA INFORMA[ÇC][ÃA]O',
          prefixo: 'IMD',
          exemplos: { exige: 'IMD0039', libera: 'IMD1012' },
          corTema: '#0b47c4',
        },
      ],
    },
  ];
  const CHAVE = 'grade_curso';
  const todos = CATALOGO.flatMap((u) => u.cursos.map((c) => ({ ...c, uni: u.sigla, universidade: u.nome })));
  let escolhido = null;
  try { escolhido = localStorage.getItem(CHAVE); } catch { /* sem armazenamento */ }
  // sem escolha (primeira visita) vale o TADS até a pessoa escolher
  const atual = todos.find((c) => c.id === escolhido) || todos[0];

  window.CATALOGO = CATALOGO;
  window.CURSO = atual;
  window.CURSO_ESCOLHIDO = todos.some((c) => c.id === escolhido) ? escolhido : null;
  // o que fica guardado no navegador é separado por curso; o TADS mantém
  // as chaves de antes, para ninguém perder o que já marcou
  window.chaveCurso = (base) => (atual.codigo === 'TADS' ? base : `${base}:${atual.id}`);

  // cores do curso (o tema do BTI fica em style.css, em :root[data-curso="bti"])
  if (atual.codigo === 'TADS') delete document.documentElement.dataset.curso;
  else document.documentElement.dataset.curso = atual.codigo.toLowerCase();
  if (atual.corTema) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', atual.corTema);

  // logotipo do curso no topo, antes de a página terminar de carregar
  const logo = document.querySelector('.marca img');
  if (logo && atual.logo) {
    logo.src = atual.logo;
    logo.alt = `Logotipo do curso ${atual.sigla} da ${atual.uni}`;
  }
  const nome = document.getElementById('nomeCurso');
  if (nome && atual.codigo !== 'TADS') nome.textContent = `${atual.nome}, ${atual.uni}`;
})();
