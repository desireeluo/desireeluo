# CLAUDE.md — ARCANA · Os Segredos de Padilha

App **exclusivo do Baralho de Maria Padilha (36 cartas)**, instalável no iPhone (Safari → Adicionar à Tela de
Início), usado pela cartomante em consultas ao vivo. Motor divinatório **local** (sem API paga por consulta), base de
conhecimento pesquisada e rastreável, Modo Live, orações, práticas seguras, estudo e histórico.

Ao iniciar uma sessão: leia `PROJECT_STATE.md` (onde paramos) e `ROADMAP.md` (fases e critérios de aceite).

## Regras inegociáveis

1. **Nada inventado como se fosse documentado.** Toda interpretação declara a `natureza`:
   `manual` (só na camada privada) · `fonte` · `tradicao` (com escola) · `sistema` (expansão autoral, `sustentacao:
   "sem-documentacao"` + `base_em`) · `pessoal` (nota da cartomante). `fonte`/`tradicao` exigem `fontes` →
   `kb/sources/<P>.json`. O grau de sustentação mede documentação, **nunca probabilidade**.
2. **Não inventar autores, fontes, tradições, orações ou referências.** `acesso` da fonte diz se foi lida inteira, em
   parte, só pelo trecho de busca ou por terceiros. Sem acesso → dizer; nunca simular pesquisa.
3. **O manual da usuária é protegido e é a referência principal.** Repositório público: o manual entra só pela camada
   privada (`private/manual-mp.json`, fora do git, importada no aparelho). O validador recusa `"natureza":"manual"` em
   `kb/`. Fonte externa que contradiz o manual é registrada como alternativa.
4. **Fidelidade divinatória.** Linguagem oracular, veredito sem porcentagem (afirmativa / tendência afirmativa /
   negativa / tendência negativa / condicional / contraditória / inconclusiva). Não suavizar o negativo nem
   acrescentar negatividade sem base. Lista de cartas da usuária; não trocar por outro oráculo.
5. **Segurança e ética.** Crise → CVV 188 antes de tudo; violência → 180/190. Nunca afirmar traição, crime, doença,
   gravidez, perseguição espiritual ou intenção oculta como fato. Práticas sem ingestão, ervas desconhecidas, fumaça,
   sacrifício, coerção, amarração, vingança, abandono de tratamento; fogo só com alternativa sem fogo. Fundamento de
   terreiro → indicar liderança religiosa, sem inventar procedimento. Frases e orações autorais nunca apresentadas
   como mensagem de Maria Padilha. Não explorar medo para vender serviço.
6. **Tradições distintas.** Maria Padilha ≠ outras Pombagiras; Umbanda ≠ Quimbanda ≠ Candomblé ≠ tarô ≠ baralho cigano.
   Adaptação de outro oráculo é rotulada como adaptação.
7. **Privacidade (LGPD).** Sem nome completo/data de nascimento obrigatórios; dados locais; exclusão definitiva;
   nada enviado para fora sem necessidade. IA opcional só por backend seguro, desligada por padrão.

## Mapa

```
kb/
  sources/<P>.json            fontes: GER (geral), MP (baralho/edição/métodos), ESP (espiritual/história)
  mp/baralho.json             lista oficial das 36 cartas (da usuária; a conferir com o manual)
  mp/cartas/mp-NN.json        fichas (30 âmbitos, 9 posições, aspectos, funções, semântica)
  mp/ambitos.json             30 âmbitos + termos (classificação)     mp/lexico-perguntas.json  tipos, pessoas, períodos, sensíveis, crise
  mp/metodos/<id>.json        métodos de 9 cartas (documentado/adaptacao/complementar)
  mp/pares/mp-NN.json         pares curados (NN = menor número)      mp/regras/triades.json   regras de tríade/padrão
  mp/oracoes/ mp/praticas/ mp/frases/                                espiritual/*.json        história e tradições
research/<frente>/            notas (uma afirmação por linha → [ID@local]) + search-log.md
src/schema/                   zod: comum, fonte, espiritual, mp/{base,carta,regras,devocional,manual,baralho}
src/kb/                       validar.ts (Node+navegador), disco.ts (Node)
src/engine/                   motor local (classify, rng, mesa 3×3, veredito, composição)
docs/                         COBERTURA.md (gerado), design/, arquitetura do motor, manuais
private/                      fora do git (manual transcrito, backups)
```

## Comandos

```
npm run check           typecheck + validação da base + testes   ← antes de todo commit
npm run validate        valida kb/ (erros quebram)      npm run audit:sources   modo estrito (completude quebra)
npm run sources:md      regenera SOURCES.md             npm run cobertura       regenera docs/COBERTURA.md
```

## Protocolo de pesquisa

- Antes de buscar: `grep -ri "<termo>" research/*/search-log.md`. Toda busca/URL vai para o search-log da frente.
- Fonte nova → próximo id livre do prefixo; conferir se a URL já existe (reutilizar o id).
- Registrar: título, autor, URL, data de publicação, data de acesso, tradição/escola, o que foi extraído, divergências,
  grau de sustentação. Host bloqueado → registrar e seguir.

## Agentes

`/.claude/agents/carto-*.md`: 1 pesquisa · 2 enciclopédia · 3 combinações/métodos · 4 motor · 5 espiritual · 6 UX ·
7 dev · 8 QA. Passe caminhos de arquivo, não conteúdo colado.

## Fim de cada fase

1. `npm run check` verde; `npm run sources:md && npm run cobertura` se a base mudou.
2. Atualizar `PROJECT_STATE.md` (feito, cobertura real, decisões, problemas, próximos passos) e `ROADMAP.md`.
   Nunca declarar fase concluída com dados fictícios, lacunas escondidas ou funções simuladas.
3. Commit na branch `claude/brave-mendel-1i8v1x` e push; o PR em rascunho acompanha.
