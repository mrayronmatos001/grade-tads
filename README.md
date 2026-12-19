# Grade TADS

> **Software proprietário.** Copyright © 2026 Ayron Matos e Heitor Felipe.
> Todos os direitos reservados. É proibido copiar, modificar ou distribuir
> este código sem autorização escrita dos titulares. Veja [`LICENSE`](LICENSE).

**Autores:** Ayron Matos e Heitor Felipe, estudantes de Análise e
Desenvolvimento de Sistemas da UFRN.

Site para consultar a grade curricular do curso de Análise e Desenvolvimento
de Sistemas da UFRN (estruturas 2015 e 2019).

## Funcionalidades

- **Perguntas em forma de frase:** "O que preciso ter cursado para fazer *Projetos Aplicados I* na grade *TADS 2019*?"
- **Pré-requisitos:** uma aba com um seletor entre "Precisa antes" (a cadeia completa
  até a base, com conexões animadas) e "Libera depois" (as disciplinas que dependem da
  escolhida); trocar o modo mantém a disciplina.
- **Grade e horas:** mapa por período, com carga horária e limite de faltas em cada
  disciplina; passar o mouse mostra o que ela libera, o primeiro clique fixa esse
  fluxo (azul) e abre os detalhes com a ementa, e o segundo mostra os pré-requisitos (verde).
  Embaixo ficam as optativas e as horas complementares (o que conta e quanto vale, com busca).
- **O que posso cursar:** marcação das disciplinas concluídas ou importação do
  histórico do SIGAA em PDF, lido no próprio navegador; tocar no ponto de um período marca (ou desmarca) o período inteiro.
  Com o histórico importado, vale a regra da reprovação por nota: quem reprovou
  só por nota num pré-requisito (REP/REPN) pode cursá-lo de novo no mesmo
  semestre da disciplina que ele libera; ao escolher "Vou cursar" nela, a
  reprovada entra junto no mural. Reprovação com falta (REPF, REPMF, REPNF) não
  dá esse direito.
- **Conferência semanal com o SIGAA:** toda segunda, o servidor lê as páginas
  públicas do SIGAA (Consulta Pública de Turmas da EAJ e o Calendário
  Universitário em PDF), compara com os horários e datas do site e, se algo
  mudou, atualiza sozinho. Cada consulta fica registrada no painel `/admin`,
  que também tem o botão "Consultar agora".
- **Mural da matrícula:** um toque numa disciplina liberada a coloca no
  mural do próximo semestre (azul), e o segundo a marca como concluída. As turmas mostram os horários; as que chocam
  com o mural ficam em vermelho. O mural pode ser baixado como imagem.
- **Primeiros passos:** um broto no canto da tela cresce a cada missão feita e, no fim, vira a árvore do logotipo do TADS. As oito missões surgem uma de cada vez, com um ponto discreto mostrando onde tocar, e se completam sozinhas quando a pessoa faz a ação.
- **Desempenho por área:** gráfico radar de 0 a 10 com as notas do histórico
  (vale a tentativa mais recente de cada disciplina), editáveis na página.
- **Cabeçalho com cargas horárias** obrigatórias, optativas e complementares.
- **Sugestões:** formulário para enviar ideias ou avisar sobre erros, guardado no banco,
  com a área **`/admin`** (protegida por senha) para ler e organizar as mensagens.
- **Tema claro, escuro ou do sistema.**

## Tecnologias

Node.js e Express no servidor, PostgreSQL (Supabase) como banco, HTML, CSS e
JavaScript puros na página. Hospedagem na Vercel.

## Começando

```
cp .env.example .env    # preencha a conexão com o banco
npm install
npm start
```

Para criar o banco, rode `sql/banco_completo.sql` no PostgreSQL.

## Documentação

| Documento | Conteúdo |
|---|---|
| [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md) | Componentes, API e modelo de dados |
| [`docs/IMPLANTACAO.md`](docs/IMPLANTACAO.md) | Variáveis de ambiente, Supabase, Vercel e checklist de lançamento |
| [`docs/REGISTRO_SOFTWARE.md`](docs/REGISTRO_SOFTWARE.md) | Registro do programa de computador pela AGIR/UFRN |
| [`CHANGELOG.md`](CHANGELOG.md) | Histórico de versões |
| [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) | Licenças de componentes de terceiros |
| `public/termos.html` | Termos de uso (publicados no site) |
| `public/privacidade.html` | Política de privacidade (publicada no site) |

## Aviso

Projeto independente, sem vínculo oficial com a UFRN. As informações
curriculares são apenas informativas e não substituem o SIGAA nem a
orientação da coordenação do curso.
