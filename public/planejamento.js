// =====================================================================
// Dados do planejamento de matrícula e do desempenho.
//
// OFERTAS: turmas por semestre, transcritas da "Lista de Solicitações" do
// SIGAA (EAJ). Para um semestre novo, acrescente uma chave ('2027.2', ...).
// Cada turma tem o código de horário do SIGAA e as vagas.
//   Código de horário: dias (2 = seg ... 7 = sáb), turno (M, T ou N) e
//   horários do turno. Ex.: 35M23 = ter e qui, manhã, 2º e 3º horários.
//
// AREAS: área de cada disciplina, usada no gráfico de desempenho.
// Disciplinas que não estão aqui contam como "Formação geral".
// =====================================================================
window.PLANEJAMENTO = {
  OFERTAS: {
    '2027.1': {
      TAD0001: [{ h: '35M23', vagas: 50 }],
      TAD0004: [{ h: '6T345', vagas: 36 }],
      TAD0006: [{ h: '4M45 6M23', vagas: 50 }],
      TAD0015: [{ h: '4M456', vagas: 26 }],
      TAD0019: [{ h: '3T34 5T12', vagas: 36 }],
      TAD0020: [{ h: '3T12 5T34', vagas: 49 }],
      TAD0022: [{ h: '4T123', vagas: 36 }],
      TAD0025: [{ h: '26M23', vagas: 31 }, { h: '26T12', vagas: 31 }],
      TAD0058: [{ h: '5M2345', vagas: 15 }],
      TAD0061: [{ h: '2M2345', vagas: 15 }],
      TAD0065: [{ h: '34T34', vagas: 15 }],
      TAD0102: [{ h: '35M456', vagas: 50 }],
      TAD0105: [{ h: '24M23', vagas: 50 }],
      TAD0108: [{ h: '4M23', vagas: 35 }],
      TAD0123: [{ h: '3M456', vagas: 25 }, { h: '6M456', vagas: 25 }],
      TAD0156: [{ h: '3M23', vagas: 30 }],
      TAD0157: [{ h: '2T12', vagas: 12 }],
      TAD0160: [{ h: '3M45', vagas: 36 }],
      TAD0201: [{ h: '6M456', vagas: 50 }],
      TAD0202: [{ h: '2M45 5T12', vagas: 50 }],
      TAD0203: [{ h: '2T345', vagas: 36 }],
      TAD0473: [{ h: '34T12', vagas: 15 }],
    },
  },

  // CALENDARIO: datas do calendário acadêmico da UFRN (SIGAA > Calendário
  // Acadêmico) de cada semestre, mostradas no topo do mural. Datas em AAAA-MM-DD.
  CALENDARIO: {
    '2027.1': {
      matricula: ['2027-01-11', '2027-01-18'],
      rematricula: ['2027-02-23', '2027-02-24'],
      letivo: ['2027-02-22', '2027-07-10'],
      extraordinaria: ['2027-03-01', '2027-03-19'],
    },
  },

  // cursadas sem horário fixo (orientação): entram no plano, fora da grade do mural
  SEM_HORARIO: ['TAD0205', 'TAD0140', 'TAD0040'],

  // horários padrão da UFRN (início e fim de cada aula de 50 minutos)
  HORARIOS: {
    M: ['07:00', '07:50', '08:55', '09:45', '10:50', '11:40'],
    T: ['13:00', '13:50', '14:55', '15:45', '16:50', '17:40'],
    N: ['18:45', '19:35', '20:35', '21:25'],
  },
  FIM: {
    M: ['07:50', '08:40', '09:45', '10:35', '11:40', '12:30'],
    T: ['13:50', '14:40', '15:45', '16:35', '17:40', '18:30'],
    N: ['19:35', '20:25', '21:25', '22:15'],
  },

  AREAS: {
    'Programação': ['TAD0002', 'TAD0102', 'TAD0009', 'TAD0011', 'TAD0111', 'TAD0019', 'TAD0020', 'TAD0027', 'TAD0058', 'TAD0059'],
    'Engenharia de Software': ['TAD0004', 'TAD0012', 'TAD0021', 'TAD0028', 'TAD0029', 'TAD0203', 'TAD0056', 'TAD0057', 'TAD0156', 'TAD0157', 'TAD0066'],
    'Dados e IA': ['TAD0003', 'TAD0103', 'TAD0010', 'TAD0047', 'TAD0054', 'TAD0018', 'TAD0025', 'TAD0065', 'TAD0473', 'TAD0068', 'TAD0069', 'TAD0204'],
    'Infraestrutura e Sistemas': ['TAD0001', 'TAD0006', 'TAD0007', 'TAD0014', 'TAD0114', 'TAD0023', 'TAD0123', 'TAD0030', 'TAD0034', 'TAD0036', 'TAD0062', 'TAD0064', 'TAD0072', 'TAD0160', 'TAD0061'],
    'Matemática e Estatística': ['TAD0005', 'TAD0105', 'TAD0013', 'TAD0201', 'TAD0022', 'TAD0070'],
    'Formação geral': [],
  },
};
