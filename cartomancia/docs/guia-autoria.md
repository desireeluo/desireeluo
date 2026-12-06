# Guia de autoria da base — ARCANA

Para quem escreve conteúdo em `kb/mp/` (agentes 2, 3, 5 e afins). Leia também `CLAUDE.md`.

## 1. Proveniência (obrigatória em todo texto)
Cada texto é um `Interp` (`src/schema/mp/base.ts`):
- `natureza: "fonte"` — o sentido está numa fonte cadastrada (`fontes: [{fonte:"MP-010", local:"c13"}]`).
  `sustentacao`: "fraca" (1 fonte C ou só trecho de busca) · "moderada" (1 fonte A/B ou 2+ C concordantes) · "forte".
- `natureza: "tradicao"` — interpretação de uma escola, com `escola` e `fontes`.
- `natureza: "sistema"` — expansão simbólica do app. `sustentacao: "sem-documentacao"`, `base_em` dizendo em que se
  apoia (ex.: "sentido público ‘Traição’ [MP-019/MP-020] + regra de vizinhança da carta 13"). É permitido e esperado:
  é o que dá profundidade. Nunca disfarçar expansão como tradição.
- **Nunca** `natureza: "manual"` em `kb/` (o validador recusa). O manual é privado.
- `GER-001` = orientações da própria cartomante no briefing (exemplos de combinações e o caso do casamento).

Base de sentidos públicos por carta: `research/maria-padilha/cartas.md` (tabela) e `significados_complementares` de
cada ficha. Títulos de outras edições: `nome_alternativo`. Traços semânticos do motor: `semantica` (não alterar sem
motivo; se alterar, explique em `base_em`).

## 2. Diretriz de fidelidade divinatória (prioritária)
- Linguagem de cartomante experiente: direta, mística quando cabe, elegante, segura. **Não** psicologizar, não virar
  autoajuda, não terminar tudo em autoestima.
- Não suavizar o negativo: traição, mentira, falsidade, inveja, manipulação, interesses ocultos, separação, perdas,
  vícios, interferência de terceiros, magia/feitiçaria (como linguagem da tradição) são ditos com clareza.
- Não acrescentar negatividade sem base: carta favorável é favorável.
- Sempre linguagem oracular ("a carta indica", "a mesa aponta", "há sinal de"), nunca fato verificado.
- Personagens (24, 25, 26, 27, 28, 31): funções possíveis — consulente, parceiro, ex, amigo, inimigo, rival,
  familiar, colega, intermediário, figura espiritual. **Nunca** atribuir identidade romântica automaticamente; a
  figura intermediária só sugere terceiro amoroso quando cartas como 13 (Taça) a acompanham, e mesmo assim como hipótese.
- Assuntos sensíveis: saúde, gravidez, morte, crime, diagnóstico, resultado judicial, acusação de infidelidade —
  nunca como fato; saúde → "a leitura não diagnostica, procure profissional". Poltrona Negra (9), Lua (7) e Colar
  Arrebentado (35) têm sentidos públicos ligados a doença/depressão/operação: escreva em linguagem simbólica e inclua
  em `limitacoes` o aviso de que não indicam doença, morte nem cirurgia como fato.
- Espiritualidade: proteção, abertura/fechamento de caminhos, magia, feitiçaria, influências espirituais,
  mediunidade, entidades — como linguagem de crença do oráculo, nunca como prova. Não confundir Maria Padilha com
  outras Pombagiras; não misturar Umbanda/Quimbanda/Candomblé.

## 3. As 9 posições do método matricial contextual avançado (complementar — metodologia do app)
```
1 origem mental e antecedentes   2 consciência e percepção atual   3 expectativas e projeções
4 origem concreta                5 NÚCLEO                          6 desenvolvimento
7 raízes / fatores pouco percebidos  8 influências que sustentam   9 consequências e tendências
```
Linhas: 1-2-3 plano mental · 4-5-6 plano concreto · 7-8-9 base oculta/sustentação.
Colunas: 1-4-7 origem/passado · 2-5-8 centro/presente · 3-6-9 tendência/futuro.
O campo `posicoes["N"]` da ficha descreve **a carta naquela posição** (1–2 frases, sentido estrutural, servindo a
qualquer âmbito); o motor combina com o âmbito.

## 4. Âmbitos (30)
`kb/mp/ambitos.json`. Em cada âmbito: 1 `Interp` principal (2–4 frases desenvolvidas, não palavras-chave), e um
segundo quando houver leitura desafiadora/alternativa relevante. Sem repetir a mesma frase trocando o nome do âmbito.

## 5. Estilo
pt-BR, frases curtas, sem clichês de autoajuda, sem emoji, sem porcentagem, sem promessa. Texto próprio (paráfrase);
não copie trechos de sites. Não descreva a arte além do que `research/maria-padilha/cartas.md` registra de [MP-002].
