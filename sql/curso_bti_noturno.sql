-- =====================================================================
-- Bacharelado em Tecnologia da Informação (IMD/UFRN), formação generalista,
-- turno noturno: estrutura curricular 03 (2019.1).
--   Obrigatórias e pré-requisitos: SIGAA (páginas públicas dos componentes,
--   dez/2026). Optativas: Quadro 09 do PPC do BTI, mais as que aparecem na
--   Lista de Solicitações 2027.1 do curso. Pré-requisitos das optativas do
--   IMD: SIGAA; das outras unidades: PPC.
--   Nos pré-requisitos ficam só as disciplinas desta grade (códigos antigos
--   equivalentes viram o código atual; alternativas de outros cursos saem).
--
-- O servidor roda este script sozinho quando a grade ainda não está no
-- banco (cursos.js). Também pode rodar no SQL Editor do Supabase: não faz
-- nada se a estrutura BTI-N-2019 já existir.
-- =====================================================================
DO $carga$
BEGIN
  PERFORM pg_advisory_xact_lock(727001);
  IF EXISTS (SELECT 1 FROM estrutura_curricular WHERE codigo = 'BTI-N-2019') THEN RETURN; END IF;

  INSERT INTO curso (codigo, nome, sigla, instituicao)
  VALUES ('BTI', 'Tecnologia da Informação', 'BTI', 'UFRN') ON CONFLICT (codigo) DO NOTHING;

  INSERT INTO estrutura_curricular (codigo, ano, credito_optativas, horas_complementares, curso_codigo)
  VALUES ('BTI-N-2019', 2019, 80, 140, 'BTI');

  INSERT INTO componente (codigo, nome, creditos, ementa) VALUES
    ('IMD0017', 'Práticas de Leitura e Escrita em Português I', 2, 'Práticas de leitura e escrita para a área de Tecnologia da Informação, concentrando-se nos seguintes aspectos: escrita como tecnologia; leitura como processo de semiotização; discurso, texto e linguagem como dimensões inter-relacionadas.'),
    ('IMD1004', 'Pensamento Computacional', 4, 'Introdução ao pensamento computacional: decomposição, reconhecimento de padrões, abstração, algoritmo (sequência de passos e formas de representação). Raciocínio lógico (dedutivo, indutivo e abdutivo) e lógico-matemático (problemas e jogos). Programação visual: princípios de programação, programas simples, programas intermediários, reutilização de código, compilação dos conceitos anteriores. Programação textual com linguagem procedural de alto nível: princípios de programação, programas simples, reutilização de código.'),
    ('IMD1001', 'Matemática Elementar', 4, '1. Álgebra elementar: Relações de conjuntos; O conjunto R; Potenciação; Polinômios; Fatoração; Equações lineares e quadráticas; Inequações e valores absolutos. 2. Funções e gráficos: Conceitos sobre funções; Coordenadas em um plano cartesiano; Função afim; Função exponencial e logarítmica; Funções trigonométricas; Propriedades de funções e seus gráficos; Funções compostas e inversas. 3. Tópicos especiais: Números complexos; Progressão aritmética e geométrica; Indução matemática.'),
    ('IMD1003', 'Geometria Euclidiana', 2, '1. Axiomas de incidência e ordem; 2. Axiomas sobre medição de segmentos; 3. Axiomas sobre medição de ângulos; 4. Congruência; 5. O Teorema do ângulo externo; 6. O Axioma das paralelas; 7. Semelhança de triângulos; 8. Construção de demonstração com régua e compasso.'),
    ('IMD1002', 'Análise Combinatória', 2, '1. Conjuntos 1.1 Representação; 1.2 Operações de união, interseção, complemento e suas propriedades. 2. Princípios de Contagem 2.1 Princípio aditivo e princípio multiplicativo; 2.2 Fatoriais, permutações, arranjos e combinações; 2.3 Princípio da inclusão e exclusão; 2.4 Princípio da casa dos pombos. 3. Coeficientes Binomiais 3.1. Triângulo e fórmula de Pascal; 3.2. Binômio de Newton. 4. Contando recursivamente.'),
    ('IMD0020', 'Tecnologia da Informação e Sociedade', 2, 'Sociedade da Informação. Impactos da Tecnologia de Informação. Aspectos sociais, culturais, ambientais, e de respeito às pessoas e às suas diferenças relacionados com uso e desenvolvimento de Tecnologia da Informação. Ética em Computação. Áreas da Computação. Mercado de Trabalho em TI.'),
    ('IMD0027', 'Práticas de Leitura e Escrita em Português II', 2, 'Práticas de leitura e escrita para a área de Tecnologia da Informação, concentrando-se nos aspectos enunciativo-pragmáticos (subjetividade, viés temático, gerenciamento de vozes) e nos processos de argumentação.'),
    ('IMD1012', 'Introdução às Técnicas de Programação', 6, '1. Introdução ao computador. 2. Ferramentas de programação. 3. Variáveis e operadores. 4. Estruturas de controle. 5. Funções. 6. Ponteiros. 7. Arranjos, matrizes e strings. 8. Registros, enumerações e uniões.'),
    ('IMD0034', 'Vetores e Geometria Analítica', 4, 'Vetores no plano e no espaço. Matrizes e sistemas lineares. Inversão de matrizes e determinantes. Reta e planos. Cônicas e superfícies quádricas.'),
    ('IMD0028', 'Fundamentos Matemáticos da Computação I', 6, 'Conteúdo transversal: a linguagem da matemática; estratégias básicas de argumentação e demonstração; Indução e recursão sobre os naturais. Sistemas de Numeração. Representação computacional de números. Divisibilidade. Números primos, Aritmética modular. Contagem. Relações de recorrência.'),
    ('IMD0018', 'Práticas de Leitura em Inglês', 2, 'Introdução ao uso de estratégias de leitura em gêneros discursivos variados e práticas de leitura em língua inglesa na área de Tecnologia da Informação (TI).'),
    ('IMD0121', 'Arquitetura de Computadores', 4, '1. Sistemas de numeração 1.1 Aritmética binária 2. Álgebra Booleana 2.1 expressões booleanas 2.2 forma soma de produtos 2.3 simplificação 2.4 mapa de karnaugh 3. Conceitos sobre circuitos 3.1 combinacionais e sequenciais 4. Modelos didáticos de processadores 4.1 organização e arquitetura 4.2 conjunto de instruções 4.3 modos de end. de operandos 4.4 modos de execução de instruções 5. Hierarquia de Memória 5.1 principal 5.2 cache 5.3 virtual 6. Barramento 7. Sistemas de Entrada/Saída 8. Estrutura de Software 8.1 Linguagem de programação, compilador, interpretador, assembler, linker, loader, controle de fluxo 8.2 Linguagem Assembly'),
    ('IMD0029', 'Estrutura de Dados Básicas I', 4, '1. Algoritmos de busca. 2. Algoritmos de ordenação. 3. Complexidade de algoritmos (abordagem experimental). 4. Verificação de corretude e término. 5. Listas sequenciais e encadeadas, casos especiais: filas, pilhas e deque 6. Tabelas de dispersão.'),
    ('IMD0030', 'Linguagem de Programação I', 4, '• Operadores de alocação dinâmica • Formas de implementação de TADs (Tipos Abstratos de Dados). • Funções e Recursividade. Tipos de recursão. Recursão x Interação. • Performance, Expressividade. • Introdução a Classes. • Construtores e Destrutores. Tipos compostos. Tipos recursivos. • Gerenciamento de memória. • Modularização de Programas • Depuração e Profiling • Aplicações em estruturas e algoritmos presentes em EDB1'),
    ('IMD0038', 'Fundamentos Matemáticos da Computação II', 6, 'T0. Conteúdo transversal: (i) linguagem da matemática ; (ii) notação conjuntista ; (iii) raciocínio hipotético, demonstrações diretas e indiretas, refutações ; (v) recursão & indução T1. Teoria ingênua dos conjuntos. T2. Relações. T3. Funções. T4. Ordens. T5. Elementos de Álgebra.'),
    ('IMD0036', 'Sistemas Operacionais', 4, '1. Histórico e conceitos básicos. 2. Gerência de processos e programação concorrente. 3. Gerência de memória principal e auxiliar. 4. Gerência de dispositivos de entrada e saída. 5. Estudo de sistemas operacionais existentes. 6. Virtualização de Sistemas Operacionais.'),
    ('IMD0039', 'Estruturas de Dados Básicas II', 4, '1. Complexidade assintótica 2. Análise de algoritmos 3. Recorrências e soluções de recorrências. 4. Árvores. 5. Listas de Prioridade. Heap. 6. Árvores de busca. Árvores binárias de busca. 7. Árvore balanceadas 8. Árvores digitais 9. Conjuntos disjuntos'),
    ('IMD0040', 'Linguagem de Programação II', 4, '• Introdução a Programação Orientada a Objetos • Classes e Objetos. Atributos e Métodos. • Alocação dinâmica e coletor de lixo. • Composição. Encapsulamento. Herança. • Classes abstratas e interfaces. • Modularização. • Tratamento de Exceções. • Classes Genéricas. • Anotações. • Depuração e Profiling • Aplicações em estruturas e algoritmos presentes em EDB2'),
    ('IMD0024', 'Cálculo Diferencial e Integral I', 6, 'Limite e Continuidade. Derivada. Aplicações da Derivada. Integral. Aplicações da Integral.'),
    ('IMD0043', 'Redes de Computadores', 4, '1. Histórico e cenário atual. 2. Topologia de redes. 3. Arquiteturas e padrões: órgãos de padronização, arquitetura em camadas, modelos de referência, modelo TCP/IP 4. Protocolos das camadas: de aplicação, de transporte, de rede 5. Conceitos de redes locais: ethernet e wi-fi 6. Conceitos de redes de acesso 7. Perspectivas sobre o futuro das redes de computadores, tais como: “Internet das coisas”, Internet do futuro'),
    ('IMD0033', 'Probabilidade', 4, 'Introdução à Probabilidade. Variáveis aleatórias discretas. Medidas resumo. Variáveis bidimensionais. Variáveis aleatórias contínuas.'),
    ('IMD0401', 'Banco de Dados', 4, 'Modelo de dados: rede, hierárquico e relacional; Álgebra relacional; Linguagem de consulta SQL; Projeto de banco de dados; Prática com um Sistema Gerenciador de Banco de Dados; Otimização de Consultas SQL; Índices; Transações; Backup e Recuperação de banco de dados;'),
    ('ADM0065', 'Responsabilidade Socioambiental', 2, NULL),
    ('DAN0007', 'Antropologia Afro-Brasileira', 4, NULL),
    ('DAN0012', 'Cultura E Meio Ambiente', 4, NULL),
    ('DAN0024', 'Direitos Humanos, Diversidade Cultural E Relações Étnico-Raciais', 4, NULL),
    ('DAT0261', 'Técnicas de Ilustração e Storyboard', 4, NULL),
    ('DBF0043', 'Bioestatística para Biomedicina', 4, NULL),
    ('DBG0047', 'Genética', 4, NULL),
    ('DBG0048', 'Evolução', 4, NULL),
    ('DBQ0044', 'Introdução à Biologia de Sistemas', 4, NULL),
    ('DBQ0047', 'Química Geral e Orgânica', 4, NULL),
    ('DBQ0048', 'Fundamentos de Bioquímica e Biologia Molecular', 6, NULL),
    ('DBQ0050', 'Bioinformática Estrutural', 4, NULL),
    ('DIM0036', 'Tópicos Especiais em Computação', 4, NULL),
    ('DIM0090', 'Tópicos Especiais em Computação I', 2, NULL),
    ('DIM0091', 'Tópicos Especiais em Computação II', 2, NULL),
    ('DIM0092', 'Tópicos Especiais em Computação III', 2, NULL),
    ('DIM0093', 'Tópicos Especiais em Computação IV', 2, NULL),
    ('DIM0094', 'Tópicos Especiais em Computação V', 2, NULL),
    ('DIM0095', 'Tópicos Especiais em Computação VI', 4, NULL),
    ('DIM0096', 'Tópicos Especiais em Computação VII', 4, NULL),
    ('DIM0097', 'Tópicos Especiais em Computação VIII', 4, NULL),
    ('DIM0098', 'Tópicos Especiais em Computação IX', 4, NULL),
    ('DIM0099', 'Tópicos Especiais em Computação X', 4, NULL),
    ('DIM0124', 'Programação Concorrente', 4, NULL),
    ('DIM0126', 'Inteligência Artificial para Jogos I', 4, NULL),
    ('DIM0340', 'Formação Humanística em Computação', 2, NULL),
    ('DIM0404', 'Cálculo Numérico para Ciência da Computação', 4, NULL),
    ('DIM0410', 'Treinamento para Competições de Programação', 4, NULL),
    ('DIM0415', 'Lógicas Não-Clássicas', 4, NULL),
    ('DIM0436', 'Especificação e Verificação de Programas', 4, NULL),
    ('DIM0437', 'Linguagens de Programação: Conceitos e Paradigmas', 4, NULL),
    ('DIM0443', 'Interação Humano-Computador', 4, NULL),
    ('DIM0451', 'Computação Gráfica I', 4, NULL),
    ('DIM0501', 'Boas Práticas de Programação', 2, NULL),
    ('DIM0502', 'Programação Distribuída', 4, NULL),
    ('DIM0505', 'Lógica Aplicada à Engenharia de Software', 4, NULL),
    ('DIM0506', 'Projeto Detalhado de Software', 4, NULL),
    ('DIM0510', 'Processos de Software', 4, NULL),
    ('DIM0514', 'Arquitetura de Software', 4, NULL),
    ('DIM0515', 'Manutenção de Software', 4, NULL),
    ('DIM0516', 'Métodos Formais de Engenharia de Software', 4, NULL),
    ('DIM0517', 'Gerência de Configuração e Mudanças', 4, NULL),
    ('DIM0518', 'Planejamento e Gerenciamento de Projetos', 4, NULL),
    ('DIM0522', 'Linhas de Produtos de Software', 4, NULL),
    ('DIM0524', 'Desenvolvimento de Sistemas para Dispositivos Móveis', 4, NULL),
    ('DIM0529', 'Desenvolvimento em Times', 4, NULL),
    ('DIM0530', 'Desenvolvimento de Jogos', 4, NULL),
    ('DIM0531', 'Tópicos Especiais em Engenharia de Software I', 4, NULL),
    ('DIM0532', 'Tópicos Especiais em Engenharia de Software II', 4, NULL),
    ('DIM0533', 'Tópicos Especiais em Engenharia de Software III', 4, NULL),
    ('DIM0534', 'Tópicos Especiais em Engenharia de Software IV', 4, NULL),
    ('DIM0535', 'Tópicos Especiais em Engenharia de Software V', 4, NULL),
    ('DIM0536', 'Tópicos Especiais em Engenharia de Software VI', 4, NULL),
    ('DIM0537', 'Tópicos Especiais em Engenharia de Software VII', 4, NULL),
    ('DIM0538', 'Tópicos Especiais em Engenharia de Software VIII', 4, NULL),
    ('DIM0539', 'Tópicos Especiais em Engenharia de Software IX', 2, NULL),
    ('DIM0540', 'Tópicos Especiais em Engenharia de Software X', 2, NULL),
    ('DIM0548', 'Engenharia de Linguagens', 4, NULL),
    ('DIM0549', 'Grafos', 4, NULL),
    ('DIM0550', 'Métodos Experimentais em Engenharia de Software', 4, NULL),
    ('DIM0600', 'Projeto de Software', 4, NULL),
    ('DIM0601', 'Fundamentos Matemáticos da Computação III', 6, NULL),
    ('DIM0605', 'Projeto e Análise de Algoritmos', 4, NULL),
    ('DIM0606', 'Linguagens Formais e Autômatos', 4, NULL),
    ('DIM0610', 'Lógica Computacional', 4, NULL),
    ('DIM0611', 'Compiladores', 6, NULL),
    ('DIM0612', 'Programação Concorrente', 4, NULL),
    ('DIM0613', 'Inteligência Artificial', 4, NULL),
    ('EST0323', 'Estatística Aplicada à Engenharia I', 4, NULL),
    ('FIS0311', 'Mecânica Clássica', 6, NULL),
    ('FIS0313', 'Ondas e Físicas Modernas', 4, NULL),
    ('FPE0087', 'Língua Brasileira de Sinais - Libras', 4, NULL),
    ('HIS0037', 'História Indigena no Brasil', 4, NULL),
    ('ICE1024', 'Fundamentos de Bioinformática', 4, NULL),
    ('ICE1047', 'Fundamentos de Genética e Evolução', 4, NULL),
    ('IMD0011', 'Circuitos Lógicos', 6, NULL),
    ('IMD0044', 'Práticas de Leitura e Escrita em Inglês', 4, NULL),
    ('IMD0100', 'Tópicos Especiais em Tecnologia da Informação I', 6, NULL),
    ('IMD0101', 'Tópicos Especiais em Tecnologia da Informação II', 4, NULL),
    ('IMD0102', 'Tópicos Especiais em Tecnologia da Informação III', 4, NULL),
    ('IMD0103', 'Tópicos Especiais em Tecnologia da Informação IV', 4, NULL),
    ('IMD0104', 'Tópicos Especiais em Tecnologia da Informação V', 4, NULL),
    ('IMD0105', 'Tópicos Especiais em Tecnologia da Informação VI', 4, NULL),
    ('IMD0106', 'Tópicos Especiais em Tecnologia da Informação VII', 4, NULL),
    ('IMD0107', 'Tópicos Especiais em Tecnologia da Informação VIII', 4, NULL),
    ('IMD0108', 'Tópicos Especiais em Tecnologia da Informação IX', 2, NULL),
    ('IMD0109', 'Tópicos Especiais em Tecnologia da Informação X', 2, NULL),
    ('IMD0110', 'Tópicos Especiais em Tecnologia da Informação XI', 4, NULL),
    ('IMD0211', 'Programação Funcional', 4, NULL),
    ('IMD0212', 'Inglês Nível Básico', 4, NULL),
    ('IMD0230', 'Tópicos Especiais em Sistemas Embarcados A', 4, NULL),
    ('IMD0231', 'Tópicos Especiais em Sistemas Embarcados B', 4, NULL),
    ('IMD0232', 'Tópicos Especiais em Sistemas Embarcados C', 4, NULL),
    ('IMD0233', 'Tópicos Especiais em Sistemas Embarcados D', 4, NULL),
    ('IMD0234', 'Tópicos Especiais em Sistemas Embarcados E', 4, NULL),
    ('IMD0235', 'Tópicos Especiais em Sistemas Embarcados F', 4, NULL),
    ('IMD0236', 'Tópicos Especiais em Sistemas Embarcados G', 4, NULL),
    ('IMD0240', 'Tópicos Especiais em Sistemas de Informação de Gestão A', 4, NULL),
    ('IMD0241', 'Tópicos Especiais em Sistemas de Informação de Gestão B', 4, NULL),
    ('IMD0242', 'Tópicos Especiais em Sistemas de Informação de Gestão C', 4, NULL),
    ('IMD0243', 'Tópicos Especiais em Sistemas de Informação de Gestão D', 4, NULL),
    ('IMD0244', 'Tópicos Especiais em Sistemas de Informação de Gestão E', 4, NULL),
    ('IMD0245', 'Tópicos Especiais em Sistemas de Informação de Gestão F', 4, NULL),
    ('IMD0246', 'Tópicos Especiais em Sistemas de Informação de Gestão G', 4, NULL),
    ('IMD0250', 'Tópicos Especiais em Informática Educacional A', 4, NULL),
    ('IMD0251', 'Tópicos Especiais em Informática Educacional B', 4, NULL),
    ('IMD0252', 'Tópicos Especiais em Informática Educacional C', 4, NULL),
    ('IMD0253', 'Tópicos Especiais em Informática Educacional D', 4, NULL),
    ('IMD0254', 'Tópicos Especiais em Informática Educacional E', 4, NULL),
    ('IMD0255', 'Tópicos Especiais em Informática Educacional F', 4, NULL),
    ('IMD0256', 'Tópicos Especiais em Informática Educacional G', 4, NULL),
    ('IMD0260', 'Tópicos Especiais em Bioinformática A', 4, NULL),
    ('IMD0261', 'Tópicos Especiais em Bioinformática B', 4, NULL),
    ('IMD0262', 'Tópicos Especiais em Bioinformática C', 4, NULL),
    ('IMD0263', 'Tópicos Especiais em Bioinformática D', 4, NULL),
    ('IMD0264', 'Tópicos Especiais em Bioinformática E', 4, NULL),
    ('IMD0265', 'Tópicos Especiais em Bioinformática F', 4, NULL),
    ('IMD0266', 'Tópicos Especiais em Bioinformática G', 4, NULL),
    ('IMD0270', 'Tópicos Especiais em Redes de Computadores A', 4, NULL),
    ('IMD0271', 'Tópicos Especiais em Redes de Computadores B', 4, NULL),
    ('IMD0272', 'Tópicos Especiais em Redes de Computadores C', 4, NULL),
    ('IMD0273', 'Tópicos Especiais em Redes de Computadores D', 4, NULL),
    ('IMD0274', 'Tópicos Especiais em Redes de Computadores E', 4, NULL),
    ('IMD0275', 'Tópicos Especiais em Redes de Computadores F', 4, NULL),
    ('IMD0276', 'Tópicos Especiais em Redes de Computadores G', 4, NULL),
    ('IMD0280', 'Tópicos Especiais em Produção de Jogos Digitais A', 4, NULL),
    ('IMD0282', 'Tópicos Especiais em Produção de Jogos Digitais C', 4, NULL),
    ('IMD0283', 'Tópicos Especiais em Produção de Jogos Digitais D', 4, NULL),
    ('IMD0284', 'Tópicos Especiais em Produção de Jogos Digitais E', 2, NULL),
    ('IMD0287', 'Programação em Tempo Real para IoT', 4, 'Programação em tempo real, freeRTOS, Multiprocessamento, Agendamento e gerenciamento de tarefas, alocação de memória, filas, mutex, semáforo binário, semáforo contador, Software Timer, interrupção de hardware, Deadlock and Starvation, Inversão de Prioridades, Sistema Multi Core e Projeto em freeRTOS.'),
    ('IMD0299', 'CCNA3 - Enterprise Networking, Security and Automation', 4, 'Roteamento dinâmico com OSPF. Conceitos básicos de segurança em redes de computadores. Listas de controle de acesso. Tradução de endereços de rede – NAT. WAN. VPN. IPsec. QoS. Gerência de redes corporativas. Projeto de redes corporativas. Resolução de problemas em redes corporativas. Virtualização de redes. Automação de redes.'),
    ('IMD0308', 'Sistemas Embarcados de Tempo Real', 4, NULL),
    ('IMD0309', 'Instrumentação Eletroeletrônica', 4, NULL),
    ('IMD0319', 'Teoria de Circuitos Elétricos', 4, NULL),
    ('IMD0320', 'Circuitos Eletrônicos', 6, NULL),
    ('IMD0321', 'Projetos Baseados em Microcontroladores', 4, NULL),
    ('IMD0322', 'Sistemas Digitais Reconfiguráveis', 6, NULL),
    ('IMD0323', 'Metodologias de Projetos em Sistemas Embarcados', 4, NULL),
    ('IMD0324', 'Projeto Integrado I', 4, NULL),
    ('IMD0325', 'Introdução a Sistemas de Controle', 4, NULL),
    ('IMD0326', 'Processamento Digital de Sinais', 4, NULL),
    ('IMD0327', 'Projeto Integrado II', 4, NULL),
    ('IMD0328', 'Técnicas de Prototipação e Montagem de Circuitos e Sistemas Eletrônicos', 4, NULL),
    ('IMD0329', 'Projeto Integrado III', 6, NULL),
    ('IMD0330', 'Redes de Comunicação em Sistemas Embarcados', 4, NULL),
    ('IMD0331', 'Desenvolvimento em Plataformas Embarcadas', 4, NULL),
    ('IMD0332', 'Arquiteturas Avançadas de Computadores', 4, NULL),
    ('IMD0333', 'Projetos de Software e Testes em Sistemas Embarcados', 4, NULL),
    ('IMD0334', 'Sensores Inteligentes', 4, NULL),
    ('IMD0335', 'Tópicos Especiais I', 4, NULL),
    ('IMD0336', 'Tópicos Especiais II', 4, NULL),
    ('IMD0337', 'TI Verde', 4, NULL),
    ('IMD0403', 'Programação com Banco de Dados', 4, NULL),
    ('IMD0404', 'Desenvolvimento de Sistemas Web I', 4, NULL),
    ('IMD0405', 'Fundamentos de Sistemas de Informação', 4, 'Conceitos básicos, organização e categorias de sistemas de informação: comércio eletrônico, sistemas de gestão, sistemas de apoio à tomada de decisão, etc.; Gerência de conhecimento e Business Inteligence; Mapeamento e Modelagem de processos de negócio; Linguagem BPMN; Relatórios e indicadores; Sistemas funcionais inovadores: Sistemas Integrados de Gestão (ERP), Gestão da cadeia de suprimentos (SCM), Gestão do relacionamento com o cliente (CRM), Gestão de conteúdo (ECM).'),
    ('IMD0406', 'Protocolo e Serviços de Internet', 2, NULL),
    ('IMD0407', 'Design de Software II', 4, NULL),
    ('IMD0408', 'Processos de Software', 4, NULL),
    ('IMD0409', 'Desenvolvimento de Sistemas Web II', 4, NULL),
    ('IMD0410', 'Programação Concorrente e Distribuída', 4, NULL),
    ('IMD0411', 'Introdução à Governança e Gestão de TI', 4, NULL),
    ('IMD0412', 'Introdução ao Teste de Software', 4, NULL),
    ('IMD0413', 'Desenvolvimento para Ambiente Desktop', 4, NULL),
    ('IMD0414', 'Sistema de Informação Distribuído', 4, NULL),
    ('IMD0415', 'Gestão de Infraestrutura de TI', 4, 'Introdução aos componentes de infraestrutura de TI e suas funções. Análise do uso de técnicas de virtualização em infraestrutura de TI. Apresentação dos principais dispositivos e arquiteturas para comunicação e armazenamento. Manutenção da Infraestrutura de TI; Estudo de novos modelos de infraestrutura: grades computacionais e computação em nuvem. Investimentos em Tecnologia da Informação;'),
    ('IMD0416', 'Segurança da Informação', 4, NULL),
    ('IMD0417', 'Gestão de Projetos de Software', 4, NULL),
    ('IMD0419', 'Computação em Nuvem', 4, NULL),
    ('IMD0420', 'Tópicos Avançados em Governança de TI', 4, NULL),
    ('IMD0421', 'Gestão da Mudança Organizacional', 4, NULL),
    ('IMD0422', 'Sistemas de Inteligência Empresarial', 4, NULL),
    ('IMD0423', 'Design de Software I', 6, NULL),
    ('IMD0501', 'Fundamentos Pedagógicos para a Informática Educacional', 4, 'Fundamentos das teorias de aprendizagem humana sob os pontos de vista epistemológico, psicológico e pedagógico, destacando as teorias construtivistas e sócio-interacionistas e suas contribuições para informática educacional.'),
    ('IMD0502', 'Processo de Desenvolvimento de Software Educacional', 4, NULL),
    ('IMD0503', 'Levantamento e Modelagem de Requisitos', 4, 'Processo de design; Espaço de design de software; Técnicas para levantamento e modelagem de requisitos; Representações para requisitos; Exercícios práticos'),
    ('IMD0504', 'Relações entre Comunicação, Mídia e Educação', 4, 'Comunicação: formas de representação dos significados, diferentes linguagens e processos cognitivos; Conceitos de mídias e tecnologias; Mídias pré e pós computador e internet: livro, jornal, TV, rádio, cinema, CD, DVD, hipertexto, multimídia, hipermídia, etc.; Relações entre comunicação, mídia e educação; Mídias interativas: manipulações da forma e conteúdo, simulações, etc.; Autoria de mídias: criação de conteúdo, compartilhamento, colaboração, etc.'),
    ('IMD0505', 'Design da Interação Humano-Computador', 4, NULL),
    ('IMD0506', 'Sistemas Colaborativos de Apoio à Aprendizagem', 4, NULL),
    ('IMD0509', 'Desenvolvimento para Dispositivos Móveis', 4, NULL),
    ('IMD0510', 'Acessibilidade Digital', 4, 'Capacidades humanas de percepção, cognição, aprendizagem e movimento envolvidos na interação humano-computador. Conceituação, legislação e importância em diferentes domínios: educação, saúde, sistemas de informação, etc.; princípios, recomendações e normas da acessibilidade; Tecnologias assistivas: conceito, tipos, desenvolvimento; Acessibilidade no design de IHC'),
    ('IMD0511', 'Inteligência Artificial Aplicada à Educação', 4, NULL),
    ('IMD0512', 'Avaliação da Interação Humano-Computador', 4, 'Conceitos de qualidade de uso: usabilidade, comunicabilidade, acessibilidade, experiência do usuário e o respeito às diferenças culturais, sociais e às capacidades e deficiências humanas. Introdução a Avaliação de IHC. Métodos de avaliação por investigação, por inspeção e por observação. Planejamento da avaliação, considerando diferentes contextos, como informática educacional e sistemas de informação. Questões éticas sobre a participação dos usuários em avaliações de IHC.'),
    ('IMD0513', 'Empreendedorismo', 4, NULL),
    ('IMD0515', 'Tópicos Especiais em Informática Educacional I', 4, NULL),
    ('IMD0516', 'Tópicos Especiais em Informática Educacional II', 4, NULL),
    ('IMD0517', 'Fundamentos Pedagógicos para a Informática Educacional I', 4, NULL),
    ('IMD0518', 'Fundamentos Pedagógicos para a Informática Educacional II', 4, NULL),
    ('IMD0519', 'Aprendizagem Baseada em Projetos', 4, NULL),
    ('IMD0520', 'Design Instrucional para TI', 4, NULL),
    ('IMD0521', 'Fundamentos de Jogos Digitais', 4, NULL),
    ('IMD0522', 'Jogos Digitais como Ferramenta Pedagógica', 4, NULL),
    ('IMD0523', 'Tecnologias Educacionais', 4, NULL),
    ('IMD0524', 'Educação a Distância', 4, 'Fundamentos de EaD: conceitos, características e desafios. Elaboração, implementação e acompanhamento de projetos. Desenho instrucional: estruturação de curso a distância, materiais didáticos e uso de diferentes mídias integradas. Plataformas de EAD. Legislação, Políticas e programas de EAD. Aspectos a serem avaliados na EAD.'),
    ('IMD0530', 'Software Livre, Educação e Cultura', 4, NULL),
    ('IMD0531', 'Práticas Educacionais Inovadoras com Tecnologias Digitais', 4, NULL),
    ('IMD0601', 'Bioestatística', 4, NULL),
    ('IMD0602', 'Ferramentas para Análise de Sequências', 4, NULL),
    ('IMD0603', 'Tecnologias em Larga Escala I', 4, NULL),
    ('IMD0605', 'Seminários em Bioinformática', 2, 'Seminários em bioinformática. Genômica. Proteômica. Filogenia. Biologia de Sistemas. Modelagem de Sistemas Biológicos. Neurociência computacional. Big Data.'),
    ('IMD0606', 'Projeto em Bioinformática', 8, NULL),
    ('IMD0701', 'Administração de Sistemas Operacionais para Redes', 4, NULL),
    ('IMD0702', 'Serviços de Rede e Transporte', 4, NULL),
    ('IMD0703', 'Segurança de Redes', 4, NULL),
    ('IMD0704', 'Administração de Serviços de Redes para Internet', 4, NULL),
    ('IMD0705', 'Princípios de Legislação Aplicáveis à Tecnologia da Informação e Comunicação de Dados', 2, NULL),
    ('IMD0707', 'Tecnologias de Comunicação de Dados', 4, NULL),
    ('IMD0708', 'Programação em Hardware de Redes', 4, NULL),
    ('IMD0709', 'Projeto Integrador de Redes I', 4, NULL),
    ('IMD0712', 'Gerência de Redes', 4, NULL),
    ('IMD0718', 'Forense Computacional', 4, 'Conceitos básicos sobre perícia forense computacional/digital; técnicas de investigação forense computacional; legislação de crimes cibernéticos; políticas de boas práticas de segurança; conceitos e os principais tipos de ataques digitais; persistência e volatilidade da informação; ferramentas forenses computacionais.'),
    ('IMD0725', 'Desenvolvimento de Projetos de Redes de Computadores', 4, NULL),
    ('IMD0801', 'Mecânicas e Balanceamento de Jogos', 4, NULL),
    ('IMD0802', 'Design de Níveis de Jogos', 4, 'Técnicas e ferramentas de design de níveis. Desenvolvimento de ambientes. Criação de narrativas e personagens. Construção do gameplay. Criação de Quests. Sistemas de feedback. Balanceamento. Testes.'),
    ('IMD0803', 'Jogos Sérios e Simulações', 4, NULL),
    ('IMD0811', 'Motores de Jogos Digitais', 4, 'Padrões e estilos arquiteturais dos motores de jogos digitais. Componentes dos motores e suas funcionalidades. Sistema de criação e manipulação de objetos. Edição e gerenciamento de cenários. Sistema de controle de assets. Iluminação, materiais, tonalizadores e câmeras; Sistema de animação e automatização de personagens. Sistema de gerenciamento de ventos. Sistema de modelagem física. Tratamento de colisões.'),
    ('IMD0812', 'Jogos em Rede Multiusuários', 4, 'Arquiteturas de jogos multiusuários. Ambiente de programação multiplayer. Mecanismos de sincronização. Modelos de dados e protocolos de transferência. Comunicação Inter-processos. Comunicação cliente-servidor. Comunicação via troca de Mensagens. Mecanismos de segurança.'),
    ('IMD0813', 'Projeto Integrado de Produção de Jogos', 4, 'Elaboração do design conceitual de um jogo. Desenvolvimento da fase de pré-produção (game design e projeto técnico). Desenvolvimento da fase de produção (criação dos assets e implementação do projeto elaborado). Desenvolvimento da fase de pós-produção (análise do jogo desenvolvido e controle de qualidade: testes de funcionalidade, testes de desempenho, testes de usabilidade e testes de Jogabilidade). Processos de gerenciamento de projetos. Preparação para distribuição do jogo desenvolvido.'),
    ('IMD0814', 'Inteligência Artificial para Jogos II', 4, 'Técnicas de Aprendizado de Máquina. Personagens Adaptativos. Geração procedural de conteúdo. Tipos de conteúdos de jogos. Métodos para geração procedural de conteúdo. Modelagem de jogadores. Comportamento e experiência dos jogadores. Métodos para geração de modelos de jogadores. Prática de concepção e desenvolvimento de geradores de conteúdo. Prática de concepção e desenvolvimento de modeladores de jogadores. Prática de desenvolvimento de soluções para competições das conferências IEEE CIG e AAAI AIIDE.'),
    ('IMD0821', 'Técnicas Avançadas para Motores de Jogos Digitais', 4, NULL),
    ('IMD0822', 'Projeto de Inovação Tecnológica', 4, NULL),
    ('IMD0902', 'Introdução à Internet das Coisas', 4, 'O conceito de Internet das Coisas (do inglês Internet o Things ou simplesmente IoT); Histórico, conceitos e definições gerais; Visão geral do estado da arte e principais tecnologias envolvidas; Arquiteturas dos sistemas; Cenários e aplicações: área industrial, planejamento urbano, cidades inteligentes, sistemas de transporte, sistemas logísticos, monitoramento interno e ambiental, sustentabilidade, gerenciamento inteligente, área de saúde, automação predial e residencial, sistemas elétricos, segurança, espaços inteligentes, agronegócio, etc; Visão geral das plataformas de desenvolvimento; Ética, privacidade e segurança; Perspectivas futuras e estratégias para a evolução.'),
    ('IMD0904', 'Plataformas de Hardware para Internet das Coisas', 4, 'Arquitetura de Microcontroladores e microprocessadores, Definições e aplicações das plataformas de IoT, Programação em C para IoT, Programação em Python IoT, Projeto em Plataformas, Práticas em plataforma Arduino, Práticas em plataforma ESP, Práticas em plataforma Raspberry.'),
    ('IMD0905', 'Ciência de Dados I', 4, NULL),
    ('IMD0911', 'Aplicações em Internet das Coisas', 4, 'Aplicação da Internet das Coisas em diferentes contextos: automação residencial, domótica e edifício inteligente; cidades inteligentes; indústria (logística, manufatura, smart grid, agricultura, indústria 4.0); saúde; transportes e carro conectado e outras. Integração de sistemas IoT.'),
    ('IMD0920', 'Tecnologia da Informação na Saúde', 4, NULL),
    ('IMD1112', 'Ética e Dados', 4, 'Ética e algoritmos; Governança de dados; Frameworks de avaliação ética e tomada de decisão; Os 5 C’s (consentimento, clareza, consistência, controle, consequências). Códigos de ética internacionais. Estudo de casos.'),
    ('IMD1113', 'Probabilidade e Inferência', 4, 'Distribuições de probabilidade; Noções de Inferência clássica e Bayesiana; Testes de hipóteses; e Introdução de processos estocásticos.'),
    ('IMD1130', 'Bancos de Dados NoSQL', 4, 'Visão geral sobre formas de armazenamento de dados. Características de bancos relacionais. Principais bancos relacionais. Principais bancos NoSQL. Bancos orientados a colunas. Bancos orientados a documentos; Bancos orientados a chave/valor. Características das soluções NoSQL. Propriedades ACID vs BASE. Teorema CAP. Armazenamento distribuído de dados. Características, arquitetura e operação em ambiente robusto e de alta disponibilidade.'),
    ('IMD1151', 'Ciência de Dados', 4, 'Conceitos e definições sobre Ciência dos Dados; produção de dados; armazenamento e coleta; análise exploratória dos dados; visualização e ferramentas.'),
    ('IMD1219', 'Vivência no Ensino Superior', 2, 'O funcionamento da Universidade: programas, legislação, estrutura física, administrativa, pedagógica e de suporte ao estudante. Funcionamento do SIGAA e orientação acadêmica. Estrutura dos cursos de bacharelado do IMD e seus perfis formativos. Cursos de formação generalista e cursos de formação associada. Plágio, honestidade acadêmica e ética no ambiente universitário. Comunicação formal - escrita e verbal. Orientação de carreira. Hábitos de estudo. Saúde mental.'),
    ('IMD1301', 'Empreendedorismo e Formação Empreendedora', 4, 'Conceitos de Empreendedorismo e Empreendedor. Antecedentes do movimento empreendedorismo atual. Características, tipos e habilidades do empreendedor. Identificação e aproveitamento de oportunidades. Gestão Empreendedora, Liderança e Motivação. Empreendedorismo no Brasil. Prática Empreendedora. Ferramentas úteis ao empreendedor. Ambientes e instituições de apoio ao empreendedor. Tendências em empreendedorismo.'),
    ('IMD1307', 'Lançamento de Startups I', 4, 'Prática de lançamento de uma startup, na fase prototipação e teste, no mercado. Modelagem de negócios inovadores. A partir da seguinte literatura: Design thinking; Startup Enxuta; Modelos de negócios; Prática de trabalho em grupo; Ciclos de validação de modelos de negócios: validação de Ideias, validação de produto no mercado e validação de produto no negócio; e pitches.'),
    ('IMD1309', 'Transformação Digital', 4, NULL),
    ('IMD1316', 'Inovação em Saúde', 4, 'Inovação e tecnologia aplicada à saúde, ecossistemas de saúde, oficina de problemas na área da saúde, modelagem de problemas, persona, segmento de cliente, proposta de solução e prototipação do MVP. Validação de ideias e produto. Apresentação de pitches. Metodologias utilizadas como referência: Design Thinking, Startup Enxuta, Lean Inception, Design Sprint.'),
    ('IMD1321', 'Proteção Intelectual', 2, 'Introdução à Propriedade Intelectual; Propriedade Intelectual no Brasil; Propriedade Industrial: Patentes, Marcas, Desenhos Industriais, Segredo Industrial, Indicações Geográficas; Direito autoral: Registro de Computador, Direitos conexos, Direito de Autor; Proteção Sui Generis: Topografia de Circuito Integrado, Cultivares, Conhecimentos tradicionais; Marcos Legais. Acordos Internacionais; Spin-offs acadêmicos e Transferência de tecnologias; Busca de Anterioridades e introdução à redação de patentes.'),
    ('LET0508', 'História e Cultura Afro-Brasileira e Indígena', 7, NULL),
    ('MAT0309', 'Álgebra Linear para Computação', 4, NULL),
    ('MAT0312', 'Matemática para Engenharia II', 6, NULL),
    ('MAT0314', 'Matemática para Engenharia III', 6, NULL),
    ('MUS5000', 'Áudio e Trilhas Sonoras para Jogos', 4, NULL)
  ON CONFLICT (codigo) DO NOTHING;

  -- ementa do SIGAA nas disciplinas que já existiam no banco sem ementa
  UPDATE componente SET ementa = e.texto FROM (VALUES
    ('IMD0017', 'Práticas de leitura e escrita para a área de Tecnologia da Informação, concentrando-se nos seguintes aspectos: escrita como tecnologia; leitura como processo de semiotização; discurso, texto e linguagem como dimensões inter-relacionadas.'),
    ('IMD1004', 'Introdução ao pensamento computacional: decomposição, reconhecimento de padrões, abstração, algoritmo (sequência de passos e formas de representação). Raciocínio lógico (dedutivo, indutivo e abdutivo) e lógico-matemático (problemas e jogos). Programação visual: princípios de programação, programas simples, programas intermediários, reutilização de código, compilação dos conceitos anteriores. Programação textual com linguagem procedural de alto nível: princípios de programação, programas simples, reutilização de código.'),
    ('IMD1001', '1. Álgebra elementar: Relações de conjuntos; O conjunto R; Potenciação; Polinômios; Fatoração; Equações lineares e quadráticas; Inequações e valores absolutos. 2. Funções e gráficos: Conceitos sobre funções; Coordenadas em um plano cartesiano; Função afim; Função exponencial e logarítmica; Funções trigonométricas; Propriedades de funções e seus gráficos; Funções compostas e inversas. 3. Tópicos especiais: Números complexos; Progressão aritmética e geométrica; Indução matemática.'),
    ('IMD1003', '1. Axiomas de incidência e ordem; 2. Axiomas sobre medição de segmentos; 3. Axiomas sobre medição de ângulos; 4. Congruência; 5. O Teorema do ângulo externo; 6. O Axioma das paralelas; 7. Semelhança de triângulos; 8. Construção de demonstração com régua e compasso.'),
    ('IMD1002', '1. Conjuntos 1.1 Representação; 1.2 Operações de união, interseção, complemento e suas propriedades. 2. Princípios de Contagem 2.1 Princípio aditivo e princípio multiplicativo; 2.2 Fatoriais, permutações, arranjos e combinações; 2.3 Princípio da inclusão e exclusão; 2.4 Princípio da casa dos pombos. 3. Coeficientes Binomiais 3.1. Triângulo e fórmula de Pascal; 3.2. Binômio de Newton. 4. Contando recursivamente.'),
    ('IMD0020', 'Sociedade da Informação. Impactos da Tecnologia de Informação. Aspectos sociais, culturais, ambientais, e de respeito às pessoas e às suas diferenças relacionados com uso e desenvolvimento de Tecnologia da Informação. Ética em Computação. Áreas da Computação. Mercado de Trabalho em TI.'),
    ('IMD0027', 'Práticas de leitura e escrita para a área de Tecnologia da Informação, concentrando-se nos aspectos enunciativo-pragmáticos (subjetividade, viés temático, gerenciamento de vozes) e nos processos de argumentação.'),
    ('IMD1012', '1. Introdução ao computador. 2. Ferramentas de programação. 3. Variáveis e operadores. 4. Estruturas de controle. 5. Funções. 6. Ponteiros. 7. Arranjos, matrizes e strings. 8. Registros, enumerações e uniões.'),
    ('IMD0034', 'Vetores no plano e no espaço. Matrizes e sistemas lineares. Inversão de matrizes e determinantes. Reta e planos. Cônicas e superfícies quádricas.'),
    ('IMD0028', 'Conteúdo transversal: a linguagem da matemática; estratégias básicas de argumentação e demonstração; Indução e recursão sobre os naturais. Sistemas de Numeração. Representação computacional de números. Divisibilidade. Números primos, Aritmética modular. Contagem. Relações de recorrência.'),
    ('IMD0018', 'Introdução ao uso de estratégias de leitura em gêneros discursivos variados e práticas de leitura em língua inglesa na área de Tecnologia da Informação (TI).'),
    ('IMD0121', '1. Sistemas de numeração 1.1 Aritmética binária 2. Álgebra Booleana 2.1 expressões booleanas 2.2 forma soma de produtos 2.3 simplificação 2.4 mapa de karnaugh 3. Conceitos sobre circuitos 3.1 combinacionais e sequenciais 4. Modelos didáticos de processadores 4.1 organização e arquitetura 4.2 conjunto de instruções 4.3 modos de end. de operandos 4.4 modos de execução de instruções 5. Hierarquia de Memória 5.1 principal 5.2 cache 5.3 virtual 6. Barramento 7. Sistemas de Entrada/Saída 8. Estrutura de Software 8.1 Linguagem de programação, compilador, interpretador, assembler, linker, loader, controle de fluxo 8.2 Linguagem Assembly'),
    ('IMD0029', '1. Algoritmos de busca. 2. Algoritmos de ordenação. 3. Complexidade de algoritmos (abordagem experimental). 4. Verificação de corretude e término. 5. Listas sequenciais e encadeadas, casos especiais: filas, pilhas e deque 6. Tabelas de dispersão.'),
    ('IMD0030', '• Operadores de alocação dinâmica • Formas de implementação de TADs (Tipos Abstratos de Dados). • Funções e Recursividade. Tipos de recursão. Recursão x Interação. • Performance, Expressividade. • Introdução a Classes. • Construtores e Destrutores. Tipos compostos. Tipos recursivos. • Gerenciamento de memória. • Modularização de Programas • Depuração e Profiling • Aplicações em estruturas e algoritmos presentes em EDB1'),
    ('IMD0038', 'T0. Conteúdo transversal: (i) linguagem da matemática ; (ii) notação conjuntista ; (iii) raciocínio hipotético, demonstrações diretas e indiretas, refutações ; (v) recursão & indução T1. Teoria ingênua dos conjuntos. T2. Relações. T3. Funções. T4. Ordens. T5. Elementos de Álgebra.'),
    ('IMD0036', '1. Histórico e conceitos básicos. 2. Gerência de processos e programação concorrente. 3. Gerência de memória principal e auxiliar. 4. Gerência de dispositivos de entrada e saída. 5. Estudo de sistemas operacionais existentes. 6. Virtualização de Sistemas Operacionais.'),
    ('IMD0039', '1. Complexidade assintótica 2. Análise de algoritmos 3. Recorrências e soluções de recorrências. 4. Árvores. 5. Listas de Prioridade. Heap. 6. Árvores de busca. Árvores binárias de busca. 7. Árvore balanceadas 8. Árvores digitais 9. Conjuntos disjuntos'),
    ('IMD0040', '• Introdução a Programação Orientada a Objetos • Classes e Objetos. Atributos e Métodos. • Alocação dinâmica e coletor de lixo. • Composição. Encapsulamento. Herança. • Classes abstratas e interfaces. • Modularização. • Tratamento de Exceções. • Classes Genéricas. • Anotações. • Depuração e Profiling • Aplicações em estruturas e algoritmos presentes em EDB2'),
    ('IMD0024', 'Limite e Continuidade. Derivada. Aplicações da Derivada. Integral. Aplicações da Integral.'),
    ('IMD0043', '1. Histórico e cenário atual. 2. Topologia de redes. 3. Arquiteturas e padrões: órgãos de padronização, arquitetura em camadas, modelos de referência, modelo TCP/IP 4. Protocolos das camadas: de aplicação, de transporte, de rede 5. Conceitos de redes locais: ethernet e wi-fi 6. Conceitos de redes de acesso 7. Perspectivas sobre o futuro das redes de computadores, tais como: “Internet das coisas”, Internet do futuro'),
    ('IMD0033', 'Introdução à Probabilidade. Variáveis aleatórias discretas. Medidas resumo. Variáveis bidimensionais. Variáveis aleatórias contínuas.'),
    ('IMD0401', 'Modelo de dados: rede, hierárquico e relacional; Álgebra relacional; Linguagem de consulta SQL; Projeto de banco de dados; Prática com um Sistema Gerenciador de Banco de Dados; Otimização de Consultas SQL; Índices; Transações; Backup e Recuperação de banco de dados;'),
    ('IMD0287', 'Programação em tempo real, freeRTOS, Multiprocessamento, Agendamento e gerenciamento de tarefas, alocação de memória, filas, mutex, semáforo binário, semáforo contador, Software Timer, interrupção de hardware, Deadlock and Starvation, Inversão de Prioridades, Sistema Multi Core e Projeto em freeRTOS.'),
    ('IMD0299', 'Roteamento dinâmico com OSPF. Conceitos básicos de segurança em redes de computadores. Listas de controle de acesso. Tradução de endereços de rede – NAT. WAN. VPN. IPsec. QoS. Gerência de redes corporativas. Projeto de redes corporativas. Resolução de problemas em redes corporativas. Virtualização de redes. Automação de redes.'),
    ('IMD0405', 'Conceitos básicos, organização e categorias de sistemas de informação: comércio eletrônico, sistemas de gestão, sistemas de apoio à tomada de decisão, etc.; Gerência de conhecimento e Business Inteligence; Mapeamento e Modelagem de processos de negócio; Linguagem BPMN; Relatórios e indicadores; Sistemas funcionais inovadores: Sistemas Integrados de Gestão (ERP), Gestão da cadeia de suprimentos (SCM), Gestão do relacionamento com o cliente (CRM), Gestão de conteúdo (ECM).'),
    ('IMD0415', 'Introdução aos componentes de infraestrutura de TI e suas funções. Análise do uso de técnicas de virtualização em infraestrutura de TI. Apresentação dos principais dispositivos e arquiteturas para comunicação e armazenamento. Manutenção da Infraestrutura de TI; Estudo de novos modelos de infraestrutura: grades computacionais e computação em nuvem. Investimentos em Tecnologia da Informação;'),
    ('IMD0501', 'Fundamentos das teorias de aprendizagem humana sob os pontos de vista epistemológico, psicológico e pedagógico, destacando as teorias construtivistas e sócio-interacionistas e suas contribuições para informática educacional.'),
    ('IMD0503', 'Processo de design; Espaço de design de software; Técnicas para levantamento e modelagem de requisitos; Representações para requisitos; Exercícios práticos'),
    ('IMD0504', 'Comunicação: formas de representação dos significados, diferentes linguagens e processos cognitivos; Conceitos de mídias e tecnologias; Mídias pré e pós computador e internet: livro, jornal, TV, rádio, cinema, CD, DVD, hipertexto, multimídia, hipermídia, etc.; Relações entre comunicação, mídia e educação; Mídias interativas: manipulações da forma e conteúdo, simulações, etc.; Autoria de mídias: criação de conteúdo, compartilhamento, colaboração, etc.'),
    ('IMD0510', 'Capacidades humanas de percepção, cognição, aprendizagem e movimento envolvidos na interação humano-computador. Conceituação, legislação e importância em diferentes domínios: educação, saúde, sistemas de informação, etc.; princípios, recomendações e normas da acessibilidade; Tecnologias assistivas: conceito, tipos, desenvolvimento; Acessibilidade no design de IHC'),
    ('IMD0512', 'Conceitos de qualidade de uso: usabilidade, comunicabilidade, acessibilidade, experiência do usuário e o respeito às diferenças culturais, sociais e às capacidades e deficiências humanas. Introdução a Avaliação de IHC. Métodos de avaliação por investigação, por inspeção e por observação. Planejamento da avaliação, considerando diferentes contextos, como informática educacional e sistemas de informação. Questões éticas sobre a participação dos usuários em avaliações de IHC.'),
    ('IMD0524', 'Fundamentos de EaD: conceitos, características e desafios. Elaboração, implementação e acompanhamento de projetos. Desenho instrucional: estruturação de curso a distância, materiais didáticos e uso de diferentes mídias integradas. Plataformas de EAD. Legislação, Políticas e programas de EAD. Aspectos a serem avaliados na EAD.'),
    ('IMD0605', 'Seminários em bioinformática. Genômica. Proteômica. Filogenia. Biologia de Sistemas. Modelagem de Sistemas Biológicos. Neurociência computacional. Big Data.'),
    ('IMD0718', 'Conceitos básicos sobre perícia forense computacional/digital; técnicas de investigação forense computacional; legislação de crimes cibernéticos; políticas de boas práticas de segurança; conceitos e os principais tipos de ataques digitais; persistência e volatilidade da informação; ferramentas forenses computacionais.'),
    ('IMD0802', 'Técnicas e ferramentas de design de níveis. Desenvolvimento de ambientes. Criação de narrativas e personagens. Construção do gameplay. Criação de Quests. Sistemas de feedback. Balanceamento. Testes.'),
    ('IMD0811', 'Padrões e estilos arquiteturais dos motores de jogos digitais. Componentes dos motores e suas funcionalidades. Sistema de criação e manipulação de objetos. Edição e gerenciamento de cenários. Sistema de controle de assets. Iluminação, materiais, tonalizadores e câmeras; Sistema de animação e automatização de personagens. Sistema de gerenciamento de ventos. Sistema de modelagem física. Tratamento de colisões.'),
    ('IMD0812', 'Arquiteturas de jogos multiusuários. Ambiente de programação multiplayer. Mecanismos de sincronização. Modelos de dados e protocolos de transferência. Comunicação Inter-processos. Comunicação cliente-servidor. Comunicação via troca de Mensagens. Mecanismos de segurança.'),
    ('IMD0813', 'Elaboração do design conceitual de um jogo. Desenvolvimento da fase de pré-produção (game design e projeto técnico). Desenvolvimento da fase de produção (criação dos assets e implementação do projeto elaborado). Desenvolvimento da fase de pós-produção (análise do jogo desenvolvido e controle de qualidade: testes de funcionalidade, testes de desempenho, testes de usabilidade e testes de Jogabilidade). Processos de gerenciamento de projetos. Preparação para distribuição do jogo desenvolvido.'),
    ('IMD0814', 'Técnicas de Aprendizado de Máquina. Personagens Adaptativos. Geração procedural de conteúdo. Tipos de conteúdos de jogos. Métodos para geração procedural de conteúdo. Modelagem de jogadores. Comportamento e experiência dos jogadores. Métodos para geração de modelos de jogadores. Prática de concepção e desenvolvimento de geradores de conteúdo. Prática de concepção e desenvolvimento de modeladores de jogadores. Prática de desenvolvimento de soluções para competições das conferências IEEE CIG e AAAI AIIDE.'),
    ('IMD0902', 'O conceito de Internet das Coisas (do inglês Internet o Things ou simplesmente IoT); Histórico, conceitos e definições gerais; Visão geral do estado da arte e principais tecnologias envolvidas; Arquiteturas dos sistemas; Cenários e aplicações: área industrial, planejamento urbano, cidades inteligentes, sistemas de transporte, sistemas logísticos, monitoramento interno e ambiental, sustentabilidade, gerenciamento inteligente, área de saúde, automação predial e residencial, sistemas elétricos, segurança, espaços inteligentes, agronegócio, etc; Visão geral das plataformas de desenvolvimento; Ética, privacidade e segurança; Perspectivas futuras e estratégias para a evolução.'),
    ('IMD0904', 'Arquitetura de Microcontroladores e microprocessadores, Definições e aplicações das plataformas de IoT, Programação em C para IoT, Programação em Python IoT, Projeto em Plataformas, Práticas em plataforma Arduino, Práticas em plataforma ESP, Práticas em plataforma Raspberry.'),
    ('IMD0911', 'Aplicação da Internet das Coisas em diferentes contextos: automação residencial, domótica e edifício inteligente; cidades inteligentes; indústria (logística, manufatura, smart grid, agricultura, indústria 4.0); saúde; transportes e carro conectado e outras. Integração de sistemas IoT.'),
    ('IMD1112', 'Ética e algoritmos; Governança de dados; Frameworks de avaliação ética e tomada de decisão; Os 5 C’s (consentimento, clareza, consistência, controle, consequências). Códigos de ética internacionais. Estudo de casos.'),
    ('IMD1113', 'Distribuições de probabilidade; Noções de Inferência clássica e Bayesiana; Testes de hipóteses; e Introdução de processos estocásticos.'),
    ('IMD1130', 'Visão geral sobre formas de armazenamento de dados. Características de bancos relacionais. Principais bancos relacionais. Principais bancos NoSQL. Bancos orientados a colunas. Bancos orientados a documentos; Bancos orientados a chave/valor. Características das soluções NoSQL. Propriedades ACID vs BASE. Teorema CAP. Armazenamento distribuído de dados. Características, arquitetura e operação em ambiente robusto e de alta disponibilidade.'),
    ('IMD1151', 'Conceitos e definições sobre Ciência dos Dados; produção de dados; armazenamento e coleta; análise exploratória dos dados; visualização e ferramentas.'),
    ('IMD1219', 'O funcionamento da Universidade: programas, legislação, estrutura física, administrativa, pedagógica e de suporte ao estudante. Funcionamento do SIGAA e orientação acadêmica. Estrutura dos cursos de bacharelado do IMD e seus perfis formativos. Cursos de formação generalista e cursos de formação associada. Plágio, honestidade acadêmica e ética no ambiente universitário. Comunicação formal - escrita e verbal. Orientação de carreira. Hábitos de estudo. Saúde mental.'),
    ('IMD1301', 'Conceitos de Empreendedorismo e Empreendedor. Antecedentes do movimento empreendedorismo atual. Características, tipos e habilidades do empreendedor. Identificação e aproveitamento de oportunidades. Gestão Empreendedora, Liderança e Motivação. Empreendedorismo no Brasil. Prática Empreendedora. Ferramentas úteis ao empreendedor. Ambientes e instituições de apoio ao empreendedor. Tendências em empreendedorismo.'),
    ('IMD1307', 'Prática de lançamento de uma startup, na fase prototipação e teste, no mercado. Modelagem de negócios inovadores. A partir da seguinte literatura: Design thinking; Startup Enxuta; Modelos de negócios; Prática de trabalho em grupo; Ciclos de validação de modelos de negócios: validação de Ideias, validação de produto no mercado e validação de produto no negócio; e pitches.'),
    ('IMD1316', 'Inovação e tecnologia aplicada à saúde, ecossistemas de saúde, oficina de problemas na área da saúde, modelagem de problemas, persona, segmento de cliente, proposta de solução e prototipação do MVP. Validação de ideias e produto. Apresentação de pitches. Metodologias utilizadas como referência: Design Thinking, Startup Enxuta, Lean Inception, Design Sprint.'),
    ('IMD1321', 'Introdução à Propriedade Intelectual; Propriedade Intelectual no Brasil; Propriedade Industrial: Patentes, Marcas, Desenhos Industriais, Segredo Industrial, Indicações Geográficas; Direito autoral: Registro de Computador, Direitos conexos, Direito de Autor; Proteção Sui Generis: Topografia de Circuito Integrado, Cultivares, Conhecimentos tradicionais; Marcos Legais. Acordos Internacionais; Spin-offs acadêmicos e Transferência de tecnologias; Busca de Anterioridades e introdução à redação de patentes.')
  ) AS e(codigo, texto) WHERE componente.codigo = e.codigo AND componente.ementa IS NULL;

  INSERT INTO componente_da_estrutura_curricular (estrutura_codigo, componente_codigo, natureza, periodo) VALUES
    ('BTI-N-2019', 'IMD0017', 'OBRIGATORIA', 1),
    ('BTI-N-2019', 'IMD1004', 'OBRIGATORIA', 1),
    ('BTI-N-2019', 'IMD1001', 'OBRIGATORIA', 1),
    ('BTI-N-2019', 'IMD1003', 'OBRIGATORIA', 1),
    ('BTI-N-2019', 'IMD1002', 'OBRIGATORIA', 1),
    ('BTI-N-2019', 'IMD0020', 'OBRIGATORIA', 1),
    ('BTI-N-2019', 'IMD0027', 'OBRIGATORIA', 2),
    ('BTI-N-2019', 'IMD1012', 'OBRIGATORIA', 2),
    ('BTI-N-2019', 'IMD0034', 'OBRIGATORIA', 2),
    ('BTI-N-2019', 'IMD0028', 'OBRIGATORIA', 2),
    ('BTI-N-2019', 'IMD0018', 'OBRIGATORIA', 2),
    ('BTI-N-2019', 'IMD0121', 'OBRIGATORIA', 3),
    ('BTI-N-2019', 'IMD0029', 'OBRIGATORIA', 3),
    ('BTI-N-2019', 'IMD0030', 'OBRIGATORIA', 3),
    ('BTI-N-2019', 'IMD0038', 'OBRIGATORIA', 3),
    ('BTI-N-2019', 'IMD0036', 'OBRIGATORIA', 4),
    ('BTI-N-2019', 'IMD0039', 'OBRIGATORIA', 4),
    ('BTI-N-2019', 'IMD0040', 'OBRIGATORIA', 4),
    ('BTI-N-2019', 'IMD0024', 'OBRIGATORIA', 4),
    ('BTI-N-2019', 'IMD0043', 'OBRIGATORIA', 5),
    ('BTI-N-2019', 'IMD0033', 'OBRIGATORIA', 5),
    ('BTI-N-2019', 'IMD0401', 'OBRIGATORIA', 6),
    ('BTI-N-2019', 'ADM0065', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DAN0007', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DAN0012', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DAN0024', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DAT0261', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DBF0043', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DBG0047', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DBG0048', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DBQ0044', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DBQ0047', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DBQ0048', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DBQ0050', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0036', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0090', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0091', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0092', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0093', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0094', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0095', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0096', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0097', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0098', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0099', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0124', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0126', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0340', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0404', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0410', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0415', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0436', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0437', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0443', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0451', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0501', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0502', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0505', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0506', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0510', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0514', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0515', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0516', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0517', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0518', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0522', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0524', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0529', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0530', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0531', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0532', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0533', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0534', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0535', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0536', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0537', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0538', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0539', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0540', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0548', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0549', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0550', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0600', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0601', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0605', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0606', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0610', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0611', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0612', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'DIM0613', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'EST0323', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'FIS0311', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'FIS0313', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'FPE0087', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'HIS0037', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'ICE1024', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'ICE1047', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0011', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0044', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0100', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0101', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0102', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0103', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0104', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0105', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0106', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0107', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0108', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0109', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0110', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0211', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0212', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0230', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0231', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0232', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0233', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0234', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0235', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0236', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0240', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0241', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0242', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0243', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0244', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0245', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0246', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0250', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0251', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0252', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0253', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0254', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0255', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0256', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0260', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0261', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0262', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0263', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0264', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0265', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0266', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0270', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0271', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0272', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0273', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0274', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0275', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0276', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0280', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0282', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0283', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0284', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0287', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0299', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0308', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0309', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0319', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0320', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0321', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0322', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0323', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0324', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0325', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0326', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0327', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0328', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0329', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0330', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0331', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0332', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0333', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0334', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0335', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0336', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0337', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0403', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0404', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0405', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0406', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0407', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0408', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0409', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0410', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0411', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0412', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0413', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0414', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0415', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0416', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0417', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0419', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0420', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0421', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0422', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0423', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0501', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0502', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0503', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0504', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0505', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0506', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0509', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0510', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0511', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0512', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0513', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0515', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0516', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0517', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0518', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0519', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0520', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0521', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0522', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0523', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0524', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0530', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0531', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0601', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0602', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0603', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0605', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0606', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0701', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0702', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0703', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0704', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0705', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0707', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0708', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0709', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0712', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0718', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0725', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0801', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0802', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0803', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0811', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0812', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0813', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0814', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0821', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0822', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0902', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0904', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0905', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0911', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD0920', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD1112', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD1113', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD1130', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD1151', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD1219', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD1301', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD1307', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD1309', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD1316', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'IMD1321', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'LET0508', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'MAT0309', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'MAT0312', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'MAT0314', 'OPTATIVA', NULL),
    ('BTI-N-2019', 'MUS5000', 'OPTATIVA', NULL);

  -- pré-requisitos: cada grupo é um E; os itens de um grupo são OU
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0027') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0017']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD1012') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD1004']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0034') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD1001']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0028') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD1001']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0028') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD1002']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0121') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD1012']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0029') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD1012']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0030') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD1012']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0038') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0028']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0036') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0121']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0039') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0029']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0040') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0030']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0024') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD1001']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0043') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0121']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0033') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0024']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0033') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD1002']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0401') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0040']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'DIM0124') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0036']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'DIM0124') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0040']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'DIM0126') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0033']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'DIM0126') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0040']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'DIM0404') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['MAT0312']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'DIM0404') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['MAT0309']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'DIM0410') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD1012']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'DIM0415') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['DIM0505', 'DIM0610']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'DIM0436') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['DIM0610']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'DIM0436') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0039']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'DIM0437') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0040']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'DIM0443') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['DIM0600']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'DIM0451') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['DIM0404', 'IMD0024']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'DIM0451') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['DIM0404', 'IMD0039']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'DIM0451') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['DIM0404', 'MAT0309']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'DIM0451') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['DIM0404', 'IMD0040']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'DIM0502') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0036']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'DIM0502') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0043']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'DIM0505') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0038']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'DIM0506') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0040']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'DIM0510') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0040']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'DIM0514') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['DIM0506']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'DIM0515') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['DIM0506']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'DIM0516') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['DIM0505']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'DIM0518') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0040']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'DIM0522') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0040']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'DIM0524') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0040']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'DIM0530') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0040']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'DIM0548') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0039']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'DIM0548') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0040']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'DIM0549') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0039']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'DIM0550') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0033']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'DIM0600') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0040']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'DIM0601') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0038']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'DIM0605') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['DIM0549']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'DIM0606') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['DIM0601', 'IMD0038']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'DIM0610') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['DIM0601']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'DIM0611') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['DIM0437']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'DIM0611') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['DIM0606']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'DIM0612') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0036']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'DIM0612') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0040']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'DIM0613') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['DIM0601']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'DIM0613') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['EST0323']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'EST0323') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0024']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'FIS0311') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0024']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'FIS0313') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['FIS0311', 'IMD0024']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0044') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0018']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0212') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0018']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0287') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD1012']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0287') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0904']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0308') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0036']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0308') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0323']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0309') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0320']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0319') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0024']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0320') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0319']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0321') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD1012']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0322') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0011']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0325') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0034', 'IMD0319']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0326') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0034']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0326') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0319']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0327') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0324']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0329') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0327']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0330') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0043']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0330') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0011']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0332') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0121']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0333') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0323']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0334') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0330']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0403') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0401']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0404') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0030']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0406') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0043']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0410') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0039', 'IMD0040']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0410') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0036', 'IMD0039']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0410') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0043']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0411') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0405']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0412') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0040']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0413') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0040']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0414') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0410']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0416') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0405']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0417') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0408']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0420') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0411']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0421') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0405']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0422') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0405']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0509') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0040']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0520') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0518']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0601') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0033']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0602') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['ICE1024']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0603') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['ICE1024']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0606') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['ICE1024']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0707') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0043']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0708') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0029']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0708') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0036']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0708') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0043']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0712') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0043']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0718') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0043']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0802') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0801']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0811') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0030']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0812') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0811']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0812') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0043']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0813') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0801']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0813') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0811']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0814') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['DIM0126']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0821') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0811']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0822') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0040']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0905') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0033']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD0905') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD1012']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD1113') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0024']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'IMD1113') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD1002']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'MAT0309') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0034']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'MAT0312') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['IMD0024']), id FROM g;
  WITH g AS (INSERT INTO grupo_de_prerequisito (estrutura_codigo, componente_codigo) VALUES ('BTI-N-2019', 'MAT0314') RETURNING id)
  INSERT INTO item_do_grupo_de_prerequisito (componente_codigo, gp_prerequisito_id) SELECT unnest(ARRAY['MAT0312']), id FROM g;
END
$carga$;
