# CLAUDE.md — Cartomancia (Maria Padilha · Lenormand/Baralho Cigano · Tarô de Marselha)

Ferramenta de trabalho **local-first** de uma cartomante: registra tiragens físicas e digitais, interpreta com um
motor próprio (sem API paga), consulta enciclopédia, combinações, tiragens, orações e tradições. PWA offline.
Prioridade da usuária: **Baralho de Maria Padilha, edição Os Mistérios (36 cartas)**; depois Lenormand (36) e
Marselha (78 completas).

Ao iniciar uma sessão: leia `PROJECT_STATE.md` (onde paramos) e `ROADMAP.md` (critérios de aceite).

## Regras inegociáveis

1. **Nada inventado.** Todo texto afirmativo da base tem `fontes` → `kb/sources/<PREFIXO>.json`. Sem fonte, o campo
   não existe e o caminho vai para `lacunas[]`. Fontes que discordam vão para `divergencias[]`. O motor não usa campo ausente.
2. **Honestidade sobre a consulta.** `acesso` da fonte diz se foi lida inteira, em parte, só pelo trecho da busca ou
   citada por terceiros. Informação vista só em trecho de busca tem peso menor (preferir confirmar).
3. **Direitos autorais.** Domínio público: pode citar e traduzir (tradução marcada `traducao_por: "projeto"`).
   Obra protegida: paráfrase curta com citação; citação literal ≤ 40 palavras (o validador bloqueia acima disso).
4. **Livreto de Maria Padilha (Os Mistérios) é protegido.** O conteúdo dele entra só pela camada pessoal
   "Meus significados", digitada pela usuária, guardada no navegador e em `private/` (fora do git). Nunca commitar.
5. **Respeito religioso e cultural.** Umbanda, Quimbanda, Candomblé e povos romani são tratados de forma descritiva,
   com fonte, sem caricatura e sem prescrever ritual sem fonte. "Cigano" no nome do baralho é uso editorial
   brasileiro, não origem romani — dizer isso quando relevante, com fonte.
6. **Avisos.** A leitura não substitui orientação médica, jurídica, financeira ou psicológica. Pergunta com sinal de
   crise (léxico `alerta_crise`) → mostrar CVV 188 antes de qualquer leitura.
7. **Processamento local.** Nenhuma chamada a API paga em tempo de uso. Rede só para pesquisa durante o desenvolvimento.

## Mapa

```
kb/                     base de conhecimento (JSON validado por src/schema/*)
  sources/<P>.json      fontes por prefixo: GER, MP, LEN, MAR, ESP (um arquivo por frente → agentes em paralelo)
  decks/<deck>/         deck.json, cards.json, combinations.json, techniques.json
  spreads/<id>.json     tiragens declarativas (origem "fonte")
  espiritual/*.json     orações, rituais, tradições
  lexico/temas.json     pergunta → tema (ferramenta de software, sem fonte)
research/<frente>/      notas de pesquisa (afirmação → [ID@local]) + search-log.md
research/LACUNAS.md     gerado
src/schema/             contratos zod (comum, fonte, carta, baralho, tiragem, combinacao, espiritual, usuario, lexico)
src/kb/                 validar.ts (Node+navegador), disco.ts (Node)
src/engine/             motor (fase 4)   src/cli/ CLI   src/app/ PWA (fase 7)
scripts/                validate-kb, gen-sources-md, gen-lacunas
tests/                  vitest
private/                fora do git (livreto, backups)
```

## Comandos

```
npm run check           typecheck + validação da base + testes   ← rodar antes de todo commit
npm run validate        valida kb/ (erros quebram)
npm run audit:sources   validação estrita (completude também quebra)
npm run sources:md      regenera SOURCES.md
npm run lacunas         regenera research/LACUNAS.md
npm test
```

## Protocolo de pesquisa (agentes 1 e 5, e qualquer busca)

- Antes de buscar: `grep -ri "<termo>" research/*/search-log.md` — não repetir busca já feita.
- Toda busca/URL vai para `research/<frente>/search-log.md`: data, consulta ou URL, resultado útil (sim/não), ids gerados.
- Fonte nova → `kb/sources/<PREFIXO>.json` com o próximo número livre do prefixo da frente. Antes, conferir se a URL
  já existe em outro arquivo de fontes (reutilizar o id existente).
- Nota de pesquisa: uma afirmação por linha, terminando com a citação `[LEN-003@p.12]`. Divergência entre fontes é
  registrada explicitamente. Lacuna é escrita como lacuna.
- Rede: busca web funciona; leitura de páginas só nos hosts liberados do ambiente (ver `PROJECT_STATE.md`). Host bloqueado
  → registrar no log e seguir; não substituir por suposição.

## Agentes

Definições em `/.claude/agents/carto-*.md` (raiz do repositório). Se o tipo do agente não estiver carregado na sessão,
use o agente genérico com: "Leia `.claude/agents/carto-X.md` e siga esse papel. Tarefa: …". Passe caminhos de arquivo,
não conteúdo colado.

1 `carto-pesquisa` · 2 `carto-enciclopedia` · 3 `carto-combinacoes` · 4 `carto-motor` · 5 `carto-espiritual` ·
6 `carto-ux` · 7 `carto-dev` · 8 `carto-qa`

## Fim de cada fase

1. `npm run check` verde (e `npm run sources:md && npm run lacunas` se a base mudou).
2. Atualizar `PROJECT_STATE.md` (feito, testes, decisões, próximos passos exatos) e marcar o `ROADMAP.md`.
3. Commit na branch `claude/brave-mendel-1i8v1x` e push; o PR em rascunho acompanha.
