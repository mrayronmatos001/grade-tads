# Histórico de versões

## 2.53.3 — 30/12/2026

- **"Sem turma" aos poucos de novo**: em "O que posso cursar", as optativas sem turma de cada área voltaram a aparecer aos poucos, como antes da separação por área. Primeiro aparece uma fileira, e "Ver mais N de X" mostra mais duas fileiras por vez. No fim, "Mostrar menos" volta a uma fileira. As concluídas e as marcadas para cursar ficam sempre à vista. O tamanho da fileira segue a tela: 4 cartões no computador, 2 no celular. Em áreas com uma fileira ou menos, o botão não aparece.

## 2.53.2 — 30/12/2026

- **Nomes inteiros, sem "…"**: os cartões das disciplinas em "O que posso cursar" (obrigatórias e optativas) e no mapa da grade cortavam nomes longos com reticências, como "CCNA3 - Enterprise Networking, Security and…". Agora o nome aparece inteiro, e o cartão (e a linha dele) cresce o quanto precisar, mantendo todos da linha com a mesma altura. O mesmo vale para o nome do curso no topo, no celular, e para os nomes nas listas do painel do administrador. Só os blocos do mural da matrícula continuam limitados, porque o tamanho deles é o do horário da aula.

## 2.53.1 — 30/12/2026

- **"Sem turma" também quando a área não tem nenhuma com turma**: em "O que posso cursar", os rótulos "Com turma em …" e "Sem turma em …" só apareciam quando a área de optativas tinha dos dois tipos. Se nenhuma tinha turma, a área não dizia nada. Agora cada rótulo aparece sempre que há optativas daquele tipo, e o resumo da área fechada diz "nenhuma com turma". O "sem turma" só aparece quando as turmas do período já estão cadastradas, porque sem elas não dá para saber.

## 2.53.0 — 30/12/2026

- **BTI noturno com as optativas que faltavam**: um aluno avisou que faltava a IMD1152 (Coleta e Raspagem de Dados), cursada em 2026.2. Conferindo com a estrutura curricular 03 do BTI noturno no SIGAA (portal público do curso, "Currículos"), faltavam **86 optativas**, que não estavam no Quadro 09 do PPC nem na lista de 2027.1 usada na primeira carga. Entre elas estão quase todas as de IA e dados (Aprendizado de Máquina, Aprendizado Profundo, Visão Computacional, PLN, IA Generativa, MLOps, Análise Visual de Dados…), as de IoT, CCNA1 e CCNA2, e as de inovação e empreendedorismo. O BTI passa de 240 para 326 optativas.
  - Nomes, cargas horárias, pré-requisitos e ementas vêm das páginas públicas dos componentes no SIGAA. Nos pré-requisitos ficam só as disciplinas da grade, como na primeira carga.
  - A CCNA3 (IMD0299) passa a exigir a CCNA2 (IMD0298), que agora está na grade.
  - Novo `sql/curso_bti_noturno_optativas_sigaa.sql`, que o servidor roda sozinho uma vez depois da carga do BTI (`cursos.js` agora aceita cargas complementares, cada uma com a sua consulta de "já feito").
  - As novas optativas entram nas áreas (Dados e IA, Infraestrutura e Sistemas, Engenharia de Software, Matemática e Estatística; as demais em Formação geral) em `public/planejamento.js`.

## 2.52.9 — 30/12/2026

- **Contagem de acessos zerada**: a pedido do administrador, todas as contagens da tabela `uso_contagem` (visitas, abas, ações, cliques, caminhos e saídas, desde 31/10/2026) são apagadas, para recomeçar de forma limpa, já com o curso em cada contagem. O servidor (`uso.js`) faz isso uma única vez: a marca `zerado_2026_12_30` na nova tabela `uso_marco` impede de apagar de novo em outro deploy ou instância. As sugestões, os pedidos de curso, o registro da conferência com o SIGAA e a rede ignorada ficam.

## 2.52.8 — 30/12/2026

- **Contagens antigas no curso certo**: o que foi contado antes de o curso ser guardado passa a ter curso quando dá para saber. Tudo até o BTI entrar no site (29/12/2026, 20h de Fortaleza) é do TADS. Depois disso, os cliques em disciplinas dizem o curso pelo código (`TAD…` = TADS, `IMD…` = BTI). O servidor (`uso.js`) faz isso sozinho, uma vez, somando às contagens que já têm curso. Só as visitas e abas de 29/12 (20h) a 30/12 continuam sem curso.
- **Filtro sem dados mostra o painel**: escolher um curso ou período sem visitas não esconde mais tudo atrás de um aviso. Os cartões aparecem com zero, sem "pico" no mapa e com a rosca de aparelho em cinza.
- **"Não contar meus acessos" numa linha só**: três botões que ligam e desligam (**Este navegador**, **Esta rede**, **Link para outro aparelho**), com os detalhes e o aviso da rede compartilhada na dica. A nota do filtro de curso também ficou curta, com o resto na dica.

## 2.52.7 — 30/12/2026

Painel do administrador: filtros por curso e por período em todos os cartões, e acessos do administrador fora da contagem.

- **Curso em cada contagem**: a tabela `uso_contagem` ganhou a coluna `curso` (`tads`, `bti`; vazio para o que foi contado antes), que entra na chave. O site manda o curso aberto junto com cada visita, aba, ação e clique. O servidor (`uso.js`) atualiza a tabela sozinho na primeira contagem, com trava para duas instâncias não mudarem juntas. O evento `curso:` da 2.52.5 virou essa coluna e saiu.
- **Filtros no topo dos acessos**: **Todos os cursos · TADS · BTI noturno** e **7 dias · 30 dias · Sempre** valem para todos os cartões (visitas por dia, aparelho, "Quando usam", visitas por curso, abas, primeiros passos, ações e toda a navegação). Os cartões fixos de Hoje, 7 e 30 dias continuam como estão. O seletor de período que ficava só no "Quando usam" passou para o topo. O que foi contado antes de o curso ser guardado só aparece em "Todos os cursos" e, em "Visitas por curso", como "Sem curso".
- **"Quando usam" mais fácil de ler**: todas as horas aparecem em cima do mapa, e ao passar o mouse ou tocar numa célula o dia e a hora dela acendem nas bordas e a linha e a coluna ficam marcadas.
- **Caminhos entre as abas**: botões **5 principais** (o padrão) e **Todos**.
- **Aba Buscar apagada da contagem**: os números da aba Buscar, que saiu do site, foram apagados do banco (abas, caminhos, saídas e cliques) e o painel não mostra mais "Buscar (removida)". Os de "Libera depois" e das horas complementares continuam, somados na aba onde aquilo fica hoje.
- **Acessos do administrador fora da contagem**:
  - **Rede ignorada**: no painel, "Ignorar esta rede por 30 dias" faz os acessos vindos do IP de onde o administrador está não contarem. O IP não é guardado: a nova tabela `uso_ignorar` guarda só uma marca HMAC dele, com chave que deriva da senha do painel, e cada contagem é comparada com ela na hora. O painel avisa para não usar numa rede compartilhada, como a da UFRN.
  - **Link para outros aparelhos**: abrir `/?sem-metricas` uma vez marca aquele navegador para não contar, sem precisar entrar no painel.
  - **Robôs e navegadores automáticos** (de testes, pré-visualizações de link etc.) não contam mais.
  - A página de privacidade explica a comparação do IP com a rede do administrador.

## 2.52.6 — 30/12/2026

- **Barrinhas de nível nas faixas do "Quando usam"**: ao lado da porcentagem de madrugada, manhã, tarde e noite, quatro barrinhas (como as de sinal do celular) mostram a intensidade: uma acesa a cada 25% das visitas do período escolhido. No celular, elas ficam embaixo da porcentagem.

## 2.52.5 — 30/12/2026

Revisão do painel do administrador depois da chegada do BTI noturno.

- **Visitas por curso**: cada visita agora também conta o curso aberto (evento `curso:tads` ou `curso:bti`, aceito no `uso.js`). O painel ganhou o cartão "Visitas por curso", com os últimos 30 dias e, na dica, os últimos 7 dias e o total. A contagem por curso começa nesta versão, e a página de privacidade passou a dizer que o curso aberto também é contado.
- **Sugestões com o curso**: a sugestão enviada pelo site leva a sigla do curso (`TADS` ou `BTI`), guardada na nova coluna `sugestao.curso` (o servidor cria a coluna se faltar). No painel, o cartão da sugestão mostra o curso ao lado do tipo.
- **Seções com ícone voltaram a ter nome**: desde os ícones das áreas de optativas e das horas complementares, abrir uma dessas seções era contado sem nome (`abrir:`). Agora a contagem usa o título da seção.
- **Nomes que faltavam no painel**: troca de curso ("Trocou para o TADS / BTI noturno", com ícone), escolha do curso na tela de boas-vindas, "Pedir outro curso", abrir as horas complementares e os botões Instalar o app, Rever os primeiros passos, busca das complementares e Enviar outra sugestão.
- **Nomes das disciplinas do BTI**: o painel não estraga mais siglas nos nomes que já vêm em maiúsculas e minúsculas.
- Textos de ajuda do mapa de cliques atualizados (sem o "Ver mais" das optativas, que saiu; a lâmpada do BTI nos primeiros passos; a escolha do curso na tela de boas-vindas).

## 2.52.4 — 30/12/2026

- **"Quando usam" dividido em madrugada, manhã, tarde e noite**: o mapa do painel do administrador agora separa as quatro faixas do dia (0h–6h, 6h–12h, 12h–18h e 18h–24h) com um vão entre elas e um título em cima de cada uma, com a porcentagem de visitas da faixa. As porcentagens saíram do rodapé, que ficou só com a legenda e o pico. No celular, o título mostra o nome e a porcentagem em duas linhas.

## 2.52.3 — 30/12/2026

- **Painel do administrador: período no "Quando usam"**: o mapa de dia da semana × hora ganhou os botões **7 dias**, **30 dias** (o padrão, como antes) e **Sempre** (desde o começo da contagem). O servidor (`uso.js`) agora manda as três somas de cada célula numa consulta só, e a troca de período é feita na página, sem nova chamada.

## 2.52.2 — 29/12/2026

- **Lâmpada do BTI vetorizada**: a lâmpada dos primeiros passos agora é desenhada em SVG, traçada a partir da logo do BTI (com os mesmos três tons de azul), em vez da imagem PNG, e fica nítida em qualquer tamanho. Ao acender, o vidro se enche de amarelo e aparecem os raios, sem o brilho borrado por cima. A imagem `img/lampada-bti.png` saiu.

## 2.52.1 — 29/12/2026

- **Primeiros passos do BTI com a lâmpada da logo**: no BTI, o broto que vira árvore deu lugar à lâmpada da logo do curso (`img/lampada-bti.png`). Ela começa apagada, sem cor; a cada missão ganha cor de baixo para cima (da rosca até os quadradinhos do topo) e, na última, acende, com brilho amarelo em volta e raios de luz. O cartão final diz "Sua lâmpada acendeu". O TADS continua com a árvore.

## 2.52.0 — 29/12/2026

- **Cores do BTI**: com o BTI escolhido, a página troca os verdes do TADS pelos azuis da logo do BTI (azul do bulbo nos botões e destaques, ciano dos arcos nas marcações e no fundo, marinho no tema escuro), nos temas claro e escuro. A cor é aplicada antes de a página aparecer, sem piscar verde.
- No BTI, "vou cursar" fica em violeta, para não confundir com o azul das disciplinas concluídas.
- A imagem do desempenho para baixar e o banner do LinkedIn usam a cor do curso.
- A dica da cadeia diz "sua escolha (em destaque)" em vez de "(em verde)".

## 2.51.3 — 29/12/2026

- **Ícones nos grupos de horas complementares**: cada grupo (iniciação profissional, docência, pesquisa, extensão, eventos, mobilidade…) tem ícone e cor, no mesmo visual das áreas das optativas, no TADS e no BTI.
- **Lista de optativas alinhada**: os itens lado a lado agora ficam com a mesma altura, e as linhas de baixo se alinham. Antes, uma optativa com o pré-requisito em duas linhas deixava a linha dela mais baixa que a do lado.

## 2.51.2 — 29/12/2026

- **Optativas por área também em "O que posso cursar"**: as optativas da linha do tempo ficam em seções recolhíveis por área, com o ícone e a cor de cada uma. O resumo mostra quantas optativas a área tem, quantas têm turma no semestre e quantas estão marcadas. Dentro da área, as que têm turma vêm primeiro e as outras depois ("Sem turma em …"). A área com alguma optativa marcada já abre aberta. Saiu o "Ver mais" das demais optativas, que não é mais preciso.

## 2.51.1 — 29/12/2026

- **Ícones nas áreas das optativas**: cada área da lista de optativas tem o mesmo ícone e a mesma cor do gráfico de desempenho. No celular, a contagem fica alinhada ao nome.

## 2.51.0 — 29/12/2026

- **Optativas separadas por área**: na grade completa, as optativas agora ficam em seções recolhíveis por área (Programação, Engenharia de Software, Dados e IA, Infraestrutura e Sistemas, Matemática e Estatística e Formação geral), cada uma com a contagem. As áreas são as mesmas do gráfico de desempenho, definidas por curso em `public/planejamento.js`. Antes a lista era dividida só entre "do curso" e "de outros departamentos".

## 2.50.2 — 29/12/2026

- **Cadeia de pré-requisitos sem barra de rolagem**: com quatro etapas, a cadeia passava da largura do cartão, cortava a disciplina escolhida e mostrava uma barra embaixo. Agora as colunas e o espaço entre elas encolhem para caber; a cadeia só rola se não couber nem com as colunas no mínimo (150 px). No celular, nada muda.

## 2.50.1 — 29/12/2026

- **Horas complementares do BTI**: a tabela da Resolução nº 01/2019-BTI entrou no site, com a busca. São três grupos: atividades práticas (10 h por mês, até 40 h por semestre e 80 h no curso), atividades acadêmicas por evento (com os valores local, nacional e internacional) e mobilidade (40 h por semestre, até 80 h). A nota embaixo da tabela mostra a resolução de cada curso.

## 2.50.0 — 29/12/2026

- **Novo curso: Bacharelado em Tecnologia da Informação (IMD/UFRN), formação generalista, noturno.** Aparece na tela inicial, em Cursos da UFRN, com a logo do BTI. Ao trocar de curso a página recarrega com a grade, as turmas e as marcações daquele curso.
- **Grade do BTI (estrutura 03, 2019.1)**: as 22 obrigatórias nos 9 períodos do noturno (1260 h), 240 optativas (1200 h exigidas) e 140 h de atividades complementares. Pré-requisitos das disciplinas do IMD tirados das páginas públicas do SIGAA; das optativas de outras unidades, do PPC. Ementas do SIGAA nas obrigatórias e nas optativas com turma em 2027.1.
- **Turmas do BTI em 2027.1**: transcritas da Lista de Solicitações do curso, com as da noite primeiro em cada disciplina. O mural e o "O que posso cursar" usam essas turmas.
- **Cada curso guarda o seu**: marcações, histórico e notas ficam separados por curso no navegador (o TADS mantém o que já estava salvo).
- **Desempenho**: as disciplinas do BTI têm área no gráfico, e o banner do LinkedIn mostra o curso certo.
- **Servidor**: a grade do BTI entra no banco sozinha na primeira leitura (`cursos.js`, com o script `sql/curso_bti_noturno.sql`, que também pode rodar no Supabase e não repete a carga).
- Horas complementares do BTI: por enquanto só o total; a tabela de atividades ainda não foi cadastrada.

## 2.49.1 — 23/12/2026

- **Pedido de outro curso**: agora só o nome e o e-mail são opcionais. Universidade, curso, campus, link do PPC, link da grade com pré-requisitos, os três anexos (logo, calendário e consulta de turmas) e as observações são obrigatórios, no formulário e no servidor. O e-mail, quando informado, serve para avisar quando a página ficar pronta. Política de Privacidade ajustada.

## 2.49.0 — 23/12/2026

- **Pedido de outro curso com anexos**: além dos links do PPC e da grade, quem pede um curso novo pode anexar a **logo do curso** (PNG, JPG, SVG ou WEBP, até 300 KB), o **calendário acadêmico** e o **resultado da consulta de turmas do próximo semestre** (PDF, imagem ou página salva do SIGAA, até 1,2 MB cada).
- **Página salva do SIGAA vai só com as tabelas**: o próprio navegador tira o topo da página (nome, login e e-mail de quem salvou) antes de enviar.
- **Anexos no painel**: o pedido mostra a logo em miniatura e os outros arquivos para baixar. O tipo de cada arquivo é conferido pelo conteúdo, eles só abrem com login no painel, nada roda na origem do site (nem um SVG com script) e são apagados junto com o pedido. Tabela nova `sugestao_arquivo` (criada sozinha; script em `sql/atualizacao_anexos.sql`).
- Política de Privacidade atualizada para citar os anexos.

## 2.48.3 — 23/12/2026

- **"Libera depois"**: a dica embaixo da cadeia foi reescrita. Antes dizia que a disciplina escolhida "é uma das opções aceitas" mesmo quando não havia nenhuma linha tracejada. Agora explica a linha tracejada só quando ela aparece ("a disciplina aceita mais de um pré-requisito, e basta concluir um deles"), e cita "também liberada por" só quando o cartão mostra outras opções.

## 2.48.2 — 21/12/2026

- **Rodapé**: "Instalar o app" volta a ser o botão destacado, agora centralizado numa linha só dele, acima dos links (antes ficava no meio dos links). Quando o navegador não permite instalar, a linha some.

## 2.48.1 — 21/12/2026

- **Rodapé**: "Instalar o app" deixou de ser um botão com borda no meio dos links e virou um link igual aos outros, no fim da linha (depois de "Primeiros passos"). Continua aparecendo só quando o navegador permite instalar.

## 2.48.0 — 19/12/2026

- **Desempenho mostra o que está sendo cursado**: as disciplinas em curso no histórico (MATR) aparecem na área delas com a etiqueta "cursando", sem nota. Elas só entram na média quando tiverem nota, e dá para digitar uma nota parcial.
- **Reprovada que está sendo cursada de novo não pesa na média**: a nota da reprovação sai do cálculo enquanto a disciplina estiver em curso. A média usa só as notas disponíveis no histórico. Quem importou o histórico antes desta versão tem a nota corrigida sozinha, sem precisar importar de novo.

## 2.47.2 — 19/12/2026

- **Robô do SIGAA**: depois do login, o SIGAA pode abrir uma tela de aviso (ex.: consolidação de turmas) que tem um campo de senha escondido; o robô achava que o login tinha falhado. Agora só conta campos de senha visíveis e clica em "Continuar" nos avisos.
- **Robô do SIGAA**: a tela Ensino › Calendário Acadêmico é uma lista de calendários; o robô agora clica na lupa do "Calendário Geral" do semestre certo.

## 2.47.1 — 19/12/2026

- **Robô do SIGAA**: o login agora é digitado no campo do mesmo formulário da senha (antes podia cair em outro campo de texto da página) e o formulário é enviado mesmo com o aviso de cookies na frente. Quando algo dá errado, o robô guarda um print e as mensagens da tela (nunca o que foi digitado) em `%LOCALAPPDATA%\robo-sigaa`, para facilitar o ajuste.

## 2.47.0 — 19/12/2026

- **Robô do SIGAA**: como a consulta pública de turmas não mostra horário nem vagas, agora um robô no computador do administrador (`robo-sigaa/`) entra no SIGAA uma vez por semana e salva numa pasta do Google Drive a **Lista de Solicitações** (Ensino › Consultar Turmas do Próx. Semestre) e a tela do **Calendário Acadêmico**. Só as tabelas são salvas, sem nome, login ou e-mail. O login fica só no computador, fora do repositório.
- **Conferência semanal lê a pasta do Drive**: com essas páginas, o site troca sozinho horários, vagas e as datas de matrícula, rematrícula, matrícula extraordinária e período letivo. Sem elas, continua usando as páginas públicas. O painel diz de onde veio cada dado e avisa se a pasta não estiver configurada ou estiver vazia.
- A leitura do Drive usa uma conta de serviço só de leitura (variáveis `GOOGLE_CONTA_SERVICO` e `DRIVE_PASTA_ID`), sem pacote novo no site.

## 2.46.0 — 19/12/2026

- **Conferência semanal do SIGAA lendo as páginas reais**:
  - **Calendário**: o PDF do calendário universitário agora é lido direito (antes as letras acentuadas vinham separadas e o período não era achado). O início e o fim do período letivo vêm da tabela "Datas limites", e a matrícula, a rematrícula e a matrícula extraordinária vêm do texto de cada mês.
  - **Turmas**: a Consulta de Turmas pública da UFRN mostra só número da turma, docente e local, sem horário e sem vagas. A conferência agora conta as turmas de cada disciplina do curso e avisa no painel quando o SIGAA tem disciplina ou número de turmas diferente do site (selo "Conferir"). Horário e vagas não são trocados sozinhos, porque não aparecem nessa consulta.
  - O painel diz quais disciplinas do site não aparecem na consulta da EAJ (podem ser oferecidas por outra unidade) e separa "a página veio sem a tabela" (erro) de "ainda não publicado".

## 2.45.2 — 19/12/2026

- **Disciplina bloqueada não é mais marcada como concluída por um toque**: antes, tocar numa disciplina bloqueada a marcava como concluída e marcava junto, sozinho, o pré-requisito (ex.: marcar Projetos Aplicados II marcava Projetos Aplicados I). Agora nada é marcado e aparece o aviso "Falta concluir Projetos Aplicados I · Pré-requisito de Projetos Aplicados II" (com alternativas, "A ou B"). Vale com ou sem histórico importado. Marcar o período inteiro pelo ponto do período continua marcando tudo de uma vez.
- A disciplina que estava no mural pela regra da reprovação por nota, ao ser tocada para concluir, sai do mural e mostra o mesmo aviso, sem marcar a reprovada como concluída.

## 2.45.1 — 19/12/2026

- **Aviso de pré-requisito reprovado**: ao marcar como concluída uma disciplina cujo pré-requisito o histórico importado mostra reprovado (e ainda não aprovado), o sistema não marca mais o pré-requisito como concluído junto. A disciplina não é marcada e aparece o aviso "Falta concluir Projetos Aplicados I · Pré-requisito de Projetos Aplicados II". Se ela estava no mural ("Vou cursar"), sai dele e volta a liberada. Vale também para a cadeia (um pré-requisito do pré-requisito). Sem histórico importado, nada muda: marcar uma disciplina continua marcando junto os pré-requisitos.
- O histórico importado passa a guardar todas as disciplinas reprovadas e ainda não aprovadas (antes, só as reprovadas por nota).

## 2.45.0 — 19/12/2026

- **Conferência semanal com o SIGAA**: toda segunda às 7h (agendada na Vercel, `vercel.json`), o servidor lê as páginas públicas do SIGAA, sem login: a Consulta Pública de Turmas da Escola Agrícola de Jundiaí (horário e vagas de cada turma do curso) e o PDF do Calendário Universitário (matrícula, rematrícula, período letivo e matrícula extraordinária). Confere o período em andamento e o próximo.
- **Atualização automática**: quando a leitura é confiável (pelo menos 5 turmas do curso; datas válidas e do ano certo) e algo mudou, os novos horários e datas são gravados no banco (`sigaa_dados`) e o site passa a usá-los por cima de `public/planejamento.js`. Turmas de outros cursos da EAJ e turmas canceladas são ignoradas. Se o SIGAA não responder ou mudar de formato, nada muda no site e o erro fica registrado.
- **Controle no painel**: nova seção "Conferência com o SIGAA" no `/admin`, com a situação da última consulta, o que mudou em cada período (antes e depois) e as consultas anteriores; o botão "Consultar agora" roda na hora.
- Variável opcional `CRON_SECRET` na Vercel: com ela, só a própria Vercel consegue disparar a consulta agendada. Sem ela, a rota só roda se a última consulta tiver mais de 6 horas.
- Novas tabelas `sigaa_consulta` e `sigaa_dados` (criadas sozinhas; também em `sql/atualizacao_sigaa.sql`). Nova dependência no servidor: `pdfjs-dist` (Apache-2.0), para ler o PDF do calendário.
- Painel: as listas de barras passaram a usar a classe `adm-rank`, para não se misturar com a lista de sugestões; nomes com algarismos romanos aparecem certos ("Projetos Aplicados II").

## 2.44.0 — 19/12/2026

- **Regra da reprovação por nota em "O que posso cursar"**: quem reprovou só por nota num pré-requisito (situação REP ou REPN no histórico) pode cursá-lo de novo no mesmo semestre da disciplina que ele libera, quando ela tiver turma. Exemplo: reprovou por nota em Projetos Aplicados I e Projetos Aplicados II foi ofertada no semestre: as duas podem ir para o mural. A disciplina que depende aparece como liberada, com a dica "Junto com…"; ao tocar em "Vou cursar" nela, a reprovada entra junto no mural, e se a reprovada não tiver turma ou chocar horário, nenhuma das duas entra e o motivo aparece. Se a reprovada sair do mural, a outra sai junto. Reprovação que envolve falta (REPF, REPMF, REPNF) não dá esse direito; vale a situação da tentativa mais recente. A regra usa o histórico importado (quem importou antes desta versão precisa importar de novo).
- O histórico guardado no navegador passa a ser lido antes do primeiro desenho da tela.

## 2.43.0 — 19/12/2026

- **Novo nome: Sistema de Acompanhamento de Trajetória Acadêmica**, no lugar de "Grade curricular" no cabeçalho, na tela de escolha do curso, no título da aba do navegador, no aplicativo instalado (o atalho na tela inicial continua "Grades"), nas páginas de termos, privacidade e no painel. No celular o nome fica um pouco menor, para caber em duas linhas ao lado do seletor de tema.
- **Termos de Uso genéricos**, não mais focados só no TADS: o serviço passa a ser descrito como ferramenta para cursos de universidades que usam o SIGAA, desenvolvida a partir de demanda de projeto no componente Fundamentos e Técnicas de Ciências de Dados do TADS/UFRN; "documentos oficiais da UFRN" virou "da instituição de ensino"; a seção 3 virou "Relação com as instituições" (o serviço não é o sistema oficial de nenhuma instituição nem substitui o SIGAA); os desenvolvedores passam a ser chamados de "Autores".
- **Propriedade intelectual (provisório)**: "O software e suas partes constituintes estão em processo de registro no INPI, em co-autoria UFRN/AGIR, EAJ e os autores." Este texto deve ser trocado quando o registro for finalizado.

## 2.42.6 — 17/12/2026

- **Horas complementares no celular**: a contagem de atividades quebrava no meio ("3 / atividades") quando o nome da categoria era longo, como em "Participação em eventos". No celular, as categorias, as optativas e o título da seção agora mostram o nome inteiro numa linha e a contagem embaixo, todas com a mesma altura.
- **Setas das categorias**: com a seção aberta, as setas das categorias fechadas apontavam para cima (a regra que gira a seta da seção pegava as de dentro também). Agora cada seta segue só a própria categoria.

## 2.42.5 — 16/12/2026

- **Painel mais fácil de ler**: todas as listas (Primeiros passos, O que fizeram, Disciplinas mais tocadas, Ementas mais abertas, Botões mais usados) passaram a um formato só: nome por extenso, número grande à direita e uma barra fina embaixo, do tamanho de cada item em relação ao maior. O texto não fica mais por cima de faixas coloridas.
- **Ícones de volta**: "O que fizeram" tem um ícone para cada ação, e "Primeiros passos" ganhou um ícone para cada missão; "Fez todas" fecha o funil com destaque.
- **Nomes legíveis nos botões**: "chip obrigatorias" virou "Horas obrigatórias (cabeçalho)", "seletor codigo" virou "Seletor de disciplina", "opção do seletor" virou "Escolheu uma opção no seletor" e os botões aparecem com a primeira letra maiúscula.

## 2.42.4 — 16/12/2026

- **Painel: card "O que fizeram" arrumado**: o evento de quem completou todas as missões aparecia cru ("acao:missoes_todas"), cortado e sem ícone; ele já é contado em "Primeiros passos" e saiu deste card. O card trocou as caixinhas com ícone por uma lista limpa, igual à dos outros cards: nome da ação, número e uma barra fina, do mais feito para o menos feito. "Publicar no LinkedIn" virou "Publicou no LinkedIn", no passado como as demais.

## 2.42.3 — 16/12/2026

- **Sem caixa azul ao tocar no celular**: o navegador do celular pintava um retângulo azul em tudo que era tocado (abas, botões, seletores) antes da transição do site. Tirado em toda a página; o contorno de foco para quem usa teclado continua.

## 2.42.2 — 16/12/2026

- **Celular voltou ao normal**: a 2.42.0 trouxe uma regra para o computador que também valia no celular e tirava a barra de abas de baixo da tela e o seletor de tema do canto. Agora essas regras valem só no computador.
- **Fundo do botão de tema aparece no celular**: ele era escondido junto com os rótulos dos botões (que no celular mostram só o ícone).

## 2.42.1 — 16/12/2026

- **Botão e tema trocam juntos**: antes, o fundo do botão deslizava primeiro e só depois a tela mudava de cor. Agora os dois fazem parte da mesma transição, no mesmo relógio: a tela muda de cor enquanto o fundo do botão desliza, com a curva do botão ajustada (medida quadro a quadro) para acompanhar a mudança de cor e os dois chegarem juntos.

## 2.42.0 — 16/12/2026

- **Troca de aba suave**: a aba escolhida tem um fundo único que desliza de um botão para o outro (no computador e na barra de baixo do celular), e as cores dos textos e ícones mudam junto.
- **Barras de horas do cabeçalho não recomeçam a cada aba**: o cabeçalho só é refeito quando a grade muda; as barras ficam como estão e só se movem quando o número muda (ao marcar ou importar disciplinas).
- **Troca de tema com transição**: o fundo do botão escolhido desliza até a nova opção e, em seguida, a tela inteira passa de um tema para o outro numa transição só (fundo, textos, bordas, gráficos). Em navegadores sem essa transição, as cores deslizam por CSS. Quem pede menos movimento no sistema vê a troca direta.
- **Correção**: trocar para "Libera depois" numa disciplina que não libera nenhuma outra gerava um erro interno ao redesenhar as linhas do fluxo anterior.

## 2.41.5 — 16/12/2026

- **Busca do seletor de disciplina não fecha mais no celular**: tocar na busca abre o teclado, que muda a altura da tela, e o site fechava o seletor a cada mudança de tamanho. Agora só fecha quando a largura da janela muda no computador (onde o painel sairia do lugar).
- **Disciplinas em ordem alfabética no seletor**, ignorando acentos; as optativas ficam misturadas, identificadas por "optativa" ao lado do código.

## 2.41.4 — 16/12/2026

- **"O que posso cursar": tocar no nome do período abre ou fecha as disciplinas dele**, em qualquer período (antes só os completos podiam ser recolhidos, pela seta). A seta agora aparece em todos, a altura acompanha com suavidade e o período fechado à mão continua fechado enquanto você marca disciplinas em outros. Tocar nas horas ao lado do nome continua só mostrando a dica.

## 2.41.3 — 16/12/2026

- **Sem barra verde na troca para "Libera depois"**: a área do fluxo mostrava barras de rolagem no meio da animação, porque as ligações eram medidas com as colunas ainda deslocadas. Agora a rolagem fica escondida durante a troca e as ligações só são medidas quando tudo para.

## 2.41.2 — 16/12/2026

- **Transição "Precisa antes" ↔ "Libera depois" refeita**: a anterior escurecia o resultado, deixava um cartão vazio por um instante, cortava a disciplina na borda do fluxo e fazia a página pular. Agora o resto da cadeia some de leve, a disciplina escolhida vira um cartão flutuante que viaja inteiro até o novo lugar trocando de cor no caminho (verde ↔ azul), os cartões da frase e do resultado mudam de altura com suavidade, as colunas novas entram a partir dela e as ligações acendem por último.
- **Troca sem esperar a internet**: depois de mostrar um lado, o site já busca o outro em segundo plano, e as respostas ficam guardadas enquanto a página está aberta.

## 2.41.1 — 16/12/2026

- **Linhas do fluxo tortas depois de trocar entre "Precisa antes" e "Libera depois"**: as ligações eram medidas enquanto as disciplinas ainda estavam se movendo, e ficavam presas nas posições do meio da animação. Agora elas ficam escondidas durante o movimento, são desenhadas quando tudo para no lugar e aparecem com um esmaecer suave.

## 2.41.0 — 16/12/2026

- **Troca animada entre "Precisa antes" e "Libera depois"**: o sublinhado agora é um traço só, que desliza de uma palavra para a outra e muda de verde para azul. O conteúdo embaixo também anima: a disciplina escolhida viaja do lugar antigo para o novo (da direita para a esquerda no computador, de baixo para o topo no celular), o resto sai e as colunas novas entram em cascata a partir dela. Quem pede menos movimento no sistema vê a troca sem animação.
- **Painel admin adaptado ao menu de 4 abas**: "Abas mais abertas" soma os dados antigos onde aquilo mora hoje ("O que libera" em Pré-requisitos, "Complementares" em Grade e horas) e mostra Buscar como removida. Um gráfico novo mostra qual lado da aba Pré-requisitos as pessoas veem (Precisa antes ou Libera depois). O mapa de cliques ganhou o seletor antes/depois e a seção de horas complementares, e os caminhos entre as abas usam o menu atual.


## 2.40.4
- A aba Grade completa virou "Grade e horas", com ícone de grade e relógio (ela também traz as horas complementares).
- O que posso cursar: o balão do ponto do período aparece colado ao ponto (antes ficava longe, no fim do período); marcar o período inteiro pelo ponto já recolhe o período.
- Cabeçalho no celular: o curso aparece pela sigla ("TADS · UFRN"), sem o nome cortado com "…"; as horas obrigatórias, optativas e complementares viram três blocos lado a lado, sem precisar deslizar.

## 2.40.3
- O que posso cursar: tocar no ponto verde de um período marca todas as disciplinas dele como concluídas (e o que elas exigem); tocar de novo desmarca o período inteiro.
- Pré-requisitos: com "Libera depois" escolhido, o sublinhado fica azul (a cor do que é liberado); "Precisa antes" continua verde.

## 2.40.2
- Primeiros passos: o ponto da dica não aparece mais por cima do painel da disciplina nem do balão da missão. Ele vai para um canto do lugar certo que esteja de fato à vista (direito, esquerdo, em cima ou embaixo); se todos estiverem cobertos, fica escondido. Com o painel da disciplina aberto, a tela não escurece por cima dele.

## 2.40.1
- Seletor "Precisa antes / Libera depois" mais discreto: duas palavras pequenas, a escolhida sublinhada em verde, sem fundo nem ícones.

## 2.40.0
- Menu enxuto: de 7 para 4 abas (Pré-requisitos, Grade completa, O que posso cursar e Sugestões). No celular, a barra de baixo fica com 4 botões.
  - Pré-requisitos e O que libera viraram uma aba só, com um seletor "Precisa antes" / "Libera depois" acima da frase. Trocar de modo mantém a disciplina escolhida.
  - Buscar saiu do menu: dá para procurar a disciplina direto na frase de cada aba.
  - Horas complementares agora ficam na Grade completa, numa seção recolhível abaixo das optativas, com a mesma busca. O chip "180 h complementares" do cabeçalho leva até ela.
- Primeiros passos com 8 missões: entram "optativas" (abrir as optativas da grade) e "horas complementares" (abrir a seção delas). A de O que libera aponta para o seletor "Libera depois". O broto cresce um pouco a cada missão e vira a árvore no fim.
- Painel do administrador: o quadro "Primeiros passos" mostra também as duas missões novas.

## 2.39.4
- Primeiros passos:
  - No celular, o ponto e o foco da dica não aparecem mais por cima do balão da missão: a tela rola para deixar o lugar no terço de cima, longe do balão, e, se ainda ficar atrás dele, o ponto fica escondido.
  - Na primeira visita, enquanto a tela de escolher instituição e curso está aberta, o broto e as missões ficam escondidos e os toques nela não contam; ao escolher o curso, a primeira missão já chega pronta (balão aberto, tela escurecida e o lugar aceso).

## 2.39.3
- Aviso de disciplina sem turma virou snackbar: aparece embaixo (no celular, logo acima da barra de abas), com uma barrinha que vai enchendo; quando ela termina, o aviso some.
- Primeiros passos: quando a pessoa avança um passo da missão (abre a aba certa, o mural aparece…), o balão abre de novo e a tela escurece e foca no próximo lugar. Na última missão, ao tocar numa disciplina para "vou cursar", a tela já vai direto para o botão de baixar o mural, aceso.

## 2.39.2
- Primeiros passos: quando o lugar da dica está fora da tela (como o botão de baixar o mural), a tela rola sozinha até ele, escurece e acende só o botão; sai o aviso "Role para baixo".

## 2.39.1
- Aviso de disciplina sem turma: verde e de bater o olho, com o ícone de calendário riscado, "Sem turma em 2027.1" e "“Vou cursar” indisponível" (no choque: "Choca com X"). Some em 3 s ou ao tocar.

## 2.39.0
- Primeiros passos: com o balão da missão aberto, a tela escurece e só o lugar da dica fica aceso, como um holofote que acompanha a rolagem e muda de lugar com animação. O toque passa direto para o lugar aceso; ao tocar na página, o balão encolhe e a tela volta ao normal.
- Aviso de disciplina sem turma: menor e mais discreto (um balão escuro e curto no meio da tela, sem fundo escurecido e sem botão; some em 5 s ou ao tocar). Aparece na primeira vez que a pessoa toca numa disciplina assim; depois, só a cada 3 toques na mesma (a do primeiro aviso, no 4º, 7º…; as outras, no 3º, 6º…). O texto diz se ela ficou como concluída ou foi desmarcada.

## 2.38.1
- Primeiros passos:
  - Missão cumprida: o próprio balão da missão se enche de verde da esquerda para a direita ("Missão pré-requisitos concluída!"), depois sai para o broto comemorar, e a próxima missão chega num balão branco de novo.
  - No celular, quando a missão pede para abrir uma aba da barra de baixo (como Libera), não aparece mais "Role para baixo": a barra fica sempre à vista e o destaque vai direto na aba.

## 2.38.0
- O que posso cursar: ao tocar numa disciplina liberada que não pode ir para o mural, aparece um aviso no meio da tela explicando o motivo ("Programação Orientada a Objetos não tem turma em 2027.1: ela é oferecida em outro semestre…", ou o choque de horário com quem está no mural). O aviso aparece no 1º toque e volta a cada 3 toques na mesma disciplina (4º, 7º…); some sozinho, em "Entendi" ou tocando fora.
- Primeiros passos: quando o lugar da missão está fora da tela (como o botão de baixar o mural, mais abaixo), aparece "Role para baixo" (ou "para cima") com uma seta que pula; tocar nele rola até o lugar.

## 2.37.3
- Última missão (baixar o mural): a janela de download do celular cobria a tela bem na hora em que o broto virava a árvore do TADS. Agora a transformação espera a pessoa voltar para a página (o foco volta, a página reaparece ou ela toca na tela; no máximo 8 s) e só então acontece.

## 2.37.2
- Missão da ementa: agora só conta quando a ementa aparece de verdade no painel. Com o painel compacto, o destaque vai no "Ver mais"; depois, na seção Ementa ("Role o painel até a ementa"). Vale abrir a disciplina de qualquer aba.
- Recompensa no tempo certo: se a missão é cumprida com o painel aberto no celular (que esconde o broto), a animação do broto crescendo espera o painel fechar.
- Tocar no broto com o cartão encolhido agora abre a dica (antes fechava o cartão e era preciso tocar de novo).

## 2.37.1
- O que posso cursar: tocar numa disciplina liberada que não tem turma no semestre (cartão tracejado) ou que choca horário não fazia nada, porque ela não entra no mural, e a pessoa ficava sem conseguir marcá-la. Agora o toque segue o ciclo e marca como concluída, com o aviso "não tem turma em 2027.1: marcada como concluída. Toque de novo para desmarcar." A legenda ganhou "1 toque conclui" no item sem turma.

## 2.37.0
- Primeiros passos:
  - O cartão da missão não bloqueia mais a tela: assim que a pessoa toca na página, ele encolhe para uma linha ("Missão mural · toque para ver a dica"); tocar nele abre de novo.
  - A dica de onde tocar ficou mais visível: além do ponto (maior), o lugar certo ganha um contorno verde que respira.
  - Missão cumprida em destaque: o cartão sai da frente, o broto sai do canto, cresce grande no meio do caminho, solta folhinhas e um anel de luz, e volta ao canto; depois aparece "Missão cumprida" com um visto animado. Na última missão, a árvore nasce ainda maior.
  - As missões do mural só apontam para disciplinas que dá para pôr no mural (com turma no semestre e sem choque de horário); antes podiam apontar para uma sem turma, que não aceita o toque.

## 2.36.1
- Frase de cima: quando o nome da disciplina quebra de linha (como "Trabalho de Conclusão de Curso II" no celular), o marca-texto verde agora pinta todas as linhas; antes só a última ("II") ficava marcada. Também sumiu uma linha fina que aparecia em cima do nome.

## 2.36.0
- Primeiros passos remodelados: sai a faixa do topo e entra um broto no canto de baixo, à direita.
  - O broto cresce a cada missão feita: o caule estica, uma folha nova se abre, o vaso dá um pulinho, saltam folhinhas e o anel em volta enche.
  - Na última missão, o broto treme, brilha, recolhe para dentro da terra e sobe a árvore do logotipo do TADS (recortada do próprio logo, nas cores de cada tema).
  - As missões surgem uma de cada vez num cartão ("Missão pré-requisitos: veja o que precisa cursar antes de uma disciplina"), com a dica do que fazer; ao concluir, aparece "Missão cumprida" e logo depois a próxima.
  - Um ponto discreto pulsa onde tocar: primeiro na aba certa, depois no lugar exato. Se o lugar está fora da tela, o cartão oferece "Mostrar onde".
  - O "×" recolhe o cartão (o broto continua; tocar nele traz a missão de volta). No fim, "Guardar a árvore" tira o broto da tela; o link do rodapé liga e desliga os primeiros passos.
  - Na missão do próximo semestre, sem histórico, o ponto vai primeiro em "Importar histórico".
  - Com o painel da disciplina aberto, o broto se afasta para o lado no computador e se esconde no celular.

## 2.35.1
- Primeiros passos com guia: ao tocar numa missão, o site vai até a aba certa, contorna o lugar exato onde tocar e mostra um balão curto dizendo o que fazer ("Missão 2 de 6"). O guia some ao tocar em algo, em "Entendi" ou com Esc, e nunca bloqueia o toque no lugar destacado.
- Missão "Escolha o que vai cursar": sem histórico, o guia aponta primeiro para "Importar histórico", que mostra exatamente o que está liberado para a pessoa.
- As missões de Pré-requisitos e O que libera ficaram mais tolerantes: contam qualquer resposta depois que a pessoa mexe na página (antes dependiam da ordem exata dos toques e podiam não contar com o servidor mais lento).

## 2.35.0
- Primeiros passos: uma faixa no alto da página com seis missões para aprender a usar o site.
  - Ver os pré-requisitos de uma disciplina, ver o que ela libera, abrir uma ementa, marcar o que já cursou, escolher o que vai cursar e baixar o mural.
  - Cada missão se completa sozinha quando a pessoa faz a ação (as telas que abrem sozinhas não contam). Tocar numa missão leva até o lugar dela.
  - Dá para esconder no "×"; depois de tudo feito a faixa some, e o link "Primeiros passos" no rodapé traz de volta.
  - O progresso fica só no navegador.
- Painel do administrador: novo quadro "Primeiros passos" com quantas pessoas fizeram cada missão; cliques na faixa entram no mapa de cliques.

## 2.34.2
- Modo escuro: as disciplinas marcadas como "vou cursar" voltaram a ter contorno azul (estavam com o contorno verde das liberadas).

## 2.34.1
- Modo escuro com mais contraste em tudo:
  - Texto cinza mais claro e linhas divisórias mais visíveis.
  - Ícones das áreas (desempenho, painel e listas) em tom claro sobre fundo mais forte.
  - Painel da disciplina: ícones das seções, quadro de faltas e botão Recolher (verde vivo com texto escuro).
  - O que posso cursar: "vou cursar" em azul mais forte e "concluída" em verde mais forte, com contorno claro.
  - Códigos das disciplinas em verde mais claro.
  - Cabeçalho: o preenchimento das horas cursadas aparece mais.

## 2.34.0
- Revisão de contraste do modo escuro, medindo cada texto das telas:
  - O que posso cursar: disciplinas bloqueadas e códigos dos cartões mais legíveis.
  - Grade completa: as disciplinas esmaecidas durante o fluxo ficam menos apagadas (a em destaque continua igual).
  - Desempenho e painel da disciplina: nome da área em tom claro da cor da área; rótulos do radar sem dados e linha da média mais visíveis.
  - Painel do administrador: botão de aba escolhido no "Onde mais clicam", variação ▲/▼, selo "Novo curso" e contadores.
- Mural (nos dois temas): o fundo das aulas escurece um pouco para o texto branco ter contraste, sobretudo nas áreas laranja e rosa.

## 2.33.6
- Mural, modo escuro: as datas usam tons mais claros de azul, cinza e roxo, para ter contraste no fundo escuro.

## 2.33.5
- Mural: cada data virou um cartão com borda, a folhinha à esquerda (mês com fundo claro na cor do item e os dias grandes) e o nome e as datas à direita. Matrícula em azul, rematrícula em cinza e aulas em roxo.

## 2.33.4
- Mural: as folhinhas de calendário ficam numa faixa própria entre o título e o quadro, em três colunas iguais (Matrícula, Rematrícula e Aulas), com as folhinhas do mesmo tamanho. No celular, as três ficam lado a lado com o nome embaixo.

## 2.33.3
- Mural: as datas viraram folhinhas de calendário embaixo do título, com o mês no topo e os dias grandes. A matrícula fica em azul, com quanto falta; as aulas ao lado.

## 2.33.2
- Mural: as datas viraram uma frase embaixo do título: "Matrícula de 11 a 18 de janeiro, daqui a 28 dias; aulas de 22 de fevereiro a 10 de julho."

## 2.33.1
- Mural: as datas do calendário viraram uma linha de texto simples embaixo do título ("Matrícula 11 a 18 jan (abre em 28 dias) · Rematrícula 23 a 24 fev · Aulas 22 fev a 10 jul"), só com a data da matrícula em azul. Saíram os cartões com ícones.

## 2.33.0
- Mural: datas do calendário acadêmico do período no topo. A matrícula fica em destaque, com quanto falta ("abre em 28 dias", "aberta até 18 jan" ou "encerrada"); ao lado, rematrícula e período letivo. A imagem baixada do mural também traz a matrícula e as aulas.
- Calendário de 2027.1 em `public/planejamento.js` (CALENDARIO), tirado do SIGAA.

## 2.32.0
- Contagem de cliques acompanha as mudanças recentes:
  - Abrir o painel da disciplina (pelo mural, pela lista de optativas, pelo Buscar, pela disciplina escolhida ou pelos chips do painel) vira "ementa:<código>".
  - Novas partes da página: "lista de optativas" (grade completa) e "disciplina escolhida" (Pré-requisitos e O que libera).
  - Abrir uma seção (como a lista de optativas) tem nome próprio, sem o texto do resumo.
  - Cliques que o próprio site dispara não contam mais (evitava contar em dobro).
- Painel do administrador:
  - "Onde mais clicam" tem desenho próprio para Grade completa (mapa, lista de optativas e painel) e para Pré-requisitos/O que libera (cadeia, disciplina escolhida e painel), e as descrições de cada parte foram atualizadas.
  - Novo ranking "Ementas mais abertas"; "Disciplinas mais tocadas" passa a contar só marcar, fluxo e pré-requisitos.

## 2.31.0
- Desempenho: disciplina aproveitada de outro curso (TRANS, DISP, INCORP, CUMP) conta como 7,0, já que é aprovada mas o TADS não deu nota. Aparece com o selo "aproveitada" e a nota pode ser trocada à mão. O "i" do desempenho explica a regra.

## 2.30.2
- Desempenho: importar um histórico novo substitui as notas anteriores, em vez de somar com elas (antes, trocar de histórico deixava notas de disciplinas que a pessoa não cursou). "Limpar e importar outro" também apaga as notas.

## 2.30.1
- Grade completa: o mapa não fica mais esmaecido depois do hover. O destaque some quando o mouse sai do cartão (para o vazio ou para fora do mapa), e clicar fora do mapa solta o que estava fixado e fecha o painel.

## 2.30.0
- Painel da disciplina com ícones: ícone e cor da área ao lado do nome (e o nome da área embaixo), ícones nos números (créditos, carga, faltas) e nos títulos (pré-requisitos, libera, ementa), com a quantidade ao lado. Cada disciplina citada leva o ícone da área dela.
- Abas com ícone também no computador (antes só no celular).

## 2.29.3
- O que libera: no lugar do selo "uma das opções" (que dava a entender que a disciplina liberada era opcional), o cartão mostra as outras disciplinas que também a liberam: "também liberada por ...". Assim fica claro que a disciplina escolhida é uma das opções.

## 2.29.2
- Buscar: tocar numa optativa abre o painel da disciplina, com ementa, pré-requisitos e o que ela libera (as obrigatórias continuam levando aos pré-requisitos).

## 2.29.1
- Pré-requisitos e O que libera: tocar na disciplina escolhida (o cartão preenchido) abre o painel com ementa e detalhes.
- Grade completa, optativas: ao passar o mouse, só o nome fica sublinhado (o "requer" não).

## 2.29.0
- Grade completa: tocar numa optativa da lista abre o painel da disciplina, com ementa, pré-requisitos e o que ela libera (igual aos cartões do mapa). Os chips de optativas dentro do painel também abrem o painel delas.

## 2.28.1
- Ementas das 11 optativas que não estão no PPC, tiradas da página de cada componente no SIGAA (Línguas Inglesas, Inglês para Fins Acadêmicos, IHC, Tecnologias Emergentes, Metaheurísticas, Tópicos Especiais e Aprendizado Profundo). Agora todas as optativas da grade 2019 têm ementa.
- O painel da disciplina mostra a fonte certa de cada ementa: PPC ou SIGAA.

## 2.28.0
- Ementas de 19 optativas, tiradas das fichas do PPC do TADS (e das alterações aprovadas depois, para Competições de Programação e Leitura e Produção de Textos Acadêmicos).
- As ementas ficam em `ementas_optativas.json`, que o servidor usa enquanto o banco não tiver o texto; `sql/atualizacao_ementas_optativas.sql` grava no banco.
- Optativas que não constam no PPC (criadas depois dele) mostram um aviso próprio no lugar da ementa.

## 2.27.1
- Painel administrativo: logo do Grades no cabeçalho, no lugar do logotipo do TADS.

## 2.27.0
- Mural: tocar numa aula (ou no nome da disciplina embaixo do mural) abre o painel de informações da disciplina, o mesmo da grade completa: créditos, horas, limite de faltas, pré-requisitos, o que libera e ementa. Os chips do painel trocam para a outra disciplina.

## 2.26.1
- Painel, "Onde mais clicam": cada aba tem o próprio desenho, só com as partes que existem nela e com os nomes que aparecem na tela (ex.: Cartões das disciplinas, Importar histórico, Mapa da grade). O balão explica o que é cada parte; boas-vindas e balão de dica ficam numa linha à parte.

## 2.26.0
- Painel do administrador: métricas visuais no lugar das listas.
  - Cartões de hoje, 7 e 30 dias com a variação em relação à semana anterior e uma linha dos últimos 7 dias; rosca de celular × computador.
  - Visitas por dia empilhadas por aparelho, com linhas de escala; fins de semana mais claros.
  - Mapa da semana com escala de cor, pico marcado e divisão por período do dia.
  - Abas mais abertas e onde saem: barra única dividida pelas abas, com a mesma cor de cada aba em todo o painel.
  - O que fizeram: ícone e número de cada ação.
  - Caminhos entre as abas em diagrama de fluxo (de onde saiu para onde foi).
  - Onde mais clicam: esquema da página colorido pela quantidade de cliques, com filtro por aba.

## 2.25.1
- Métricas: o navegador de quem entra no painel do administrador deixa de ser contado (acessos, cliques e caminhos). O painel mostra o estado e permite voltar a contar.

## 2.25.0
- Favicon com a logo do Grades (a mesma do ícone do app), no lugar do logotipo do TADS, já que o site serve para outros cursos.

## 2.24.2
- Optativas: as horas das que você vai cursar aparecem somadas em azul (ex.: 60 + 120 de 240 h), com o total no balão de dica.

## 2.24.1
- Mural: o baixar virou um ícone discreto no topo, ao lado do total de horas.
- Mural vazio: o texto de ajuda fala em um toque, como no novo ciclo.

## 2.24.0

- O que posso cursar: o primeiro toque põe a disciplina no mural (vou cursar) e o segundo marca como concluída.
- Períodos mostram a carga em horas; os créditos ficam no balão de dica, também na grade completa.
- Período concluído: sai o texto "Concluído", fica só a seta (o ✓ da bolinha já indica).

## 2.23.1
- Optativas: as concluídas aparecem na frente das que ainda não foram cursadas.

## 2.23.0
- Ao importar o histórico, as disciplinas aprovadas se preenchem uma a uma,
  na ordem dos períodos (com um pulso e o ✓ aparecendo); depois, os
  períodos completos se fecham em sequência. Respeita "reduzir movimento".

## 2.22.1
- "O que posso cursar" uniforme: todos os cartões com a mesma altura (nome
  em até duas linhas, código sempre embaixo), mesma borda e mesmo peso de
  texto; as demais optativas completam a fileira em vez de deixar um
  cartão sozinho.

## 2.22.0
- "O que posso cursar" mais limpo: a cor do cartão diz o estado (concluída,
  vou cursar, liberada, bloqueada, sem turma), com legenda por amostras;
  texto só quando há aviso ("choca horário"). Contador curto ("14 marcadas")
  com a explicação num botão "i". Demais optativas começam com uma fileira.
- Grade completa em aparelho sem mouse: sem o efeito de "passar por cima";
  1º toque mostra o que a disciplina libera direto, 2º o fluxo completo,
  3º os pré-requisitos, 4º solta. Legenda própria para toque.

## 2.21.0 — navegação no painel do administrador
- `public/navegacao.js` conta, de forma anônima, cada clique em algo
  clicável (aba, parte da página e item: disciplina, seletor, botão...),
  o caminho entre abas e a aba em que a pessoa sai. Os eventos vão em lote
  para `/api/uso` a cada 15 s ou ao sair.
- Painel: "Navegação" com caminhos mais comuns, onde saem, onde mais
  clicam, disciplinas mais clicadas e os cliques mais feitos.
- `uso_contagem.evento` passa a ter até 80 caracteres (o servidor ajusta
  sozinho; também em `sql/atualizacao_uso.sql`).

## 2.20.0 — acessos no painel do administrador
- Contagem de uso anônima (`uso.js`, `POST /api/uso`, tabela
  `uso_contagem`, script `sql/atualizacao_uso.sql`; o servidor cria a
  tabela sozinho se faltar): visitas (uma por sessão), abas abertas e
  ações (importar histórico, pôr no mural, baixar mural, LinkedIn...).
  Sem IP, cookie ou identificador.
- Painel do administrador ganhou "Acessos": hoje, 7 dias, 30 dias, total,
  % pelo celular, visitas por dia, mapa de uso (dia da semana × hora),
  abas mais abertas e o que fizeram.
- Desempenho: a observação sobre o cálculo virou um botão "i" ao lado do
  título (abre o balão ao passar o mouse ou tocar).
- O balão de dica foi para `public/balao.js` e vale também no painel.

## 2.19.5
- Legenda no gráfico do desempenho: linha cheia = média em cada área;
  tracejada = média geral (o que passa dela está acima da média).

## 2.19.4
- Todas as dicas do site (antes, a caixinha do navegador) usam o mesmo
  balão do cabeçalho; só um aparece por vez, então a dica do cabeçalho
  não fica mais por cima da dica dos chips. Em elementos largos o balão
  acompanha o ponteiro e, sem espaço embaixo, abre em cima.

## 2.19.3
- Dica dos chips do cabeçalho num balão no visual do site (claro e escuro),
  no lugar da caixinha padrão do navegador; mostra a porcentagem cursada.

## 2.19.2
- Cabeçalho em horas ("1875 h obrigatórias", "240 h optativas").
- Progresso volta a ser o chip enchendo de verde, agora com a borda reta
  e uma bolha só passando por vez.

## 2.19.1
- Progresso do cabeçalho redesenhado: no lugar do enchimento, uma barrinha
  verde na base do chip (com um brilho que corre por ela) e a porcentagem
  ao lado das horas.

## 2.19.0 — progresso no cabeçalho
- Os chips de créditos obrigatórios e optativos enchem de verde até a
  porcentagem já cursada (pelas marcações de "O que posso cursar"), com
  uma transição e bolinhas fluindo; a porcentagem aparece ao passar o mouse.
- O hexágono do desempenho fica escondido até aparecer na tela e então
  cresce (antes animava fora da vista, logo depois de importar).

## 2.18.2
- Ícone de download no botão "Baixar imagem" do mural.

## 2.18.1
- "O que posso cursar": o marcador de cada período vira um ponto (o título
  já diz "1º período"); período concluído ganha ✓ no marcador.

## 2.18.0 — banner direto no post do LinkedIn
- "Publicar no LinkedIn" abre o LinkedIn com um link do Grades
  (`/d?m=…&a=…`); a capa do link é um banner 1200×627 com o radar e as
  médias, desenhado no servidor (`banner.js`, `/api/banner.png`, com
  `@vercel/og` e as fontes Sora e Figtree em `fonts/`).
- O link leva só as médias por área e a geral. No celular, abre a folha
  de compartilhar com o link (LinkedIn, WhatsApp...).
- "Baixar a imagem" continua disponível para postar como foto.

## 2.17.2
- "Publicar no LinkedIn" no computador vai direto para o LinkedIn na web
  (baixa a imagem, copia o texto e abre o post já escrito); a folha de
  compartilhar do sistema fica só para celular e tablet.

## 2.17.1
- Média geral no centro do radar sem círculo: o centro fica livre de linhas
  (sem o anel interno e com os eixos começando mais para fora), no site e na
  imagem do LinkedIn.

## 2.17.0 — desempenho para o LinkedIn
- Média geral no centro do hexágono, em destaque; o gráfico cresce do centro
  e o número sobe contando quando as médias mudam (respeita "reduzir movimento").
- "Publicar no LinkedIn": gera uma imagem 1080×1350 com o radar, a média e o
  destaque. No celular abre a folha de compartilhar; no computador baixa a
  imagem e abre o LinkedIn com o texto pronto.
- Depois de importar, a área do histórico encolhe para "Histórico importado"
  com "Limpar e importar outro". O histórico fica guardado no navegador e não
  apaga as marcações feitas à mão ao reabrir a página.

## 2.16.4 — busca por área
- Buscar: as disciplinas aparecem separadas por área, com a cor e o ícone de
  cada uma; o selo da grade saiu (fica só "optativa", quando for).
- Depois de importar o histórico, sai a frase de resumo; ficam só a chave
  das matriculadas e eventuais alertas.

## 2.16.3 — períodos concluídos e só a grade 2019
- Ao importar o histórico (ou reabrir a página), os períodos completos se
  recolhem com o selo "Concluído", que abre e fecha o período.
- A base do mural (manhã e tarde) e o hexágono do desempenho aparecem mesmo
  sem dados.
- Legenda dos toques no mesmo formato da legenda da grade completa.
- Só a grade TADS 2019 é oferecida; a lacuna da grade saiu das frases e
  o nome da grade saiu do aviso do histórico.
- A chave "Contar as matriculadas" anima ao mudar (não é mais recriada).

## 2.16.2 — cor e ícone por área
- Cada área tem uma cor e um ícone (Programação, Engenharia de Software,
  Dados e IA, Infraestrutura e Sistemas, Matemática e Estatística, Formação
  geral), usados no desempenho e nos blocos do mural.
- Mural redesenhado: blocos cheios na cor da área, com o horário; só os
  horários em uso aparecem; as disciplinas viram etiquetas compactas.
- Saiu o selo "optativa" do mural.
- "Demais optativas" mostra 8 por vez, com "Ver mais".

## 2.16.1 — mural e desempenho mais limpos
- Mural sem caixa própria; o período usa o mesmo seletor das lacunas da frase,
  e a turma (quando há mais de uma) também.
- TCC I e II entram no plano como "sem horário fixo", fora da grade do mural.
- Optativas com turma no período ficam num grupo à parte, no topo.
- Desempenho: radar só com os nomes das áreas; ao lado, as áreas com barra e
  média, e as notas de cada disciplina dentro da própria área (editáveis).
- "Contar as matriculadas" virou uma chave liga/desliga.
- Saiu a seção final de "O que posso cursar" (a linha do tempo já mostra as
  liberadas).

## 2.16.0 — mural da matrícula e desempenho
- "O que posso cursar" ganhou um ciclo de toques: 1 toque marca como
  concluída, 2 toques põe a disciplina no mural do próximo semestre (azul),
  3 toques desmarca.
- Mural da matrícula: grade de dias × horários preenchida com as turmas
  escolhidas. O período sai da data (dez a fev → .1 do ano seguinte/atual;
  mar a jul → .2; ago a nov → .1 do ano seguinte) e pode ser trocado.
  Quando há mais de uma turma, dá para escolher; as liberadas que chocam com
  o mural ficam em vermelho, com o nome de quem atrapalha.
- "Baixar imagem do mural": PNG com a grade e a lista de turmas.
- Oferta de turmas em `public/planejamento.js` (2027.1 transcrita do SIGAA).
- Desempenho por área: gráfico radar de 0 a 10 (média pesada pela carga
  horária) em seis áreas, com a média geral tracejada e a MC do SIGAA.
  O histórico importado passa a ler a média de cada disciplina; se ela foi
  refeita, vale a tentativa mais recente. As notas podem ser editadas.
- Marcações, mural e notas ficam salvos só no navegador.

## 2.15.1
- Selo "optativa": trocado o âmbar pelo verde do site, só no contorno.

## 2.15.0
- Optativas identificadas nas cadeias: em "O que libera", "Pré-requisitos" e
  no painel de detalhes da grade completa, as optativas têm o selo
  "optativa" (âmbar, tracejado), inclusive quando são a disciplina escolhida.
- O resumo de "O que libera" diz quantas das liberadas são optativas
  (ex.: "libera 4 disciplinas (1 optativa)").
- O painel de detalhes da grade completa passou a listar também as optativas
  que a disciplina libera; clicar numa delas abre a lista de optativas.
- O seletor de disciplina das perguntas inclui as optativas no fim da lista
  (marcadas como optativa), então dá para ver os pré-requisitos delas.
- Texto: "disciplinas obrigatórias" no resumo de pré-requisitos virou
  "disciplinas exigidas", para não confundir com obrigatória × optativa.

## 2.14.0 — otimização
Lighthouse no celular: Desempenho 81 → 99, Acessibilidade 96 → 100,
SEO 91 → 100. CLS (página pulando ao carregar) 0,279 → 0; peso da primeira
visita 291 KB → ~80 KB.
- A página não pula mais ao carregar: o espaço dos contadores do cabeçalho,
  da barra de abas e da frase fica reservado, e o conteúdo ocupa ao menos a
  altura da tela (o rodapé começava no meio e era empurrado).
- Logotipo de 67 KB trocado por uma versão de 128 px (4 KB); favicons
  comprimidos (20 KB → 4 KB); removido o `favicon-180.png`, que não era usado.
- Servidor: respostas compactadas (`compression`; o JSON das opções cai de
  32 KB para 9 KB), as consultas de `/api/opcoes` vão juntas ao banco, e as
  leituras ficam 5 minutos em memória. `/api/opcoes` também fica 5 minutos
  no cache da Vercel. Depois de rodar um script no banco, as mudanças podem
  levar até 5 minutos para aparecer (ou aparecem na hora com um novo deploy).
- Com a tela inicial aberta, as animações de trás ficam paradas, e no
  celular ela não usa mais desfoque (já era opaca).
- Acessibilidade: contraste dos códigos das disciplinas e do verde de texto
  no tema claro; o nome lido pelo leitor de tela nos seletores da frase
  inclui o valor escolhido.
- SEO: descrição da página (meta description).

## 2.13.2
- Optativas: o rodapé diz o motivo do asterisco: "* criada depois do PPC:
  confira o pré-requisito no SIGAA".

## 2.13.1
- PWA: o app instalado se chama "Grades" e usa o símbolo da tela inicial
  (cartões ligados, fundo verde) como ícone, também no iPhone.

## 2.13.0
- PWA: o site pode ser instalado como app (Android, Chrome e Edge no
  computador, e iPhone pelo "Adicionar à Tela de Início"). Tem manifesto
  (`public/manifest.webmanifest`), ícones (`public/img/icone-*.png`) e
  service worker (`public/sw.js`). Sem internet, o app abre com os últimos
  dados vistos. A área /admin e os envios nunca passam pelo cache.
- Botão "Instalar o app" no rodapé, quando o navegador permite.
- Optativas: a nota do topo saiu; ficou só um rodapé curto,
  "* pré-requisito: confira no SIGAA", para as criadas depois do PPC.
- Ao lançar uma versão, troque também `VERSAO` em `public/sw.js` (junto com
  o `?v=` dos arquivos), senão o app instalado continua com a versão antiga.

## 2.12.2
- Tela inicial: o cartão do TADS (depois de escolher a UFRN) mostra o
  logotipo do curso no lugar da sigla.

## 2.12.1
- Tela inicial: o logotipo do TADS no topo deu lugar a um símbolo genérico de
  grade curricular (cartões ligados, como no mapa), e o cartão da UFRN passou
  a mostrar o logotipo da universidade (`public/img/ufrn-selo.png`).

## 2.12.0
- Tela inicial: na primeira visita, o site mostra as universidades
  cadastradas (por enquanto, UFRN) e depois os cursos (TADS). A escolha fica
  guardada no navegador; o logotipo e o link "trocar" no cabeçalho reabrem
  o menu.
- Botão "+" para pedir a página de outro curso ou universidade: o formulário
  pede universidade, curso, campus, links do PPC e da grade com
  pré-requisitos, nome e e-mail (obrigatório). Os pedidos aparecem no /admin
  como "Novo curso".
- Clicar em "créditos obrigatórios" no cabeçalho abre a grade completa.
- Banco: nova migração `sql/atualizacao_solicitacoes.sql`, que aceita o tipo
  NOVO_CURSO na tabela de sugestões.
- Política de Privacidade: inclui os pedidos de curso e a escolha guardada
  no navegador.

## 2.11.1
- Celular, aba de pré-requisitos: os pré-requisitos ficam em cima e a
  disciplina escolhida (verde) embaixo, na mesma ordem do desktop.
- Celular, grade completa: o cabeçalho de cada período tinha fundo e borda
  por cima dos fios e cortava o fluxo na passagem de um período para outro.

## 2.11.0
- Pré-requisitos das optativas, conforme a tabela de optativas do PPC
  (estrutura 03): 10 optativas têm pré-requisito e aparecem com "requer ..."
  na lista e como "Bloqueada" em "O que posso cursar" até ele ser marcado.
- As 11 optativas criadas depois do PPC ficam marcadas com * e a nota pede
  para conferir o pré-requisito no SIGAA.
- Banco: nova migração `sql/atualizacao_prerequisitos_optativas.sql` (pode
  rodar mais de uma vez; rode depois de `atualizacao_optativas.sql`).

## 2.10.0
- Painel de detalhes no desktop: deixou de ser uma coluna da altura da tela
  e virou um cartão compacto no canto de baixo (nome, créditos, horas e
  faltas). "Ver mais" abre o resto; o botão "Recolher" fica fixo no rodapé.
- O texto longo de instruções embaixo do mapa virou uma legenda curta acima
  dele: 1 clique o que libera (azul), 2 cliques pré-requisitos (verde),
  3 cliques solta.
- Optativas com pré-requisito cadastrado mostram "requer ..." na lista e
  aparecem como "Bloqueada" em "O que posso cursar" até o pré-requisito ser
  marcado. (Os pré-requisitos das optativas ainda precisam ser cadastrados.)

## 2.9.1
- Optativas na grade completa: viraram uma barra fechada embaixo do mapa
  ("Optativas · 240 h exigidas · 33 opções"); ao abrir, uma lista simples em
  colunas, com nome e carga horária, sem uma caixa para cada disciplina.
- O atalho "créditos optativos" do cabeçalho abre a barra e rola até ela,
  também quando a grade completa já está na tela.

## 2.9.0
- Optativas da grade TADS 2019 (33, conforme a lista do SIGAA):
  - Grade completa: seção "Optativas" embaixo do mapa, separada entre as do
    curso e as de outros departamentos, com a carga horária de cada uma.
  - O que posso cursar: as optativas podem ser marcadas (ou vêm do histórico
    importado) e um contador mostra quantas horas faltam para as 240 h.
  - Busca: a grade aparece como "TADS 2019 · optativa".
  - Clicar em "créditos optativos" no cabeçalho abre a grade nas optativas.
- Banco: nova migração `sql/atualizacao_optativas.sql` (pode rodar mais de uma
  vez). O nome das disciplinas passou de 60 para 100 caracteres.
- Os pré-requisitos das optativas não estão cadastrados (a lista do SIGAA não
  traz), por isso elas não aparecem como "Liberada" nem nas abas de
  pré-requisitos; a página avisa para conferir no SIGAA.

## 2.8.1
- Aba "Complementares" mais limpa: cada tipo de atividade virou um cartão que
  abre e fecha; atividades que só mudam pelo âmbito (local, nacional,
  internacional) ou pelo Qualis ficaram numa linha só, com os valores lado a
  lado (44 linhas viraram 33); textos mais curtos.
- A busca abre sozinha os cartões com resultado e, ao limpar, volta como estava.
- Clicar em "180 h complementares" no cabeçalho abre a aba.

## 2.8.0
- Nova aba "Complementares" (no celular, "Horas"): tabela das atividades que
  contam como horas complementares, separadas por tipo (Arts. 5º a 9º da
  Resolução nº 01/2019 do Colegiado, alterada pela nº 01/2021), com quanto cada
  uma vale e o limite no curso. Tem busca sem acentos e atalhos por tipo.
- Os dados ficam em `public/complementares.js` (sem mudança no banco).
- A barra inferior do celular passou a ter 7 botões; "Sugestões" virou "Sugerir".

## 2.7.2
- Correção: no desktop, clicar em Algoritmos e Programação (ou em outra
  disciplina que libera várias) fazia o fluxo recomeçar sem parar. O cartão
  "emissor" ganhava borda de 2 px, a linha crescia 4 px, os fios eram
  redesenhados e o fluxo reiniciava. A borda agora é desenhada por dentro,
  sem mudar o tamanho do cartão.
- Os SVGs dos fios recortam o próprio conteúdo, para o brilho não aumentar
  a área de rolagem.

## 2.7.1
- Correção: ao girar o celular e voltar para a vertical, a grade completa
  ficava miniaturizada (a página ficava mais larga que a tela e o navegador
  reduzia o zoom). O SVG dos fios agora é medido sem o tamanho antigo.
- Correção: no desktop, depois de vir de uma tela estreita, o mapa da grade
  ganhava uma barra de rolagem vertical sem necessidade (mesma causa).
- Os e-mails de contato (mrayronmatos01@gmail.com e heitorf777@gmail.com)
  ficam escritos nos Termos e na Política de Privacidade; a variável
  `CONTATO_EMAIL`, se definida, os substitui.

## 2.7.0
- Desempenho: o brilho dos fios animados deixou de usar `filter: drop-shadow`
  e passou a ser um halo (traço largo e translúcido por baixo). Num celular
  simulado, o fluxo de Algoritmos e Programação subiu de 12 a 20 para 60
  quadros por segundo, sem travadas.
- Os e-mails de contato dos Termos de Uso e da Política de Privacidade
  passaram a vir da variável `CONTATO_EMAIL`, para não serem apagados em
  atualizações dos arquivos da página.

## 2.6.0
- Celular: as abas viraram uma barra de navegação fixa no rodapé, com ícone
  e nome curto (Buscar, Requisitos, Libera, Grade, Cursar, Sugestões),
  sempre visível e sem precisar deslizar.
- Celular: os detalhes da disciplina na grade completa abrem como um cartão
  compacto acima da barra (nome, créditos, horas e faltas numa linha), com
  "Ver mais" para a ementa, os pré-requisitos e o que ela libera.

## 2.5.0
- Layout de celular (até 720 px) refeito para toque e uma mão:
  - cabeçalho compacto, com as cargas horárias numa linha deslizante e o
    seletor de tema só com ícones;
  - abas numa linha que desliza de lado;
  - lista de opções e painel de detalhes como folhas que sobem de baixo;
  - cadeias de pré-requisitos e de "O que libera" na vertical, com a
    disciplina escolhida no topo e o pulso descendo;
  - grade completa em blocos por período, com duas colunas de cartões e
    fios que passam pelo corredor central, sem cruzar outros cartões;
  - "O que posso cursar", resultados e área /admin em duas colunas ou
    com botões maiores.

## 2.4.0
- Área `/admin`, protegida por senha (variável `ADMIN_SENHA`), para ler as
  sugestões, filtrar por situação, marcar como lida, resolvida ou
  descartada, apagar e remover as que têm mais de 12 meses.
- Sessão em cookie assinado (HttpOnly, SameSite=Strict, 8 horas) e limite
  de 5 tentativas de senha a cada 15 minutos.
- Arquivos da página carregados com a versão no endereço, para o navegador
  não usar uma cópia antiga.

## 2.3.0
- Aba "Sugestões": formulário para enviar ideias ou avisar sobre erros nos
  dados, com nome e e-mail opcionais. As mensagens ficam na tabela
  `sugestao` do banco.
- Proteções no envio: validação no servidor, campo-isca contra robôs e
  limite de 5 envios a cada 10 minutos por endereço.
- Política de Privacidade e Termos de Uso atualizados para as sugestões.

## 2.2.0
- Grade completa: ao clicar numa disciplina, abre um painel com créditos,
  carga horária, limite de faltas, pré-requisitos, o que ela libera e a
  ementa (texto do PPC do TADS), exibida em badges, um por tópico.
- Cartões da grade mostram a carga horária e o limite de faltas.
- Aba Pré-requisitos: o pulso verde sai da disciplina escolhida e corre da
  direita para a esquerda, até a base da cadeia.
- Banco: coluna `ementa` na tabela `componente` e correção de Legislação e
  Ética em TI para 3 créditos (45 h), conforme o PPC e o SIGAA.
- Correção: o mapa antigo não é mais redesenhado depois de trocar de grade.

## 2.1.0
- Tema claro, escuro ou do sistema, com a escolha salva no navegador.
- Grade completa: segundo clique mostra o fluxo inverso (verde) até os
  pré-requisitos; o terceiro clique solta o fluxo.
- Cabeçalho exibe os créditos e as horas obrigatórias da grade.
- "O que libera" começa na grade mais recente (TADS 2019).
- Documentação de lançamento: licença proprietária, termos de uso,
  política de privacidade, avisos de terceiros, arquitetura, implantação
  e guia de registro do programa de computador pela AGIR/UFRN.
- Autoria: Ayron Matos e Heitor Felipe.

## 2.0.0
- Versão de produção somente com PostgreSQL (Supabase).
- Configuração por variáveis de ambiente (`.env`).
- Respostas atualizadas automaticamente, sem botão de envio.
- Publicação na Vercel e automação que mantém o banco ativo.

## 1.x (versão acadêmica)
- Mesma grade modelada em PostgreSQL, MongoDB e Neo4j, com comparação de
  resultados e de tempo de resposta entre os três bancos.
- Cadeia de pré-requisitos, fluxo de liberação e mapa por período.
- Importação do histórico do SIGAA em PDF.
