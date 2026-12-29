// =====================================================================
// Atividades complementares do TADS/UFRN (e, no fim, as do BTI)
// Fonte: tabela da Resolução nº 01/2019 do Colegiado do Curso
// (alterada pela Resolução nº 01/2021), publicada no SIGAA.
//
// d      = descrição da atividade
// chi    = horas que cada atividade vale
// por    = 'mes' (por mês) | 'item' (por atividade)
//          'total' (a carga do curso feito) | 'dobro' (2× a carga) | 'metade' (½ da carga)
// teto   = máximo que aquele item pode somar no curso (CHTP)
// niveis = quando a mesma atividade vale diferente conforme o âmbito:
//          [rótulo, horas] — cada nível tem o mesmo teto
// =====================================================================
window.ATIVIDADES_COMPLEMENTARES = [
  {
    artigo: 'Art. 5º', titulo: 'Iniciação profissional', itens: [
      { d: 'Bolsa de apoio técnico', chi: 10, por: 'mes', teto: 60 },
      { d: 'Atividade profissional em Análise e Desenvolvimento de Sistemas ou área correlata', chi: 10, por: 'mes', teto: 60 },
      { d: 'Produto de software registrado, feito a partir de projeto de ensino, pesquisa ou extensão', chi: 30, por: 'item', teto: 60 },
      { d: 'Pré-incubação em incubadora de negócios instituída nacionalmente', chi: 5, por: 'mes', teto: 120 },
      { d: 'Incubação em incubadora de negócios instituída nacionalmente', chi: 15, por: 'mes', teto: 120 },
      { d: 'Empresa júnior registrada na Pró-Reitoria de Pesquisa', chi: 15, por: 'mes', teto: 120 },
    ],
  },
  {
    artigo: 'Art. 6º', titulo: 'Iniciação à docência', itens: [
      { d: 'Monitoria, remunerada ou voluntária, reconhecida pela Pró-Reitoria de Graduação', chi: 15, por: 'mes', teto: 120 },
      { d: 'Programa de Educação Tutorial (PET) reconhecido pela Pró-Reitoria de Graduação', chi: 15, por: 'mes', teto: 120 },
      { d: 'EIPE (Encontro Integrado dos Projetos de Ensino) como ouvinte', chi: 2, por: 'item', teto: 4 },
      { d: 'EIPE (Encontro Integrado dos Projetos de Ensino) como apresentador', chi: 8, por: 'item', teto: 16 },
      { d: 'Assistir à defesa pública de TCC', chi: 1, por: 'item', teto: 20 },
      { d: 'Assistir à defesa pública de dissertação ou tese de pós-graduação', chi: 3, por: 'item', teto: 30 },
      { d: 'Visita técnica organizada por professor ou pelo departamento do aluno', chi: 5, por: 'item', teto: 30 },
      { d: 'Atividades de educação das relações étnico-raciais e de história e cultura afro-brasileira e indígena', chi: 15, por: 'item', teto: 60 },
    ],
  },
  {
    artigo: 'Art. 7º', titulo: 'Iniciação à pesquisa', itens: [
      { d: 'Iniciação científica, remunerada ou voluntária, em projeto cadastrado na Pró-Reitoria de Pesquisa', chi: 15, por: 'mes', teto: 120 },
      { d: 'Comunicação oral em congresso, seminário ou evento científico', por: 'item', teto: 120,
        niveis: [['Local ou regional', 5], ['Nacional', 10], ['Internacional', 25]] },
      { d: 'Artigo publicado em congresso, seminário ou evento científico', por: 'item', teto: 120,
        niveis: [['Local ou regional', 10], ['Nacional', 20], ['Internacional', 50]] },
      { d: 'Banner ou pôster apresentado em congresso, seminário ou evento científico', por: 'item', teto: 120,
        niveis: [['Local ou regional', 5], ['Nacional', 15], ['Internacional', 25]] },
      { d: 'Artigo em periódico científico, conforme o Qualis CAPES', por: 'item', teto: 120,
        niveis: [['Qualis A', 90], ['Qualis B', 60], ['Qualis C', 30]] },
      { d: 'Palestra em evento científico ou cultural', chi: 10, por: 'item', teto: 40 },
      { d: 'Capítulo de livro em Análise e Desenvolvimento de Sistemas ou área correlata', chi: 30, por: 'item', teto: 60 },
      { d: 'Livro em Análise e Desenvolvimento de Sistemas ou área correlata', chi: 100, por: 'item', teto: 120 },
    ],
  },
  {
    artigo: 'Art. 8º', titulo: 'Extensão', itens: [
      { d: 'Cursos e minicursos reconhecidos por IES, em Análise e Desenvolvimento de Sistemas ou área correlata', por: 'total', teto: 60 },
      { d: 'Curso de idiomas de departamento ou instituto ligado à UFRN/MEC', chi: 10, por: 'mes', teto: 60 },
      { d: 'Representante estudantil no colegiado do curso, em plenárias departamentais ou conselhos', chi: 2, por: 'mes', teto: 30 },
    ],
  },
  {
    artigo: 'Art. 8º-A', titulo: 'Extensão curricular', itens: [
      { d: 'Projeto de extensão registrado na Pró-Reitoria de Extensão, remunerado ou voluntário', chi: 15, por: 'mes', teto: 120 },
      { d: 'Organização de atividade de extensão registrada na Pró-Reitoria de Extensão', chi: 10, por: 'item', teto: 60 },
      { d: 'Ministrar minicurso em evento de extensão registrado na Pró-Reitoria de Extensão', por: 'dobro', teto: 120 },
      { d: 'Produção técnico-científica de ações de extensão, publicada em evento', por: 'item', teto: 120,
        niveis: [['Local ou regional', 10], ['Nacional', 20], ['Internacional', 50]] },
      { d: 'Estágio não obrigatório conveniado com a UFRN', chi: 15, por: 'mes', teto: 120 },
    ],
  },
  {
    artigo: 'Art. 9º', titulo: 'Participação em eventos', itens: [
      { d: 'Participação em eventos', por: 'metade', teto: 60 },
      { d: 'Concurso, prêmio, competição ou hackathon em Análise e Desenvolvimento de Sistemas ou área correlata', por: 'item', teto: 120,
        niveis: [['Nacional', 30], ['Internacional', 60]] },
      { d: 'Competição esportiva, nacional ou regional, representando a UFRN', chi: 15, por: 'item', teto: 60 },
    ],
  },
];

// fonte mostrada embaixo da tabela
window.FONTE_COMPLEMENTARES = {
  texto: 'Resolução nº 01/2019 do Colegiado do Curso (alterada pela nº 01/2021).',
  link: 'https://sigaa.ufrn.br/sigaa/public/curso/documentos.jsf?lc=pt_BR&id=94598200&idTipo=3',
};

// ---------------------------------------------------------------------
// BTI/UFRN: Resolução nº 01/2019-BTI, de 24/04/2019 (140 h no curso).
// valor = texto da carga de cada atividade, quando não cabe em chi/por;
// tetoTexto = máximo escrito como na resolução (por semestre e no total).
// ---------------------------------------------------------------------
const PRATICA_BTI = (d) => ({ d, chi: 10, por: 'mes', teto: 80, tetoTexto: '40 h por semestre, 80 h no curso' });
const ATIVIDADES_BTI = [
  {
    artigo: 'Art. 6º', titulo: 'Atividades técnicas ou de iniciação à prática profissional', itens: [
      PRATICA_BTI('Iniciação científica, voluntária ou remunerada'),
      PRATICA_BTI('Participação em projeto de extensão, voluntária ou remunerada'),
      PRATICA_BTI('Apoio técnico, voluntário ou remunerado (só com atividades de TI)'),
      PRATICA_BTI('Trabalho (só com atividades de TI)'),
      PRATICA_BTI('Estágio não obrigatório, voluntário ou remunerado (só com atividades de TI)'),
      PRATICA_BTI('Monitoria, tutoria ou PET, voluntária ou remunerada, em cursos de graduação ou técnico, presencial ou a distância'),
      PRATICA_BTI('Participação em empresa júnior'),
      PRATICA_BTI('Proponente ou sócio de empresa'),
    ],
  },
  {
    artigo: 'Art. 7º', titulo: 'Atividades acadêmicas (por evento)', itens: [
      { d: 'Participação em palestra, seminário, minicurso ou evento científico parecido', valor: '2 h ou a do certificado', teto: 30, tetoTexto: '10 h por evento, 30 h no curso' },
      { d: 'Apresentação de palestra, seminário, minicurso ou evento científico parecido', chi: 20, por: 'item', teto: 80, tetoTexto: '40 h por semestre, 80 h no curso' },
      { d: 'Participação em congresso ou evento científico parecido', chi: 20, por: 'item', teto: 80, tetoTexto: '40 h por semestre, 80 h no curso' },
      { d: 'Organização de congresso ou evento científico parecido', chi: 20, por: 'item', teto: 80, tetoTexto: '40 h por semestre, 80 h no curso' },
      { d: 'Apresentação de trabalho em congresso ou evento científico parecido', teto: 20,
        niveis: [['Local', 10], ['Nacional', 15], ['Internacional', 20]] },
      { d: 'Publicação de trabalho em congresso ou evento científico parecido', teto: 80,
        niveis: [['Local', 30], ['Nacional', 50], ['Internacional', 80]] },
      { d: 'Registro de software em órgão competente', chi: 80, por: 'item', teto: 80 },
      { d: 'Representação estudantil (centro, departamento, colegiado ou diretório acadêmico), por reunião', chi: 2, por: 'item', teto: 20 },
      { d: 'Participação em competições', chi: 20, por: 'item', teto: 80 },
      { d: 'Prêmios e títulos', chi: 20, por: 'item', teto: 80 },
    ],
  },
  {
    artigo: 'Art. 9º', titulo: 'Mobilidade nacional e internacional', itens: [
      { d: 'Mobilidade nacional ou internacional (mínimo de 1 semestre letivo)', valor: '40 h por semestre', teto: 80 },
    ],
  },
];

// cada curso usa a tabela da sua resolução
if (window.CURSO && window.CURSO.codigo === 'BTI') {
  window.ATIVIDADES_COMPLEMENTARES = ATIVIDADES_BTI;
  window.FONTE_COMPLEMENTARES = {
    texto: 'Resolução nº 01/2019-BTI, de 24/04/2019. Atividades práticas valem a partir de 1 mês, contam só depois do ingresso no BTI e são homologadas pela coordenação.',
  };
} else if (window.CURSO && window.CURSO.codigo !== 'TADS') {
  window.ATIVIDADES_COMPLEMENTARES = [];
}
