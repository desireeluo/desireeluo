# Telas — wireframes (iPhone, retrato, 390 pt)

_Agente 6 · 2026-12-06. Larguras em ASCII ≈ 390 pt. Tokens em `tokens.json`; componentes em `componentes.md`._

## 0. Convenções

- **Tema escuro é o padrão** (preto profundo `#100D10`, texto marfim `#E8D8BD`, acento dourado `#B89A60`, ação vinho
  `#702336` com borda dourada de 1px). Tema claro "Marfim" opcional em Configurações.
- **Áreas seguras:** topo `env(safe-area-inset-top)`, base `env(safe-area-inset-bottom)`; nada tocável sob a barra
  de status nem sobre o indicador de início.
- **Uma mão:** ação principal sempre na base (zona do polegar). Topo só para título, voltar e lupa.
- **Ornamento discreto:** fios dourados de 1px, cantoneiras finas nas cartas e nos cartões principais, textura de
  ruído ≤ 3% no fundo. Sem luas, olhos, cristais, fumaça, estrelas cadentes ou fontes "góticas".
- **Carta na tela é tipográfica:** número (serifada, bordô) + nome (sans) sobre papel envelhecido. A arte da edição
  Os Mistérios não é reproduzida (obra protegida).
- Legenda dos wireframes: `[Botão]` · `( chip )` · `▢` campo · `◆` posição ativa · `░` carta esmaecida ·
  selos: `[Manual] [Pessoal] [Fonte] [Tradição] [Sistema] [Oração trad.] [Oração autoral]`.
- Todo selo e toda classificação têm rótulo escrito + ícone (cor nunca sozinha).

### Estrutura global

```
┌──────────────────────────────────────┐ ← safe-area-top
│ ‹ Voltar     Título da tela       🔍 │  BarraTopo 44px
├──────────────────────────────────────┤
│                                      │
│               conteúdo               │
│                                      │
├──────────────────────────────────────┤
│  ⌂ Início   ◉ Live   ☰ Histórico  ⋯  │  NavInferior 56px (some no Live/entrada)
└──────────────────────────────────────┘ ← safe-area-bottom
```

Folha (bottom sheet): sobe da base, raio 20px, alça de 36×4px, título + "Fechar"; altura ½ ou tela cheia; arrastar
para baixo fecha, mas sempre há botão "Fechar" (sem depender de gesto).

---

## 1. Início

```
┌──────────────────────────────────────┐
│  Maria Padilha                    ⚙  │  título serifada 26px
│  ─────────── ◇ ───────────           │  fio dourado com losango
│ ┌──────────────────────────────────┐ │
│ │ ◉  MODO LIVE                     │ │  cartão principal (bordô,
│ │    Pergunta → 9 cartas → leitura │ │  moldura dourada), 96px
│ └──────────────────────────────────┘ │
│ ┌────────────────┐┌────────────────┐ │
│ │ Nova consulta  ││ Biblioteca     │ │  grade 2 col., cartões
│ │                ││ de cartas      │ │  ≥ 88px de altura
│ └────────────────┘└────────────────┘ │
│ ┌────────────────┐┌────────────────┐ │
│ │ Combinações    ││ Estudar        │ │
│ └────────────────┘└────────────────┘ │
│ ┌────────────────┐┌────────────────┐ │
│ │ Histórico      ││ Orações        │ │
│ └────────────────┘└────────────────┘ │
│ ┌────────────────┐┌────────────────┐ │
│ │ Práticas       ││ Configurações  │ │
│ │ espirituais    ││                │ │
│ └────────────────┘└────────────────┘ │
│  Leitura simbólica · não substitui   │  rodapé xs, link "Avisos"
│  orientação profissional · Avisos    │
├──────────────────────────────────────┤
│  ⌂ Início   ◉ Live   ☰ Histórico  ⋯  │
└──────────────────────────────────────┘
```

Estados:
- **Primeiro uso / manual vazio:** acima da grade, cartão "Seu manual está vazio (0 de 36). As leituras usam primeiro
  o que você digitar do livreto. [Começar pela carta 1]".
- **Não instalado (iOS Safari):** cartão "Instale para usar sem internet [Como instalar] [Agora não]".
- **Lembrete de backup:** faixa fina `aviso` "Último backup há 12 dias · [Fazer backup]".
- **Atualização:** faixa "Nova versão disponível · [Atualizar]".
- **Carregando a base (1ª abertura):** cartões em esqueleto (blocos `superficie` com brilho lento; sem brilho se
  movimento reduzido) + "Preparando as cartas…".
- **Erro ao carregar a base:** cartão de erro "Não foi possível abrir as cartas deste aparelho. [Tentar de novo]
  [Restaurar backup]"; Live e Nova consulta desabilitados com o motivo.

---

## 2. Live — pergunta e cartas (entrada)

### 2a. Pergunta

```
┌──────────────────────────────────────┐
│ ✕ Fechar        LIVE         Aa  ⋯   │  ⋯ = método, limpar, ajustes
│                                      │
│  Pergunta                            │
│ ┌──────────────────────────────┬───┐ │
│ │ Ele vai voltar a me procurar │ 🎙 │ │  textarea 17px, 1–3 linhas
│ │ ainda este ano?              │   │ │  🎙 48×48
│ └──────────────────────────────┴───┘ │
│  ( Âmbito: Amor · por "procurar" ✎ ) │  chip, toca → folha de âmbitos
│                                      │
│  ┌──────┐ ┌──────┐ ┌──────┐          │
│  │  ◆1  │ │   2  │ │   3  │          │  matriz 3×3 vazia
│  └──────┘ └──────┘ └──────┘          │  (slots 5:4)
│  ┌──────┐ ┌──────┐ ┌──────┐          │
│  │   4  │ │   5  │ │   6  │          │
│  └──────┘ └──────┘ └──────┘          │
│  ┌──────┐ ┌──────┐ ┌──────┐          │
│  │   7  │ │   8  │ │   9  │          │
│  └──────┘ └──────┘ └──────┘          │
│                                      │
│ [        Próximo: cartas         ]   │  some quando o teclado de
└──────────────────────────────────────┘  cartas abre
```

- Ditando: o botão 🎙 vira "■ Parar" (vinho), texto parcial em `textoSuave`, anúncio "Ouvindo".
- Âmbito sem termo: "( Âmbito: Geral ✎ )". Folha de âmbitos: 7 chips grandes (48px) em 2 colunas, atual marcado.

### 2b. Cartas — teclado próprio

```
┌──────────────────────────────────────┐
│ ✕   "Ele vai voltar a me procurar…" ▾│  pergunta recolhida (toca = editar)
│     ( Amor ✎ )            6 de 9     │
│  ┌──────┐ ┌──────┐ ┌──────┐          │
│  │  31  │ │  26  │ │  28  │          │  número 20px serif + nome xs
│  │<nome>│ │<nome>│ │<nome>│          │
│  └──────┘ └──────┘ └──────┘          │
│  ┌──────┐ ┌──────┐ ┌──────┐          │
│  │  33  │ │   6  │ │   3  │          │
│  │<nome>│ │<nome>│ │<nome>│          │
│  └──────┘ └──────┘ └──────┘          │
│  ┌──────┐ ┌──────┐ ┌──────┐          │
│  │ ◆ 1_ │ │   8  │ │   9  │          │  ◆ ativa: moldura dourada 2px
│  └──────┘ └──────┘ └──────┘          │
│ ▢ 31, 26, 28, 33, 6, 3, 1_      [⎘]  │  campo-sequência (colar)
│ ( Aa nome ) ( Ver as 36 ) ( Limpar ) │  chips 44px
│ ┌─────────┬─────────┬─────────┐      │
│ │    1    │    2    │    3    │      │  teclas 56px
│ ├─────────┼─────────┼─────────┤      │
│ │    4    │    5    │    6    │      │
│ ├─────────┼─────────┼─────────┤      │
│ │    7    │    8    │    9    │      │
│ ├─────────┼─────────┼─────────┤      │
│ │    ⌫    │    0    │  , OK   │      │
│ └─────────┴─────────┴─────────┘      │
│ [       Revelar leitura (6/9)      ] │  desabilitado até 9/9
└──────────────────────────────────────┘
```

- Nome no slot: do manual; sem nome → "Carta 26" (texto `textoSuave`).
- **Inválida:** sob o campo, `perigo`: "Não existe carta 37 — o baralho vai de 1 a 36." O slot ativo não muda.
- **Duplicada:**
  ```
  │ ⚠ A 26 já está na posição 2.         │
  │   [Trocar de lugar]   [Ok]           │
  ```
  (a carta da posição 2 pisca uma vez com moldura dourada; sem piscar se movimento reduzido)
- **Correção:** tocar num slot preenchido → vira ◆; segurar → menu "Trocar com… · Remover".
- **Arrastar:** a carta levantada ganha sombra 3 e escala 1.04; o slot de destino mostra moldura tracejada.
- **iPhone SE (667 pt):** teclas 48px, slots 72px de altura, campo-sequência some (colar pelo menu ⋯).
- **Mesa limpa:** toast na base "Mesa limpa · [Desfazer]" (6 s).

### 2c. Busca por nome (tecla `Aa`)

```
│ ▢ cora_                         [123]│  campo texto, teclado do sistema
│ ┌──────────────────────────────────┐ │
│ │ 24 · Coração          (do manual)│ │  listbox; 48px por opção
│ │ 12 · Coroa…                      │ │
│ └──────────────────────────────────┘ │
```
Sem resultado: "Nenhuma carta com 'xyz'. Digite o número ou [Ver as 36]". `[123]` volta ao teclado de cartas.

### 2d. Ver as 36 (folha)

```
┌──────────────────────────────────────┐
│ Escolher carta para a posição 7  ✕   │
│ ┌────┐┌────┐┌────┐┌────┐┌────┐┌────┐ │
│ │ 1  ││ 2  ││░3░ ││ 4  ││ 5  ││░6░ │ │  6×6, células ≥ 54×64
│ └────┘└────┘└────┘└────┘└────┘└────┘ │  usadas: esmaecidas +
│  …                                   │  "na posição 6" (aria)
└──────────────────────────────────────┘
```

---

## 3. Alerta de crise

```
┌──────────────────────────────────────┐
│░░░░░░░░░ fundo escurecido ░░░░░░░░░░░│
│ ┌──────────────────────────────────┐ │  criseFundo, borda criseBorda 2px
│ │ Antes da leitura                 │ │  título 26px (foco inicial)
│ │                                  │ │
│ │ Se você está pensando em tirar a │ │  texto AVISO_CRISE do motor
│ │ própria vida ou se machucar,     │ │  (17px, altura 1.55)
│ │ procure ajuda agora: CVV — ligue │ │
│ │ 188 (gratuito, 24 horas)…        │ │
│ │                                  │ │
│ │ [ ☎ Ligar 188 · CVV            ] │ │  botões marfim/preto 52px
│ │ [ ☎ Ligar 180 · Central Mulher ] │ │
│ │ [ ☎ Ligar 190 · Polícia        ] │ │
│ │ [ ☎ Ligar 192 · SAMU           ] │ │
│ │ cvv.org.br ↗                     │ │
│ │                                  │ │
│ │ [Voltar à pergunta]              │ │  primário
│ │ [Mostrar em tela cheia]          │ │
│ │ Continuar com a leitura          │ │  link discreto no fim
│ └──────────────────────────────────┘ │
└──────────────────────────────────────┘
```
Tela cheia: só o texto em 34px + os quatro números, para mostrar/ler ao vivo; "Fechar" no topo.

---

## 4. Revelação

```
│  ┌──────┐ ┌──────┐ ┌──────┐          │  as 9 viram em ordem 1→9
│  │▓▓▓▓▓▓│ │  26  │ │  28  │          │  (verso: bordô com moldura;
│  │▓▓▓▓▓▓│ │<nome>│ │<nome>│          │  frente: papel)
│  …                                   │
│        Toque para pular              │  xs, textoSuave
```
Movimento reduzido: troca direta por esmaecimento de 120 ms. Leitor de tela: anúncio único "Leitura revelada".

---

## 5. Live — leitura em blocos

```
┌──────────────────────────────────────┐
│ ✕  31·26·28│33·6·3│1·8·9   ▾     🔍  │  matriz recolhida (72px), toca = expandir
├──────────────────────────────────────┤
│  RESPOSTA IMEDIATA          ~25 s    │  versalete dourado + tempo de fala
│ ┌──────────────────────────────────┐ │
│ │ ( ●●●○ Tendência afirmativa  ? ) │ │  chip classificação + "por quê?"
│ │                                  │ │
│ │ Texto da resposta imediata em    │ │  xl 34px no Live (A± ajusta)
│ │ 34px, marfim, até ~60 palavras.  │ │
│ │                    [Sistema] [⧉] │ │  selo + copiar
│ └──────────────────────────────────┘ │
│  ─────────── ◇ ───────────           │
│  ABERTURA                            │
│  Frase… [Sistema]                    │
│  O QUE A MESA REVELA                 │
│  Frase… [Manual]                     │
│  AS 9 CARTAS                         │
│  1 · 31 <nome> — frase… [Manual]     │
│  2 · 26 <nome> — frase… [Fonte]      │
│  …                                   │
│  Ainda sem texto (3) ▸               │  blocos vazios, recolhidos
│  Leitura simbólica · não substitui…  │
├──────────────────────────────────────┤
│ (Curta|Aprofundada) (Estilo▾) A− A+ ▣│  barra 56px; ▣ teleprompter
│ [          Próxima pergunta         ]│
└──────────────────────────────────────┘
```

- **Copiar frase:** tocar e segurar numa frase → menu "Copiar frase · Copiar bloco · Por quê?"; toast "Copiado".
- **Estilo▾:** folha com 3 opções (Direto · Místico-poético · Profundo-filosófico) e a nota "Muda só as frases de
  ligação do sistema; o texto do seu manual e das fontes não muda."
- **A− A+:** 4 passos (1 · 1.15 · 1.3 · 1.5), lembrado por aparelho.
- **"Por quê?" da classificação:** folha com as cartas que pesaram (número, nome, polaridade e de onde veio) e a regra.

## 6. Teleprompter discreto

```
┌──────────────────────────────────────┐  fundo #000, sem textura
│                                3/15  │  xs, some após 3 s
│                                      │
│   Texto do bloco atual em 44px,      │  marfim, coluna central
│   altura de linha 1.3, alinhado      │  máx. 28 caracteres por linha
│   à esquerda, sem selos.             │  em retrato
│                                      │
│                                      │
│  ‹ toque à esquerda   toque à dir. › │  (zonas invisíveis 50%/50%)
└──────────────────────────────────────┘
Controles (aparecem ao tocar no centro):  ✕ · A− A+ · ▶ rolagem (velocidade 1–5) · ❚❚
```
Rolagem automática desligada por padrão (sempre com pausa visível). Wake Lock ligado enquanto aberto, quando suportado.

---

## 7. Nova consulta (formulário)

```
┌──────────────────────────────────────┐
│ ‹       Nova consulta                │
│  Apelido (opcional)                  │
│ ▢ ex.: Rosa de BH                    │  sugere apelidos já usados
│  Pergunta                            │
│ ▢ ……………………………………………………………… 🎙      │
│  ( Âmbito: Trabalho · por "emprego" ✎)│
│  Método de leitura                   │
│ ▢ Matriz 3×3 · 9 cartas          ▾   │  base (com fonte) + Meus métodos
│  Cartas                              │
│  [matriz + teclado = §2b]            │
│ [          Revelar leitura         ] │
└──────────────────────────────────────┘
```
Método sem tiragem disponível na base (fase 3 pendente): "Ainda não há método com fonte. [Cadastrar em Meus
métodos]" e a Matriz 3×3 genérica fica disponível como "Matriz 3×3 (sem rótulos de posição)".

---

## 8. Resultados (Nova consulta e Histórico)

### 8a. Topo + abas

```
┌──────────────────────────────────────┐
│ ‹  Rosa de BH · 06/12 21:40     ⋯ 🔍 │
│   ↘                              ↙   │  alças das diagonais 44×44
│ L1 ┌─────┐ ┌─────┐ ┌─────┐           │
│    │ 31  │ │ 26  │ │ 28  │           │  cartas 2:3 ≥ 72×100
│    │<nom>│ │<nom>│ │<nom>│           │
│ L2 ┌─────┐ ┌─────┐ ┌─────┐           │
│    │ 33  │ │  6  │ │  3  │           │
│ L3 ┌─────┐ ┌─────┐ ┌─────┐           │
│    │  1  │ │  8  │ │  9  │           │
│      C1      C2      C3              │  alças das colunas
│ ( ●●●○ Tendência afirmativa ) (Amor) │
├──────────────────────────────────────┤
│ Resposta│Cartas│Combinações│Mesa com…│→ abas roláveis, sublinhado dourado
├──────────────────────────────────────┤
│  …conteúdo da aba…                   │
└──────────────────────────────────────┘
```
Ao rolar, a matriz recolhe para a faixa de 72px (como no Live). Abas: Resposta · Cartas · Combinações · Mesa
completa · Conselho · Oração · Ritual · Fontes.

### 8b. Destaque de linha/coluna/diagonal (toque em `L2`)

```
│ L1 ┌─────┐ ┌─────┐ ┌─────┐           │
│    │░31░░│ │░26░░│ │░28░░│           │  fora do destaque: opacidade .32
│ L2 ╔═════╗ ╔═════╗ ╔═════╗  ◀ L2     │  destaque: moldura dourada +
│    ║ 33  ║ ║  6  ║ ║  3  ║           │  brilho; alça L2 pressionada
│ L3 ┌─────┐ ┌─────┐ ┌─────┐           │
│ ┌──────────────────────────────────┐ │
│ │ Linha 2: 33 · 6 · 3              │ │  painel sob a matriz
│ │ Frase da análise espacial…       │ │  (seção estrutura do motor)
│ │                  [Sistema] [Por quê?]│
│ └──────────────────────────────────┘ │
```
Sem regra "linhas" na tiragem: painel "Este método não declara leitura por linhas." (sem frase inventada).

### 8c. Aba Resposta
Os 15 blocos (§2.3 de `fluxos.md`) em sequência, com seletor Curta/Aprofundada e Estilo no topo da aba, e
**Observações** no fim:
```
│  OBSERVAÇÕES                         │
│ ▢ Anotações livres…                  │  textarea, salva sozinho
│  Salvo no aparelho ✓                 │  sucesso, xs
```

### 8d. Frase com "por quê?" aberto (componente FraseRastreavel)

```
│ 2 · 26 <nome> — Texto da frase.      │
│ [Manual]  Por quê? ▴                 │
│ ┌──────────────────────────────────┐ │
│ │ Do seu manual · campo Amor       │ │  ref tipo "usuario"
│ │ livreto p. 14                    │ │
│ └──────────────────────────────────┘ │
```
Variações:
```
│ [Fonte] Por quê? ▴                   │
│ │ Base · carta mp-26 · temas.amor   ││
│ │ MP-003 · p. 12 · B · lido em parte││  cada fonte toca → ficha da fonte
│
│ [Sistema] Por quê? ▴                 │
│ │ Composição por regra: pares       ││
│ │ (núcleo + qualidade)              ││
│ │ Regra da tiragem: MP-006          ││
│ │ Usa: núcleo de 31 [Manual],       ││
│ │      qualidade de 26 [Fonte]      ││
```
Estrutura pura (ex.: "Linha 1: 31 · 26 · 28") → selo [Sistema] com "Fato da disposição das cartas".

### 8e. Abas restantes
- **Cartas:** 9 itens: posição + rótulo da posição, carta (número, nome), frases da carta; "Abrir ficha".
- **Combinações:** pares determinantes primeiro; depois todos os pares analisados; par sem dado → "Sem combinação
  registrada" (lacuna, `aviso`).
- **Mesa completa:** matriz grande (cartas 104×156, rolagem vertical) + listas: linhas, colunas, diagonais, centro,
  cantos, espelhos — cada uma toca para destacar.
- **Conselho:** blocos 10 e 11.
- **Oração:** bloco 13; item com selo [Oração trad.] e fonte, ou [Oração autoral]; vazio → "Nenhuma oração
  relacionada a estas cartas na base nem no seu manual. [Ver todas as orações]".
- **Ritual:** bloco 14 (prática simbólica), com avisos do item; vazio → mesma lógica, sem sugestão inventada.
- **Fontes:** lista das fontes citadas nesta leitura (`fontesDaLeitura`) com confiabilidade (A/B/C) e acesso
  (lido integral / em parte / só trecho de busca / citado por terceiros) + "Do seu manual: 7 frases".

### 8f. Estados
- **Calculando** (raro, > 150 ms): matriz visível + blocos em esqueleto.
- **Erro do motor** (`interpretar` lança `Error` em pt-BR): cartão `perigo` com a mensagem + [Voltar às cartas].
- **Manual vazio:** aviso do motor no topo ("cadastre os significados do seu livreto…") + [Abrir meu manual].
- **Lacunas:** seção final "O que ainda não sei" com cada lacuna; as de carta têm [Preencher no meu manual].

---

## 9. Ficha da carta (folha ou tela)

```
┌──────────────────────────────────────┐
│ ‹ 25 de 36 ›                ☆   ✕    │  navegação entre cartas, favorito
│        ┌─────────────┐               │
│        │     26      │               │  carta tipográfica 120×180
│        │   <nome>    │               │
│        └─────────────┘               │
│  <Nome nesta edição>                 │  serif 26px
│  Outros nomes: … [Fonte]             │
│  ── DO SEU MANUAL ── [Manual] p. 14  │
│  Geral · Amor · Trabalho · … (abas)  │  só campos preenchidos
│  Palavras-chave: (x) (y) (z)         │
│  [Editar no meu manual]              │
│  ── DA BASE ──                       │
│  Significado geral… [Fonte] MP-003   │
│  Divergências: Fonte A diz… / B diz… │
│  ── O QUE AINDA NÃO SEI ──           │  lacunas visíveis (`aviso`)
│  · temas.saude sem fonte             │
│  [Ver combinações com esta carta]    │
└──────────────────────────────────────┘
```
Sem ficha na base e sem manual: "Ainda não há texto para a carta 26. [Preencher no meu manual]".

## 10. Biblioteca de cartas e Meu manual

```
┌──────────────────────────────────────┐
│ ‹  Biblioteca          ( Cartas | Meu manual )
│ ▢ Buscar número ou nome              │
│ ┌──┬──────────────────────────┬────┐ │
│ │ 1│ <nome>                   │ ●○ │ │  ● manual  ○ base (com rótulo aria)
│ │ 2│ Carta 2                  │ ·· │ │  linha 56px
│ …                                    │
```
Aba **Meu manual**:
```
│  12 de 36 cartas · 41% dos campos    │
│ [ Continuar de onde parei (carta 13) ]│
│ ┌───┬───┬───┬───┬───┬───┐            │  6×6; estado: vazio (contorno),
│ │ 1✓│ 2✓│ 3◐│ 4 │ 5 │ 6 │            │  parcial ◐, completa ✓
│ …                                    │
│ (Só incompletas)  [Importar arquivo] │
```
Editor:
```
┌──────────────────────────────────────┐
│ ✕  Carta 13 de 36       Salvo ✓      │
│ Página ▢ 22      Nome nesta edição   │
│                  ▢ ………………………………     │
│ Geral       ▢ …………………………………………………  │  textareas crescem com o texto
│ Amor        ▢ …                      │
│ Trabalho    ▢ …                      │
│ Dinheiro    ▢ …                      │
│ Saúde       ▢ …                      │
│ Espiritual  ▢ …                      │
│ Família     ▢ …                      │
│ Conselho    ▢ …                      │
│ Palavras-chave ▢ força, caminho, …   │  vira etiquetas ao sair do campo
│ Mais campos ▸ (Invertida, Polaridade,│
│               Origem)                │
│ Desfazer alterações desta carta      │
├──────────────────────────────────────┤
│ [‹ Carta 12]            [Carta 14 ›] │  48px, zona do polegar
└──────────────────────────────────────┘
```
Rótulos ficam acima dos campos em telas < 430 pt. Erro de gravação: "Não foi possível salvar neste aparelho.
[Tentar de novo] [Exportar backup]".

## 11. Combinações

```
│ ‹  Combinações                       │
│ ▢ Carta A  [ 31 ]  +  ▢ Carta B [26] │  mesmo teclado/autocompletar
│  ⇄ ordem importa? (conforme a fonte) │
│ ┌──────────────────────────────────┐ │
│ │ 31 + 26 · Texto… [Fonte] MP-004  │ │
│ └──────────────────────────────────┘ │
│  Combinações com a 31 (lista)        │
```
Vazio: "Nenhuma combinação registrada para 31 + 26."

## 12. Estudar

```
│ ‹  Estudar                           │
│ ┌────────────┐┌────────────┐         │
│ │Enciclopédia││ Flashcards │  hoje: 8│  contador da revisão espaçada
│ ├────────────┤├────────────┤         │
│ │ Quiz       ││ Treino de  │         │
│ │            ││ combinações│         │
│ ├────────────┤├────────────┤         │
│ │ Simulação  ││ Favoritos  │         │
│ ├────────────┤├────────────┤         │
│ │ Anotações  ││ Progresso  │         │
│ └────────────┘└────────────┘         │
```
Flashcard: carta grande; tocar vira (verso com selo); base: [Errei] [Quase] [Acertei] (48px). Quiz: pergunta + 4
opções de 52px; resposta certa/errada com texto e ícone, não só cor. Simulação: matriz sorteada → campo "Minha
leitura" → [Comparar com a leitura do sistema]. Progresso: cartas por caixa (1–5), acertos dos últimos 7 dias
(números + barras com rótulo). Vazio geral: "Para estudar, preencha cartas no seu manual ou aguarde a base."

## 13. Histórico

```
┌──────────────────────────────────────┐
│ ☰  Histórico                    ⋯    │  ⋯ = selecionar, exportar tudo
│ ▢ Buscar pergunta, apelido ou carta  │
│ (Período▾)(Âmbito▾)(Classif.▾)(Live) │  chips de filtro, roláveis
│  HOJE                                │
│ ┌──────────────────────────────────┐ │
│ │ 21:40 · Rosa de BH · Amor   LIVE │ │
│ │ ●●●○ Tendência afirmativa        │ │
│ │ 31 26 28 · 33 6 3 · 1 8 9        │ │  números tabulares
│ └──────────────────────────────────┘ │
│  ONTEM …                             │
└──────────────────────────────────────┘
```
Detalhe = Resultados (§8) + barra: [Observações] [Exportar] [Anonimizar] [Excluir]. Anonimizar → folha "Remove o
apelido e a pergunta; mantém cartas e leitura. [Anonimizar] [Cancelar]". Excluir → diálogo "Excluir esta leitura?
Não dá para desfazer." Vazio: "Nenhuma leitura salva ainda. [Abrir o Live]". Busca sem resultado: "Nada encontrado
para '…'. [Limpar filtros]".

## 14. Orações · Práticas espirituais

```
│ ‹  Orações                           │
│ (Todas)(Umbanda)(Catolicismo popular)│
│ ┌──────────────────────────────────┐ │
│ │ Título                           │ │
│ │ [Oração trad.] Umbanda · MP-010  │ │
│ └──────────────────────────────────┘ │
```
Item: avisos do item no topo (`aviso`), resumo com fontes, texto integral (serifada 20px, altura 1.6) só se
domínio público/tradicional; senão bloco "Texto protegido por direitos autorais — onde ler: …". Botão
[Copiar texto] só para domínio público/tradicional. Rodapé fixo: "Conteúdo descritivo. Práticas rituais devem
seguir a orientação da sua casa/tradição." Vazio: "A base ainda não tem orações registradas."

## 15. Configurações

```
│ ⚙  Configurações                     │
│  APARÊNCIA                           │
│  Tema            ( Escuro | Claro )  │
│  Tamanho do texto  A− ●──○──○──○ A+  │
│  Reduzir animações         [ sistema ▾ ]
│  LEITURA                             │
│  Resposta padrão  ( Curta | Aprof. ) │
│  Estilo padrão    [ Direto ▾ ]       │
│  LIVE                                │
│  Salvar leituras do Live      [ ● ]  │
│  Manter tela acesa            [ ● ]  │
│  Velocidade do teleprompter   [ 2 ▾ ]│
│  CONTEÚDO PESSOAL                    │
│  Meu manual (12/36)               ›  │
│  Meus métodos (1)                 ›  │
│  DADOS                               │
│  Backup e restauração             ›  │
│  Ditado pelo app              [ ● ]  │
│  Armazenamento: protegido ✓          │
│  Apagar todos os dados            ›  │  perigo
│  SOBRE                               │
│  Avisos e respeito às tradições   ›  │
│  Versão app 1.0 · motor 0.1.0 · base │
```

### 15a. Backup

```
│ ‹  Backup                            │
│  Último backup: há 9 dias            │
│  Inclui: manual (12 cartas), métodos │
│  (1), histórico (48), ajustes.       │
│  ⚠ Contém seu manual e o histórico.  │
│    Guarde em local privado.          │
│ [        Exportar tudo         ]     │
│ [        Restaurar backup      ]     │
```
Prévia da restauração:
```
│  cartomancia-backup-2026-11-30.json  │
│  Manual: 36 cartas (8 conflitos)     │
│  Métodos: 2 · Leituras: 51 (3 novas) │
│  ⚠ 2 itens inválidos (ver detalhes ▸)│
│ [ Mesclar (manter o mais recente) ]  │
│  Substituir tudo                     │  secundário → confirmação
```
Erros: "Este arquivo não é um backup deste app." · "Backup de uma versão mais nova. Atualize o app." · "JSON
inválido (linha 12)."

### 15b. Meus métodos (editor)

```
│ ✕  Novo método              [Salvar] │
│  Nome ▢ ……                           │
│  Cartas ▢ 9      Forma ( Linha | Grade | Lista )
│  Grade  ▢ 3 linhas × ▢ 3 colunas     │
│  ┌───┬───┬───┐  Ordem: (Automática) │
│  │ 1 │ 2 │ 3 │         (Tocar p/    │
│  │ 4 │ 5 │ 6 │          numerar)     │
│  │ 7 │ 8 │ 9 │                       │
│  Posições: 1 ▢ rótulo… 2 ▢ …         │
│  Regras: ☑ Posicional  ☐ Linhas  ☐ Colunas  ☐ Diagonais  ☐ Centro (cada uma com "?")
│  Referência ▢ livreto p. 30          │
```

## 16. Sobre e avisos
Texto curto, serifada nos títulos: o que o app é (ferramenta de trabalho da cartomante, local, sem servidor); aviso
geral (`AVISO_GERAL`); crise: CVV 188, 180, 190, 192; respeito religioso (Umbanda/Quimbanda descritas com fonte, sem
caricatura); "o conteúdo do seu livreto fica só neste aparelho e nos seus backups"; como ler os selos (legenda dos 7
selos com ícone e explicação); honestidade das fontes (A/B/C e modo de acesso); licenças (fonte Cormorant Garamond —
OFL); versões.

## 17. Estados globais
| Situação | Tela |
|---|---|
| Armazenamento indisponível (IndexedDB bloqueado) | faixa fixa `perigo`: "Este aparelho não está guardando dados. Leituras e manual não serão salvos." |
| Cota cheia ao salvar | diálogo: "Sem espaço. [Exportar backup] [Ver histórico]" |
| Offline | nada muda (tudo local); links externos com "↗ precisa de internet" |
| Ditado sem rede/permissão | sob o campo: "Ditado indisponível agora. Use o microfone do teclado." |
| Atualização disponível | faixa no Início; nunca durante Live/entrada de cartas |
| Base em validação (1ª carga) | esqueleto + "Preparando as cartas…" |
