# PROJECT_STATE — onde estamos

_Atualizado: 2026-12-06 · branch `claude/brave-mendel-1i8v1x`_

## Fase atual
**Fase 0 concluída → próxima: Fase 1 (pesquisa documental).**

## Decisões tomadas com a usuária (2026-12-06)
- Usuária: **cartomante**; o app é ferramenta de trabalho (tiragens físicas e digitais, consulentes, histórico).
- Baralhos: **Maria Padilha (edição Os Mistérios, 36 cartas) é a prioridade**; também Lenormand/Baralho Cigano (36)
  e **Tarô de Marselha com as 78 cartas** já na primeira rodada.
- A usuária **tem o livreto** da edição Os Mistérios → camada "Meus significados" digitada por ela; fica local
  (navegador + `private/`), nunca no git. Não forneceu outro material: o resto vem de pesquisa pública.
- Arquitetura local-first sem servidor; TypeScript + zod + Vitest; PWA com Vite + Preact (fase 7).

## Feito
- Fase 0: estrutura, esquemas zod, validador (`src/kb/validar.ts`), scripts, léxico de temas com alerta de crise,
  arquivos de contexto, 8 agentes em `/.claude/agents/carto-*.md`, ponteiro `CLAUDE.md` na raiz.
- Testes: `npm run check` → typecheck ok, base vazia valida, 13 testes passando.

## Rede (ambiente "desireeluo")
Liberados para pesquisa (2026-12-06): pt/en/de/fr.wikipedia.org, www.gutenberg.org, gallica.bnf.fr,
www.sacred-texts.com, sacred-texts.com, clubedotaro.com.br, www.clubedotaro.com.br, marykgreer.com, www.scielo.br,
bdtd.ibict.br, pantheon.ufrj.br, osmisterios.com.br, www.lojaosmisterios.com.br, gratis.vidatarot.com.br,
wopc.co.uk, www.wopc.co.uk (além de archive.org e commons/upload.wikimedia.org, já liberados).
Observado: gallica.bnf.fr responde 403 a acesso automatizado; clubedotaro.com.br não respondeu (DNS/reset) — tentar
de novo ou registrar como bloqueado. Busca web (WebSearch) funciona sempre.

## Próximos passos exatos
1. Fase 1: rodar `carto-pesquisa` em 3 frentes paralelas (MP, LEN, MAR) + `carto-espiritual` (ESP); cada uma grava
   fontes em `kb/sources/<P>.json`, notas em `research/<frente>/` e o search-log.
2. Validar (`npm run validate`), gerar `SOURCES.md`, revisar lacunas, commit.
3. Fase 2: enciclopédia por baralho.

## Pendências que dependem da usuária
- Digitar os significados do livreto Os Mistérios na tela "Meus significados" (a partir da fase 7) — ou enviar fotos
  do livreto para transcrição em `private/` (fora do git).
