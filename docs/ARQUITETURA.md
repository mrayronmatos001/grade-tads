# Arquitetura

## Visão geral

```
Navegador (public/)  ──HTTP──▶  Servidor Express (server.js)  ──SQL──▶  PostgreSQL (Supabase)
   HTML, CSS, JS                   API em /api/*                        tabelas da grade
   leitura do PDF do histórico      consultas.js + db.js
```

- **Página (`public/`):** HTML, CSS e JavaScript puros, sem framework. Monta a
  pergunta como uma frase com lacunas, desenha as respostas (cadeias, fluxos e
  mapa por período) e lê o PDF do histórico do SIGAA no próprio navegador.
- **Servidor (`server.js`):** Express. Entrega a página e expõe a API. Na
  Vercel, o app é exportado e roda como função; localmente, abre a porta 3000.
- **Banco:** PostgreSQL. Em produção, no Supabase, acessado pelo
  *Transaction pooler*.

## API

| Rota | Método | Retorno |
|---|---|---|
| `/api/consultas` | GET | Perguntas disponíveis e seus campos |
| `/api/opcoes` | GET | Grades, disciplinas (com período e pré-requisitos) e cargas horárias |
| `/api/consulta` | POST | Resposta de uma pergunta: `{ tipo, parametros }` → `{ dados }` |
| `/api/status` | GET | `{ ok: true }` se o banco responde |
| `/api/sugestoes` | POST | Grava uma sugestão: `{ tipo, mensagem, nome?, email? }` |
| `/api/solicitacoes` | POST | Pedido de página de outro curso: `{ universidade, curso, campus?, linkPpc?, linkGrade?, nome?, email, observacao? }` (grava como sugestão do tipo NOVO_CURSO) |
| `/api/admin/sessao` | GET | Diz se a área admin está ativa e se há sessão |
| `/api/admin/login` | POST | Entra com `{ senha }` e recebe o cookie de sessão |
| `/api/admin/logout` | POST | Encerra a sessão |
| `/api/admin/sugestoes` | GET | Lista as sugestões (filtro `?status=`) e a contagem por situação |
| `/api/admin/sugestoes/:id` | PATCH / DELETE | Muda a situação `{ status }` ou apaga |
| `/api/admin/limpeza` | POST | Apaga as sugestões com mais de 12 meses |
| `/api/admin/sigaa` | GET | Registro das últimas consultas ao SIGAA e as atualizações em uso |
| `/api/admin/sigaa/consultar` | POST | Roda a conferência com o SIGAA na hora (botão "Consultar agora") |
| `/api/planejamento` | GET | Horários das turmas e datas do calendário atualizados pela conferência (o navegador junta com `public/planejamento.js`) |
| `/api/cron/sigaa` | GET | Conferência semanal, chamada pela Vercel (`vercel.json`, segunda 7h). Com `CRON_SECRET`, só a Vercel chama; sem ele, só roda se a última consulta tiver mais de 6 h |

As rotas `/api/admin/*` (exceto sessão e login) exigem um cookie de sessão
assinado com HMAC a partir da `ADMIN_SENHA`. Trocar a senha encerra todas as
sessões. O cookie é HttpOnly e SameSite=Strict e vale 8 horas.

Todas as consultas usam parâmetros (`$1`, `$2`…), nunca concatenação de texto,
o que protege contra injeção de SQL.

## Modelo de dados

![Modelo relacional](img/modelo-relacional.jpg)

| Tabela | Conteúdo |
|---|---|
| `curso` | Curso (código, nome, sigla, instituição): TADS e BTI |
| `estrutura_curricular` | Cada grade (2015, 2019): ano, créditos optativos, horas complementares |
| `componente` | Catálogo único de disciplinas (código, nome, créditos, **ementa**) |
| `componente_da_estrutura_curricular` | Quais disciplinas estão em cada grade, com natureza e **período** |
| `grupo_de_prerequisito` | Exigências de uma disciplina numa grade |
| `item_do_grupo_de_prerequisito` | Alternativas de cada exigência |
| `sugestao` | Mensagens enviadas pela aba Sugestões (tipo, texto, nome e e-mail opcionais, status) |

**Regra dos pré-requisitos:** grupos diferentes da mesma disciplina valem como
**E**; itens dentro do mesmo grupo valem como **OU**. Exemplo: Arquitetura de
Software exige *um* grupo com três itens (basta uma das três disciplinas).

**Carga horária e faltas:** não ficam no banco, são calculadas a partir dos
créditos. Na UFRN, 1 crédito equivale a 15 h, as aulas têm 50 minutos e a
presença mínima é de 75%. Assim, o limite de faltas é `horas × 0,3`
(arredondado para baixo): 30 h → 9, 45 h → 13, 60 h → 18, 90 h → 27.

**Ementas:** vêm do Projeto Pedagógico do Curso (PPC) do TADS, estrutura
2019, com as alterações aprovadas depois (curricularização da extensão e a
nova ementa de Fundamentos da Computação). Disciplinas só da estrutura 2015
que não constam no PPC ficam sem ementa.

A coluna `periodo` foi acrescentada depois do diagrama acima, na tabela
`componente_da_estrutura_curricular`, porque a mesma disciplina pode estar em
períodos diferentes em cada grade.

**Segurança no Supabase:** todas as tabelas têm RLS ativado e nenhuma política,
então a API pública do Supabase não lê nem altera os dados. O servidor acessa o
banco diretamente com o usuário do PostgreSQL.

## Arquivos

| Arquivo | Função |
|---|---|
| `server.js` | Rotas da API e entrega da página |
| `consultas.js` | Consultas SQL e formatação das respostas |
| `banner.js` | Desenha o banner do desempenho (1200×627) para a capa do link no LinkedIn (`/d` e `/api/banner.png`), com as fontes de `fonts/` |
| `cursos.js` | Põe no banco, na primeira leitura de cada instância, as grades de outros cursos que ainda faltam (hoje, o BTI noturno, com `sql/curso_bti_noturno.sql`). O script só insere se a estrutura não existir e trava para duas instâncias não inserirem juntas |
| `sigaa.js` | Conferência semanal (turmas do TADS) com o SIGAA. Se a pasta do Drive do robô tiver a Lista de Solicitações e o Calendário Acadêmico (área do aluno), usa essas páginas, que trazem horário, vagas e todas as datas. Sem elas, usa as páginas públicas: lê a Consulta Pública de Turmas da EAJ e o PDF do Calendário Universitário, compara com o que o site usa e, quando a leitura é confiável (pelo menos 5 turmas do curso, datas válidas) e algo mudou, grava a atualização em `sigaa_dados`; cada consulta fica em `sigaa_consulta`. Se a leitura falhar, nada muda |
| `anexos.js` | Anexos do pedido de outro curso (logo, calendário acadêmico, consulta de turmas): confere o tipo pelo conteúdo do arquivo, guarda na tabela `sugestao_arquivo` (apagados junto com o pedido) e entrega só ao `/admin`, sem executar nada na origem do site |
| `drive.js` | Lê a pasta do Google Drive do robô do SIGAA com uma conta de serviço (só leitura; token pedido com JWT assinado pelo `crypto` do Node, sem pacote extra) |
| `robo-sigaa/` | Robô que roda no computador do administrador (não vai para a Vercel): entra no SIGAA, salva a Lista de Solicitações e o Calendário Acadêmico (só as tabelas) na pasta do Drive. Veja `robo-sigaa/LEIA-ME.md` |
| `vercel.json` | Agenda a conferência com o SIGAA (toda segunda, 10h UTC = 7h em Natal) |
| `sql/atualizacao_sigaa.sql` | Atualização de um banco existente: tabelas da conferência com o SIGAA (o servidor também cria sozinho) |
| `uso.js` | Contagem de uso anônima (`POST /api/uso`): soma por dia, hora, evento e tipo de aparelho na tabela `uso_contagem` (criada sozinha se faltar); resumo para o painel do admin |
| `public/balao.js` | Balão de dica no visual do site para `title`/`data-dica` (página principal e admin) |
| `public/navegacao.js` | Conta, de forma anônima, onde clicam (`clique:aba|zona|alvo`), o caminho entre abas e onde saem; envia em lote para `/api/uso` |
| `db.js` | Pool de conexões com o PostgreSQL |
| `admin.js` | Login e rotas da área `/admin` |
| `public/admin/` | Página da área administrativa |
| `config.js` | Leitura das variáveis de ambiente (`.env`) |
| `sql/banco_completo.sql` | Criação e carga completa do banco |
| `sql/atualizacao_sugestoes.sql` | Atualização de um banco existente: tabela de sugestões |
| `sql/atualizacao_ementas.sql` | Atualização de um banco existente: ementas e correção de créditos |
| `sql/atualizacao_ementas_optativas.sql` | Atualização de um banco existente: ementas das optativas (fichas do PPC) |
| `ementas_optativas.json` | As mesmas ementas das optativas; o servidor usa enquanto o banco não tiver o texto (o banco vale quando tiver) |
| `sql/atualizacao_optativas.sql` | Atualização de um banco existente: optativas da grade TADS 2019 |
| `sql/atualizacao_prerequisitos_optativas.sql` | Atualização de um banco existente: pré-requisitos das optativas (PPC) |
| `sql/atualizacao_solicitacoes.sql` | Atualização de um banco existente: aceita pedidos de novo curso (tipo NOVO_CURSO) |
| `public/curso.js` | Catálogo de cursos da tela inicial e o curso escolhido (carrega antes dos outros scripts). Separa por curso o que fica salvo no navegador |
| `public/index.html`, `app.js`, `style.css` | A página |
| `public/complementares.js` | Tabela das atividades complementares (resolução do colegiado). Para atualizar, edite este arquivo |
| `public/planejamento.js` | Por curso (`POR_CURSO`): oferta de turmas por semestre (código de horário do SIGAA e vagas) e áreas das disciplinas do gráfico de desempenho. Para um semestre novo, acrescente uma chave em `OFERTAS`. A conferência semanal com o SIGAA atualiza horários e datas pelo banco, por cima deste arquivo |
| `public/missoes.js` | Primeiros passos: um broto no canto da tela cresce a cada missão e vira a árvore do logotipo (`img/arvore-tads.png`) no fim; as oito missões (pré-requisitos, o que libera, ementa, optativas, horas complementares, marcar cursadas, planejar, baixar o mural) surgem uma de cada vez num cartão, com um ponto discreto onde tocar, e se completam sozinhas quando a pessoa faz a ação; progresso em `localStorage` (`grade_missoes`), cada missão feita conta `acao:missao_<id>` |
| `public/plano.js` | Mural da matrícula (encaixe de turmas, choques, imagem PNG) e gráfico de desempenho por área |
| `public/sw.js`, `public/manifest.webmanifest` | PWA: service worker (cache e modo offline) e manifesto do app. A constante `VERSAO` do `sw.js` deve acompanhar o `?v=` dos arquivos |
| `public/termos.html`, `privacidade.html` | Termos de uso e política de privacidade |
| `.github/workflows/manter-ativo.yml` | Acesso periódico que evita a pausa do Supabase gratuito |
