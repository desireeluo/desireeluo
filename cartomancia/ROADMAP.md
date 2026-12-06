# ROADMAP

Ordem definida com a usuária: base de conhecimento e motor antes da interface. Cada fase termina com
`npm run check` verde, `PROJECT_STATE.md` atualizado, commit e push.

## Fase 0 — Fundação
- [x] Pasta `cartomancia/`, `package.json`, TypeScript, Vitest, zod
- [x] Esquemas: fonte, carta, baralho, tiragem, combinação/técnica, espiritual, camada pessoal, léxico
- [x] Validador da base (esquema, referências de fonte, duplicatas, citação longa de obra protegida, modo estrito)
- [x] Scripts: validate, audit:sources, sources:md, lacunas
- [x] CLAUDE.md, PROJECT_STATE.md, ROADMAP.md, SOURCES.md; ponteiro CLAUDE.md na raiz
- [x] 8 agentes em `.claude/agents/carto-*.md`
- [x] Liberação de rede para sites de pesquisa
**Aceite:** testes de esquema passam; base vazia valida sem erro.

## Fase 1 — Pesquisa documental (agentes 1 e 5)
- [ ] Maria Padilha (Os Mistérios): edição, numeração e nomes das 36 cartas, método de leitura publicado, história
      documentada (María de Padilla → Inquisição → Umbanda/Quimbanda; estudos acadêmicos)
- [ ] Lenormand/Baralho Cigano: origem (Hechtel c.1799), folheto "Philippe Lenormand", cartas-naipe, nomes brasileiros,
      técnicas (pares, Mesa Real, casas, perto/longe, cavalo, espelho), tiragens brasileiras, nota sobre "cigano"
- [ ] Marselha: história e as 78 cartas a partir de fontes em domínio público (Mathers 1888, Papus, Wirth…) e estudos
- [ ] Espiritual: Maria Padilha/Pombagira, Santa Sara Kali, tradição cigana no Brasil, orações com situação de autoria
**Aceite:** `npm run validate` sem erros; toda fonte com referência, nota A/B/C, licença e modo de consulta;
search-logs preenchidos; lacunas registradas.

## Fase 2 — Enciclopédia (agente 2)
- [ ] `kb/decks/lenormand/cards.json` — 36 cartas
- [ ] `kb/decks/marselha/cards.json` — 78 cartas
- [ ] `kb/decks/maria-padilha/cards.json` — 36 cartas (nomes/números com fonte; significados pela camada pessoal)
**Aceite:** contagens 36/78/36 no modo estrito; zero referência quebrada; LACUNAS.md atualizado.

## Fase 3 — Combinações, tiragens e técnicas (agente 3)
- [ ] Tiragens com fonte por baralho (linha de 3/5, quadrado 3×3, Mesa Real 4×9 e 4×8+4, cruz/tiragens do Marselha…)
- [ ] Regra de pares do Lenormand e combinações atestadas
- [ ] Técnicas da Mesa Real com parâmetros citados
**Aceite:** geometria validada; toda regra usada pelo motor tem fonte.

## Fase 4 — Motor interpretativo (agente 4)
- [ ] RNG (crypto + semente), sorteio, layout e geometria
- [ ] Fatos interpretativos + gramáticas (lenormand, marselha, maria-padilha)
- [ ] Composição pt-BR com rastreabilidade por frase; precedência Meus significados > base > regra
- [ ] Classificação da pergunta (léxico) e alerta de crise
- [ ] CLI `npm run leitura`
**Aceite:** testes unitários, de propriedade e golden; leitura de ponta a ponta para os 3 baralhos.

## Fase 5 — Orações, rituais e tradições (agente 5)
- [ ] `kb/espiritual/*.json` com situação de autoria; texto integral só em domínio público/tradicional com fonte
**Aceite:** validador sem erro (inclui bloqueio de texto integral apoiado em fonte protegida).

## Fase 6 — UX/UI (agente 6)
- [ ] Fluxos, wireframes, tokens, acessibilidade em `docs/design/`

## Fase 7 — PWA (agente 7)
- [ ] Vite + Preact, offline, IndexedDB, backup JSON, editor Meus significados/Minhas tiragens, consulentes e histórico
**Aceite:** build; Playwright e2e (leitura completa, offline, persistência, import/export); axe sem violações graves.

## Fase 8 — Auditoria (agente 8)
- [ ] `docs/AUDITORIA.md` independente + correções

## Backlog (depois do MVP)
- Imagens históricas em domínio público (Marselha Conver/Dodal; Lenormand antigo) com atribuição
- Sincronização opcional entre aparelhos (sem servidor pago)
- Estatísticas pessoais de tiragens
