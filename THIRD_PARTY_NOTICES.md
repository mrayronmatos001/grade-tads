# Avisos de componentes de terceiros

A Grade TADS é um software proprietário (veja `LICENSE`), mas utiliza
componentes de terceiros distribuídos sob licenças permissivas. Esses
componentes continuam sujeitos às suas próprias licenças, cujos textos
completos acompanham cada pacote (em `node_modules/<pacote>/LICENSE`).

## Bibliotecas usadas no servidor

Instaladas pelo npm a partir do `package.json`:

| Pacote | Licença |
|---|---|
| `accepts@1.3.8` | MIT |
| `array-flatten@1.1.1` | MIT |
| `body-parser@1.20.9` | MIT |
| `bytes@3.1.2` | MIT |
| `call-bind-apply-helpers@1.0.2` | MIT |
| `call-bound@1.0.4` | MIT |
| `compressible@2.0.18` | MIT |
| `compression@1.7.5` | MIT |
| `content-disposition@0.5.4` | MIT |
| `content-type@1.0.5` | MIT |
| `cookie-signature@1.0.7` | MIT |
| `cookie@0.7.2` | MIT |
| `debug@2.6.9` | MIT |
| `depd@2.0.0` | MIT |
| `destroy@1.2.0` | MIT |
| `dunder-proto@1.0.1` | MIT |
| `ee-first@1.1.1` | MIT |
| `encodeurl@2.0.1` | MIT |
| `es-define-property@1.0.1` | MIT |
| `es-errors@1.3.0` | MIT |
| `es-object-atoms@1.1.2` | MIT |
| `escape-html@1.0.3` | MIT |
| `etag@1.8.1` | MIT |
| `express@4.22.3` | MIT |
| `finalhandler@1.3.2` | MIT |
| `forwarded@0.2.0` | MIT |
| `fresh@0.5.2` | MIT |
| `function-bind@1.1.2` | MIT |
| `get-intrinsic@1.3.0` | MIT |
| `get-proto@1.0.1` | MIT |
| `gopd@1.2.0` | MIT |
| `has-symbols@1.1.0` | MIT |
| `hasown@2.0.4` | MIT |
| `http-errors@2.0.1` | MIT |
| `iconv-lite@0.4.24` | MIT |
| `inherits@2.0.4` | ISC |
| `ipaddr.js@1.9.1` | MIT |
| `math-intrinsics@1.1.0` | MIT |
| `media-typer@0.3.0` | MIT |
| `merge-descriptors@1.0.3` | MIT |
| `methods@1.1.2` | MIT |
| `mime-db@1.52.0` | MIT |
| `mime-types@2.1.35` | MIT |
| `mime@1.6.0` | MIT |
| `ms@2.0.0` | MIT |
| `ms@2.1.3` | MIT |
| `negotiator@0.6.3` | MIT |
| `negotiator@0.6.4` | MIT |
| `object-inspect@1.13.4` | MIT |
| `on-finished@2.4.2` | MIT |
| `on-headers@1.0.2` | MIT |
| `parseurl@1.3.3` | MIT |
| `path-to-regexp@0.1.13` | MIT |
| `pg-cloudflare@1.4.1` | MIT |
| `pg-connection-string@2.14.1` | MIT |
| `pg-int8@1.0.1` | ISC |
| `pg-pool@3.14.0` | MIT |
| `pg-protocol@1.16.1` | MIT |
| `pg-types@2.2.0` | MIT |
| `pdfjs-dist@4.10.38` (leitura do PDF do Calendário Universitário no servidor) | Apache-2.0 |
| `@napi-rs/canvas` (dependência opcional do `pdfjs-dist`) | MIT |
| `playwright-core@1.49.1` (só no robô do SIGAA, `robo-sigaa/`, que roda no computador do administrador) | Apache-2.0 |
| `pg@8.23.1` | MIT |
| `pgpass@1.0.5` | MIT |
| `postgres-array@2.0.0` | MIT |
| `postgres-bytea@1.0.1` | MIT |
| `postgres-date@1.0.7` | MIT |
| `postgres-interval@1.2.0` | MIT |
| `proxy-addr@2.0.8` | MIT |
| `qs@6.16.2` | BSD-3-Clause |
| `range-parser@1.2.1` | MIT |
| `raw-body@2.5.3` | MIT |
| `safe-buffer@5.2.1` | MIT |
| `safer-buffer@2.1.2` | MIT |
| `send@0.19.2` | MIT |
| `serve-static@1.16.3` | MIT |
| `setprototypeof@1.2.0` | ISC |
| `side-channel-list@1.0.1` | MIT |
| `side-channel-map@1.0.1` | MIT |
| `side-channel-weakmap@1.0.2` | MIT |
| `side-channel@1.1.1` | MIT |
| `split2@4.2.0` | ISC |
| `statuses@2.0.2` | MIT |
| `toidentifier@1.0.1` | MIT |
| `type-is@1.6.18` | MIT |
| `unpipe@1.0.0` | MIT |
| `utils-merge@1.0.1` | MIT |
| `vary@1.1.2` | MIT |
| `xtend@4.0.2` | MIT |

As licenças MIT, ISC e BSD-3-Clause permitem uso em software proprietário,
desde que os avisos de copyright e as licenças sejam preservados.

## Recursos carregados no navegador

| Recurso | Origem | Licença |
|---|---|---|
| pdf.js 3.11.174 (Mozilla) | cdnjs.cloudflare.com | Apache License 2.0 |
| Fonte Sora | Google Fonts | SIL Open Font License 1.1 |
| Fonte Figtree | Google Fonts | SIL Open Font License 1.1 |
| Fonte JetBrains Mono | Google Fonts | SIL Open Font License 1.1 |

## Marcas e dados de terceiros

- **Logotipo do TADS/UFRN:** pertence à Universidade Federal do Rio Grande
  do Norte (UFRN). Seu uso neste projeto não implica endosso, parceria ou
  vínculo oficial com a UFRN. Para uso comercial, é necessária autorização
  da instituição.
- **Dados curriculares** (disciplinas, créditos, períodos, pré-requisitos e
  ementas): baseados nas estruturas curriculares públicas e no Projeto
  Pedagógico do Curso (PPC) de Análise e Desenvolvimento de Sistemas da UFRN.
  As ementas são reproduzidas do PPC para fins informativos.

## Banner do desempenho (servidor)

| Componente | Licença |
|---|---|
| `@vercel/og@0.6.8` (inclui satori, resvg e yoga) | MPL-2.0 (componentes internos: MIT/MPL-2.0) |
| Fonte Sora (`fonts/sora-latin-800-normal.woff`, via @fontsource) | SIL Open Font License 1.1 |
| Fonte Figtree (`fonts/figtree-latin-*-normal.woff`, via @fontsource) | SIL Open Font License 1.1 |

As fontes são usadas sem modificação, só para desenhar a imagem do banner.

