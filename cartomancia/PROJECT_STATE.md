# PROJECT_STATE — onde estamos

_Atualizado: 2026-12-06 · branch `claude/brave-mendel-1i8v1x` · PR rascunho #2_

## Escopo atual (decidido pela usuária em 2026-12-06, mensagem "PROJETO ARCANA")
App **exclusivo do Baralho de Maria Padilha (36 cartas)** para iPhone, uso profissional ao vivo. O escopo anterior
(Lenormand + Marselha + Os Mistérios) foi **substituído**: código, esquemas e fontes de Lenormand/Marselha removidos.
A lista e a numeração das 36 cartas vêm da usuária (`kb/mp/baralho.json`), **a conferir com as fotos do manual**.

## Decisões
- Arquitetura local-first: base JSON validada por zod + motor TypeScript puro, igual no navegador e no Node.
  Interface: React + TypeScript + Vite + Tailwind (sugestão da usuária; justificativa: ecossistema, componentes
  acessíveis, PWA madura com vite-plugin-pwa). IndexedDB para histórico, manual privado e fotos.
- Repositório público → manual da usuária só na camada privada (`private/`, importada no aparelho); o validador
  bloqueia `"natureza":"manual"` em `kb/`.
- Proveniência em cada interpretação: manual / fonte / tradição / sistema / pessoal + grau de sustentação documental.
  Expansões do sistema são permitidas e rotuladas (`sem-documentacao` + `base_em`).
- Escala: carta×posição×âmbito por composição (texto da carta no âmbito × função da posição adaptada); pares curados
  por prioridade + composição por regra rotulada; tríades por regras de padrão.

## Feito
- Reestruturação para o escopo ARCANA: esquemas `src/schema/mp/*` (base, carta, regras, devocional, manual, baralho),
  validador MP, `kb/mp/baralho.json` (36 cartas da usuária), `kb/mp/ambitos.json` (30 âmbitos com termos),
  `kb/mp/lexico-perguntas.json` (17 tipos, pessoas, períodos, 9 assuntos sensíveis, crise).
- Classificador de pergunta (`src/engine/classify.ts`): âmbito principal/secundário, tipo, natureza, pessoa, período,
  sensíveis, crise, evidências auditáveis.
- Scripts: validate, audit:sources, sources:md, cobertura (`docs/COBERTURA.md`).
- Agentes `.claude/agents/carto-*.md` e `CLAUDE.md`/`ROADMAP.md` reescritos para ARCANA.
- Testes: `npm run check` → typecheck ok, base valida (0 erros), 16 testes passando.

## Em andamento (agentes em segundo plano)
- Agente 1 (pesquisa MP): edição/autoria, métodos de 9 cartas, combinações, personagens, traição → `kb/sources/MP.json`,
  `research/maria-padilha/`.
- Agente 5 (espiritual): Maria Padilha nas tradições, orações/práticas documentadas → `kb/sources/ESP.json`,
  `research/espiritual/`, `kb/espiritual/`.
- Agente 6 (UX): `docs/design/` (fluxos, tokens).

## Cobertura real (ver `docs/COBERTURA.md`)
0/36 fichas · 30/30 âmbitos definidos · 0 métodos · 0 pares curados · 0 orações · 0 práticas · 0 frases.

## Rede (ambiente "desireeluo")
Liberados: pt/en/de/fr.wikipedia.org, www.gutenberg.org, gallica.bnf.fr, sacred-texts.com, clubedotaro.com.br,
marykgreer.com, www.scielo.br, bdtd.ibict.br, pantheon.ufrj.br, osmisterios.com.br, www.lojaosmisterios.com.br,
gratis.vidatarot.com.br, wopc.co.uk (+ archive.org, commons). gallica responde 403; clubedotaro não respondeu.

## Próximos passos exatos
1. Integrar os resultados dos agentes 1, 5 e 6; `npm run validate && npm run sources:md`; commit.
2. Conteúdo independente do manual: método matricial contextual avançado (30 adaptações), orações (16 categorias),
   práticas (12), frases (13 × 3 estilos).
3. Motor 3×3 (análises A–L, veredito, 15 blocos) + caso obrigatório do casamento.
4. Fichas das 36 cartas a partir da pesquisa + manual (quando as fotos chegarem).

## Pendências que dependem da usuária
- **Fotos do manual** da edição dela (identificação da edição, conferência dos 36 nomes, significados → camada privada).
- Aprovação para publicar a PWA (ex.: GitHub Pages) quando chegar a fase 14.
