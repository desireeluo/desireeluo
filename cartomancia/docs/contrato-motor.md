# Contrato base ↔ motor

O motor (`src/engine/`) só usa o que a base declara. Este documento diz **o que** ele procura, para que os
agentes de dados (2, 3, 5) gravem no formato certo. Tudo continua exigindo fonte.

## Ids canônicos (`src/engine/baralhos.ts`)
- Maria Padilha: `mp-01` … `mp-36` (ordem = número impresso).
- Lenormand: `lenormand-01` … `lenormand-36`.
- Marselha (78): ordem 1 = `marselha-maior-00` (O Louco, `numero: null`), ordens 2–22 = `marselha-maior-01` … `-21`;
  depois `copas`, `ouros`, `espadas`, `paus`, cada naipe na ordem `as, 02…10, valete, cavaleiro, rainha, rei`
  (ex.: `marselha-copas-07`, `marselha-espadas-rei`). Ordens 23–36 copas, 37–50 ouros, 51–64 espadas, 65–78 paus.
- Na entrada física: número puro = ordem (Lenormand/MP) ou arcano maior (Marselha); também aceita nome, romano
  (`XIII`) e "7 de copas". Nomes vêm de `nomes.principal`, `nomes.variantes`, `nomes.originais` e da camada pessoal.

## Texto da carta (precedência)
1. Camada pessoal: `invertida` (se invertida) → campo do tema → `geral`.
2. Base: `invertida[0]` (se invertida) → `temas.<tema>[0]` → `significado_geral[0]`.
3. Nada → lacuna explícita.
**A primeira entrada de cada lista é a usada** — ordene por prioridade de fonte (A, depois B, depois C).
Palavras-chave: as 2–3 primeiras de `palavras_chave` aparecem nas listas estruturais.

## Regras de tiragem (`regras[].regra`) e o que o motor faz
| regra | efeito | depende de |
|---|---|---|
| `posicional` | mostra `posicoes[].significado[0]` | — |
| `pares-adjacentes` / `frase-linear` | Lenormand, até 9 cartas: pares 1+2, 2+3… | combinação atestada **ou** técnica `pares` + `lenormand.como_nucleo` (1ª) + `como_modificador` (2ª) |
| `centro` | carta central (linha ímpar ou grade ímpar) | — |
| `espelho` | linha: 1↔N…; grade: reflexo horizontal | — |
| `linhas` / `colunas` | lista por linha/coluna (até 9 cartas) | — |
| `diagonais` | grade quadrada sem significador: diagonais principais; Mesa Real: diagonais do significador | significador (Mesa Real) |
| `cantos` | quatro cantos da grade | — |
| `casas` | posição n = casa da carta n | `lenormand.como_casa` da carta-casa (técnica `casas` opcional p/ fontes extras) |
| `perto-longe` | cartas a distância ≤ raio do significador (Chebyshev) | técnica `perto-longe` com parâmetro numérico **`raio_perto`** |
| `cavalo` | saltos de cavalo a partir do significador | técnica `cavalo` opcional |
| `cartas-destino` | posições com `grupo: "destino"` | técnica `cartas-destino` opcional |
| `carta-tema` | carta cujo `lenormand.carta_tema_de[].tema` = tema da pergunta, e suas 8 vizinhas | — |

## Técnicas (`kb/decks/<deck>/techniques.json`) com ids reservados
`pares`, `casas`, `perto-longe` (parâmetro `raio_perto`: número), `cavalo`, `espelho`, `diagonais`, `cartas-destino`,
`carta-tema`. Outros ids são aceitos e aparecem na enciclopédia, mas o motor só reage aos reservados.

## Combinações (`combinations.json`)
Par atestado: `cartas: [A, B]`, `ordem_importa`. Texto por tema em `temas.<tema>`; senão `significado[0]`.

## Grades
Mesa Real 4×9: `grade {linhas:4, colunas:9}`, posição i (1..36) em `linha = floor((i-1)/9)`, `coluna = (i-1)%9`.
Mesa Real 4×8+4: `grade {linhas:5, colunas:8}`, 1..32 em 4×8; 33..36 na linha 4 com `grupo: "destino"` (colunas
conforme a fonte descreve a disposição).

## Tema da pergunta
`kb/lexico/temas.json` → `amor | trabalho | dinheiro | saude | espiritual | familia | geral`.
