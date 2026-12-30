// =====================================================================
// Dados do planejamento de matrícula e do desempenho.
//
// POR_CURSO.<curso>.OFERTAS: turmas por semestre, transcritas da "Lista de
// Solicitações" do SIGAA. Para um semestre novo, acrescente uma chave ('2027.2', ...).
// Cada turma tem o código de horário do SIGAA e as vagas.
//   Código de horário: dias (2 = seg ... 7 = sáb), turno (M, T ou N) e
//   horários do turno. Ex.: 35M23 = ter e qui, manhã, 2º e 3º horários.
//
// POR_CURSO.<curso>.AREAS: área de cada disciplina, usada no gráfico de desempenho
// (as seis áreas e a ordem delas são as mesmas em todos os cursos, por causa do
// banner do LinkedIn em banner.js).
// Disciplinas que não estão aqui contam como "Formação geral".
// =====================================================================
window.PLANEJAMENTO = {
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

  // turmas, disciplinas sem horário e áreas do desempenho de cada curso
  // (a chave é o código do curso; veja public/curso.js)
  POR_CURSO: {
    TADS: {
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

      // cursadas sem horário fixo (orientação): entram no plano, fora da grade do mural
      SEM_HORARIO: ['TAD0205', 'TAD0140', 'TAD0040'],

      AREAS: {
        'Programação': ['TAD0002', 'TAD0102', 'TAD0009', 'TAD0011', 'TAD0111', 'TAD0019', 'TAD0020', 'TAD0027', 'TAD0058', 'TAD0059'],
        'Engenharia de Software': ['TAD0004', 'TAD0012', 'TAD0021', 'TAD0028', 'TAD0029', 'TAD0203', 'TAD0056', 'TAD0057', 'TAD0156', 'TAD0157', 'TAD0066'],
        'Dados e IA': ['TAD0003', 'TAD0103', 'TAD0010', 'TAD0047', 'TAD0054', 'TAD0018', 'TAD0025', 'TAD0065', 'TAD0473', 'TAD0068', 'TAD0069', 'TAD0204'],
        'Infraestrutura e Sistemas': ['TAD0001', 'TAD0006', 'TAD0007', 'TAD0014', 'TAD0114', 'TAD0023', 'TAD0123', 'TAD0030', 'TAD0034', 'TAD0036', 'TAD0062', 'TAD0064', 'TAD0072', 'TAD0160', 'TAD0061'],
        'Matemática e Estatística': ['TAD0005', 'TAD0105', 'TAD0013', 'TAD0201', 'TAD0022', 'TAD0070'],
        'Formação geral': [],
      },
    },
    BTI: {
      // "Lista de Solicitações" do SIGAA de um aluno do BTI (IMD), 2027.1: turmas
      // com reserva de vagas para o curso, de todos os turnos (as de 4 vagas são
      // reservas pequenas em turmas de outros cursos). Fora as removidas.
      // As turmas da noite vêm primeiro em cada disciplina.
      OFERTAS: {
        '2027.1': {
          DBF0043: [{ h: '35M34', vagas: 40 }],
          DBQ0044: [{ h: '5T1234', vagas: 30 }],
          DBQ0050: [{ h: '3T1234', vagas: 30 }],
          DIM0510: [{ h: '35N34', vagas: 40 }],
          ICE1047: [{ h: '2T1234', vagas: 30 }],
          IMD0017: [{ h: '4N34', vagas: 67 }, { h: '4N12', vagas: 67 }, { h: '5T34', vagas: 64 }, { h: '5T12', vagas: 64 }, { h: '3M56', vagas: 64 }, { h: '3M34', vagas: 64 }],
          IMD0018: [{ h: '6T34', vagas: 67 }, { h: '6M34', vagas: 67 }, { h: '6M56', vagas: 67 }, { h: '6T56', vagas: 67 }],
          IMD0020: [{ h: '2N12', vagas: 67 }, { h: '6N12', vagas: 67 }, { h: '6M34', vagas: 67 }, { h: '6T56', vagas: 67 }, { h: '6T34', vagas: 67 }, { h: '6M56', vagas: 67 }],
          IMD0024: [{ h: '246N34', vagas: 60 }, { h: '246N12', vagas: 60 }, { h: '246T34', vagas: 4 }],
          IMD0028: [{ h: '246N34', vagas: 60 }, { h: '246M34', vagas: 4 }, { h: '246T56', vagas: 4 }],
          IMD0029: [{ h: '35N34', vagas: 40 }, { h: '35N12', vagas: 40 }, { h: '35M34', vagas: 4 }, { h: '35T12', vagas: 4 }, { h: '35M12', vagas: 4 }, { h: '35T34', vagas: 4 }],
          IMD0030: [{ h: '35N12', vagas: 40 }, { h: '35N34', vagas: 40 }, { h: '35M34', vagas: 4 }, { h: '35T56', vagas: 4 }, { h: '35M56', vagas: 4 }, { h: '35T34', vagas: 4 }],
          IMD0033: [{ h: '24T56', vagas: 4 }, { h: '24M34', vagas: 4 }],
          IMD0034: [{ h: '35N34', vagas: 60 }, { h: '35M56', vagas: 4 }],
          IMD0036: [{ h: '24N12', vagas: 40 }, { h: '24N34', vagas: 40 }, { h: '24M34', vagas: 4 }],
          IMD0038: [{ h: '246N12', vagas: 60 }, { h: '246T12', vagas: 4 }, { h: '246M56', vagas: 4 }],
          IMD0039: [{ h: '35N12', vagas: 40 }, { h: '35N34', vagas: 40 }, { h: '35T34', vagas: 4 }, { h: '35T56', vagas: 4 }, { h: '35M34', vagas: 4 }],
          IMD0040: [{ h: '35N34', vagas: 40 }, { h: '35N12', vagas: 40 }, { h: '24T56', vagas: 4 }, { h: '24T34', vagas: 4 }, { h: '35M12', vagas: 4 }],
          IMD0043: [{ h: '24N12', vagas: 40 }, { h: '35N34', vagas: 40 }, { h: '24N34', vagas: 30 }, { h: '35M34', vagas: 4 }, { h: '35T12', vagas: 4 }],
          IMD0121: [{ h: '24N12', vagas: 40 }, { h: '24N34', vagas: 40 }, { h: '35N34', vagas: 40 }, { h: '35M56', vagas: 4 }, { h: '24T56', vagas: 4 }, { h: '24T34', vagas: 4 }],
          IMD0250: [{ h: '24T56', vagas: 4 }],
          IMD0280: [{ h: '35T56', vagas: 4 }],
          IMD0282: [{ h: '24N12', vagas: 40 }],
          IMD0283: [{ h: '35N12', vagas: 40 }],
          IMD0284: [{ h: '3M56', vagas: 4 }],
          IMD0287: [{ h: '24T56', vagas: 4 }],
          IMD0299: [{ h: '35N12', vagas: 30 }],
          IMD0401: [{ h: '24N12', vagas: 40 }, { h: '24N34', vagas: 40 }, { h: '24T56', vagas: 4 }, { h: '35M34', vagas: 4 }],
          IMD0405: [{ h: '24M56', vagas: 4 }],
          IMD0415: [{ h: '35T56', vagas: 4 }],
          IMD0501: [{ h: '35N12', vagas: 40 }],
          IMD0503: [{ h: '35N12', vagas: 40 }],
          IMD0504: [{ h: '6T3456', vagas: 4 }],
          IMD0510: [{ h: '24M34', vagas: 4 }],
          IMD0512: [{ h: '35N34', vagas: 30 }],
          IMD0524: [{ h: '6M1234', vagas: 4 }],
          IMD0605: [{ h: '4M56', vagas: 4 }],
          IMD0718: [{ h: '24N12', vagas: 40 }],
          IMD0802: [{ h: '4T1234', vagas: 4 }],
          IMD0811: [{ h: '35T34', vagas: 4 }],
          IMD0812: [{ h: '35T12', vagas: 4 }],
          IMD0813: [{ h: '3M34', vagas: 4 }],
          IMD0814: [{ h: '24T56', vagas: 4 }],
          IMD0902: [{ h: '35T12', vagas: 4 }],
          IMD0904: [{ h: '24N12', vagas: 25 }, { h: '24M56', vagas: 4 }],
          IMD0911: [{ h: '24T34', vagas: 4 }],
          IMD1001: [{ h: '35N12', vagas: 61 }, { h: '35N34', vagas: 61 }, { h: '24M34', vagas: 63 }, { h: '24M56', vagas: 63 }, { h: '24T56', vagas: 61 }, { h: '24T34', vagas: 61 }],
          IMD1002: [{ h: '5N34', vagas: 61 }, { h: '5N12', vagas: 61 }, { h: '2T34', vagas: 61 }, { h: '5M34', vagas: 61 }, { h: '5M56', vagas: 61 }, { h: '3T12', vagas: 61 }],
          IMD1003: [{ h: '3N34', vagas: 61 }, { h: '3N12', vagas: 61 }, { h: '3T34', vagas: 61 }, { h: '5M56', vagas: 61 }, { h: '3M34', vagas: 61 }, { h: '4T34', vagas: 61 }],
          IMD1004: [{ h: '26N34', vagas: 41 }, { h: '26N34', vagas: 41 }, { h: '24N34', vagas: 41 }, { h: '24N12', vagas: 41 }, { h: '24T34', vagas: 41 }, { h: '24M34', vagas: 41 }, { h: '24M56', vagas: 41 }, { h: '35T56', vagas: 41 }, { h: '35T56', vagas: 41 }, { h: '24T12', vagas: 41 }, { h: '24M12', vagas: 41 }],
          IMD1012: [{ h: '246N12', vagas: 40 }, { h: '246M56', vagas: 4 }],
          IMD1112: [{ h: '24T56', vagas: 4 }],
          IMD1113: [{ h: '24N12', vagas: 60 }],
          IMD1130: [{ h: '35N12', vagas: 40 }],
          IMD1151: [{ h: '24T56', vagas: 4 }, { h: '24T34', vagas: 4 }, { h: '35M34', vagas: 4 }],
          IMD1219: [{ h: '6N34', vagas: 67 }, { h: '6N12', vagas: 66 }, { h: '6T56', vagas: 67 }, { h: '6T34', vagas: 67 }],
          IMD1301: [{ h: '24M34', vagas: 4 }],
          IMD1307: [{ h: '35M56', vagas: 4 }],
          IMD1309: [{ h: '24T56', vagas: 4 }],
          IMD1316: [{ h: '6M3456', vagas: 4 }],
          IMD1321: [{ h: '3N12', vagas: 40 }],
          MUS5000: [{ h: '2T1234', vagas: 40 }],
        },
      },
      SEM_HORARIO: [],
      AREAS: {
        'Programação': ['DIM0410', 'DIM0437', 'DIM0451', 'DIM0501', 'DIM0524', 'DIM0530', 'DIM0548', 'DIM0611', 'IMD0029', 'IMD0030',
          'IMD0039', 'IMD0040', 'IMD0211', 'IMD0404', 'IMD0409', 'IMD0413', 'IMD0509', 'IMD0521', 'IMD0801', 'IMD0802',
          'IMD0803', 'IMD0811', 'IMD0813', 'IMD0821', 'IMD1004', 'IMD1012', 'MUS5000'],
        'Engenharia de Software': ['DIM0138', 'DIM0436', 'DIM0443', 'DIM0506', 'DIM0510', 'DIM0514', 'DIM0515', 'DIM0516', 'DIM0517', 'DIM0518',
          'DIM0522', 'DIM0529', 'DIM0531', 'DIM0532', 'DIM0533', 'DIM0534', 'DIM0535', 'DIM0536', 'DIM0537', 'DIM0538',
          'DIM0539', 'DIM0540', 'DIM0550', 'DIM0600', 'IMD0405', 'IMD0407', 'IMD0408', 'IMD0411', 'IMD0412', 'IMD0417',
          'IMD0420', 'IMD0423', 'IMD0424', 'IMD0503', 'IMD0505', 'IMD0510', 'IMD0512', 'IMD0526', 'IMD0527', 'IMD1306'],
        'Dados e IA': ['DBQ0050', 'DBQ0052', 'DIM0126', 'DIM0613', 'ICE1024', 'IMD0260', 'IMD0261', 'IMD0262', 'IMD0263', 'IMD0264',
          'IMD0265', 'IMD0266', 'IMD0288', 'IMD0401', 'IMD0403', 'IMD0422', 'IMD0525', 'IMD0602', 'IMD0603', 'IMD0605',
          'IMD0606', 'IMD0814', 'IMD0905', 'IMD1101', 'IMD1102', 'IMD1103', 'IMD1104', 'IMD1105', 'IMD1106', 'IMD1107',
          'IMD1108', 'IMD1110', 'IMD1112', 'IMD1114', 'IMD1115', 'IMD1120', 'IMD1121', 'IMD1122', 'IMD1123', 'IMD1124',
          'IMD1125', 'IMD1130', 'IMD1131', 'IMD1132', 'IMD1133', 'IMD1151', 'IMD1152', 'IMD1153', 'IMD1155', 'IMD3001',
          'IMD3002', 'IMD3003', 'IMD3004', 'IMD3005', 'IMD3011'],
        'Infraestrutura e Sistemas': ['DIM0124', 'DIM0502', 'DIM0612', 'IMD0011', 'IMD0036', 'IMD0043', 'IMD0121', 'IMD0122', 'IMD0230', 'IMD0231',
          'IMD0232', 'IMD0233', 'IMD0234', 'IMD0235', 'IMD0236', 'IMD0270', 'IMD0271', 'IMD0272', 'IMD0273', 'IMD0274',
          'IMD0275', 'IMD0276', 'IMD0287', 'IMD0289', 'IMD0290', 'IMD0291', 'IMD0292', 'IMD0293', 'IMD0294', 'IMD0295',
          'IMD0296', 'IMD0297', 'IMD0298', 'IMD0299', 'IMD0308', 'IMD0309', 'IMD0319', 'IMD0320', 'IMD0321', 'IMD0322',
          'IMD0323', 'IMD0324', 'IMD0325', 'IMD0326', 'IMD0327', 'IMD0328', 'IMD0329', 'IMD0330', 'IMD0331', 'IMD0332',
          'IMD0333', 'IMD0334', 'IMD0406', 'IMD0410', 'IMD0414', 'IMD0415', 'IMD0416', 'IMD0419', 'IMD0425', 'IMD0701',
          'IMD0702', 'IMD0703', 'IMD0704', 'IMD0707', 'IMD0708', 'IMD0709', 'IMD0710', 'IMD0711', 'IMD0712', 'IMD0713',
          'IMD0718', 'IMD0725', 'IMD0812', 'IMD0902', 'IMD0903', 'IMD0904', 'IMD0907', 'IMD0908', 'IMD0910', 'IMD0911',
          'IMD0912', 'IMD1116'],
        'Matemática e Estatística': ['DBF0043', 'DIM0404', 'DIM0415', 'DIM0505', 'DIM0549', 'DIM0601', 'DIM0605', 'DIM0606', 'DIM0610', 'EST0323',
          'FIS0311', 'FIS0313', 'IMD0024', 'IMD0028', 'IMD0033', 'IMD0034', 'IMD0038', 'IMD0601', 'IMD0607', 'IMD0608',
          'IMD1001', 'IMD1002', 'IMD1003', 'IMD1113', 'IMD1154', 'MAT0309', 'MAT0312', 'MAT0314'],
        'Formação geral': ['ADM0065', 'DAN0007', 'DAN0012', 'DAN0024', 'DAT0261', 'DBG0047', 'DBG0048', 'DBQ0044', 'DBQ0047', 'DBQ0048',
          'DIM0036', 'DIM0090', 'DIM0091', 'DIM0092', 'DIM0093', 'DIM0094', 'DIM0095', 'DIM0096', 'DIM0097', 'DIM0098',
          'DIM0099', 'DIM0340', 'FPE0087', 'HIS0037', 'ICE1047', 'IMD0017', 'IMD0018', 'IMD0020', 'IMD0027', 'IMD0044',
          'IMD0100', 'IMD0101', 'IMD0102', 'IMD0103', 'IMD0104', 'IMD0105', 'IMD0106', 'IMD0107', 'IMD0108', 'IMD0109',
          'IMD0110', 'IMD0212', 'IMD0240', 'IMD0241', 'IMD0242', 'IMD0243', 'IMD0244', 'IMD0245', 'IMD0246', 'IMD0250',
          'IMD0251', 'IMD0252', 'IMD0253', 'IMD0254', 'IMD0255', 'IMD0256', 'IMD0280', 'IMD0282', 'IMD0283', 'IMD0284',
          'IMD0335', 'IMD0336', 'IMD0337', 'IMD0421', 'IMD0501', 'IMD0502', 'IMD0504', 'IMD0506', 'IMD0511', 'IMD0513',
          'IMD0515', 'IMD0516', 'IMD0517', 'IMD0518', 'IMD0519', 'IMD0520', 'IMD0522', 'IMD0523', 'IMD0524', 'IMD0530',
          'IMD0531', 'IMD0705', 'IMD0822', 'IMD0920', 'IMD1219', 'IMD1301', 'IMD1307', 'IMD1309', 'IMD1316', 'IMD1321',
          'LET0508'],
      },
    },
  },
};

// usa os dados do curso escolhido
(() => {
  const P = window.PLANEJAMENTO;
  const doCurso = P.POR_CURSO[window.CURSO?.codigo] || P.POR_CURSO.TADS;
  Object.assign(P, { OFERTAS: {}, SEM_HORARIO: [], AREAS: {} }, doCurso);
})();
