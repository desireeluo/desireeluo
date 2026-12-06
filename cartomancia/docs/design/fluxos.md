# Fluxos — PWA Maria Padilha (Os Mistérios)

_Agente 6 · 2026-12-06 · substitui o rascunho multibaralho. Guia o agente 7 (React + TypeScript + Vite + Tailwind)._

## 0. Escopo e premissas

- **Um baralho só:** Maria Padilha, edição Os Mistérios, 36 cartas (`mp-01`…`mp-36`). Não há seletor de baralho;
  `PedidoLeitura.baralho` é sempre `"maria-padilha"`.
- **Usuária:** a cartomante, muitas vezes **ao vivo em transmissão**, com o iPhone numa mão. Ela é a única usuária do
  app. A pessoa consultada só aparece por apelido opcional.
- **Método padrão:** Matriz 3×3 (9 cartas). Posições 1–9 em ordem de leitura: `1 2 3 / 4 5 6 / 7 8 9`. Os rótulos e
  significados das posições vêm da tiragem (base com fonte, ou "Meus métodos"); a interface não inventa rótulos.
- **Regras do projeto valem para a interface:** nenhum texto interpretativo nasce na interface. Tudo o que aparece numa
  leitura vem do motor (`Leitura.secoes[].frases[]`), com origem rastreável. Bloco sem conteúdo aparece como
  **lacuna** ("ainda sem texto para este bloco"), nunca com texto de enchimento.
- **O livreto é protegido.** O conteúdo dele só entra pelo "Meu manual" (camada pessoal `CamadaUsuario`), digitado
  pela usuária e guardado no aparelho. É esse conteúdo que leva o selo **manual**.
- **Avisos:** rodapé discreto em toda leitura ("Leitura simbólica; não substitui orientação médica, psicológica,
  jurídica ou financeira"). Pergunta com sinal de risco (léxico `alerta_crise`) → alerta **antes** da leitura (§3).
- **Offline:** tudo funciona sem rede depois da primeira carga. Única exceção possível: ditado pelo botão do app
  (§2.2).

Metas de velocidade (medir no e2e do agente 8):

| Ação | Meta |
|---|---|
| Início → pronto para digitar pergunta no Live | 1 toque |
| 9 cartas por números ("31, 26, 28, 33, 6, 3, 5, 19, 25") | ≤ 20 toques no teclado próprio, ~10 s |
| "Revelar leitura" → resposta imediata visível | ≤ 1,2 s de animação (um toque pula a animação) |
| Leitura concluída → próxima pergunta com mesa limpa | 1 toque |

---

## 1. Mapa de navegação

```
Início
├─ Modo Live ──────────────► Live: pergunta → (âmbito) → 9 cartas → Revelar → Leitura em blocos ⇄ Teleprompter
├─ Nova consulta ──────────► Formulário → 9 cartas → Revelar → Resultados (abas) → Observações → Histórico
├─ Biblioteca de cartas ───► Lista 1–36 → Ficha da carta → [Editar no meu manual]
│                            └─ aba "Meu manual" (progresso 0/36 → editor carta a carta)
├─ Combinações ────────────► Buscar par (A + B) → combinações atestadas / do manual
├─ Estudar ────────────────► Enciclopédia · Flashcards · Quiz · Treino de combinações · Simulação ·
│                            Revisão espaçada · Favoritos · Anotações · Progresso
├─ Histórico ──────────────► Busca/filtros → Leitura salva → observações · exportar · anonimizar · excluir
├─ Orações ────────────────► Lista → Oração (texto só se domínio público/tradicional com fonte)
├─ Práticas espirituais ───► Lista → Prática/Tradição (descritiva, com fonte e avisos)
└─ Configurações ──────────► Aparência · Leitura · Live · Meu manual · Meus métodos · Backup · Ditado · Sobre/Avisos
```

Navegação primária: **barra inferior** com 4 itens (Início · Live · Histórico · Mais). Telas de tarefa (entrada de
cartas, teleprompter) escondem a barra e mostram "Fechar" no canto superior + ações na base (zona do polegar).
Busca rápida de carta (ícone lupa no topo das telas de leitura) abre a ficha numa **folha** sem perder o estado.

---

## 2. J1 — Modo Live (prioridade máxima)

Contexto: transmissão ao vivo, perguntas em sequência, tela possivelmente capturada. Uma mão, polegar.

### 2.1 Passos

1. **Início → "Modo Live"** (cartão maior, primeiro da grade; também na barra inferior). Abre direto no campo da
   pergunta, teclado do sistema aberto.
2. **Pergunta** — digitar, colar ou ditar (botão microfone ao lado do campo). Enquanto digita (espera de 400 ms) e ao
   fim do ditado, a interface chama `classificarPergunta(pergunta, lexico)`:
   - `alertaCrise = true` → **Alerta de crise** (§3) antes de qualquer carta. "Revelar" fica bloqueado até a
     cartomante escolher.
   - Tema detectado → chip **Âmbito: Amor · por "namorado"** (evidências do léxico). Um toque abre a folha com os 7
     âmbitos (`geral, amor, trabalho, dinheiro, saude, espiritual, familia`) para corrigir. Sem termo → "Geral".
   - Pergunta é opcional: sem ela, âmbito "Geral".
3. **Cartas** — "Próximo" no teclado do sistema (ou tocar na matriz) troca para o **teclado de cartas próprio**
   (3×4 teclas de 56 px: `1–9`, `0`, `⌫`, `,`/`OK`). A matriz 3×3 fica acima, com a posição ativa em moldura dourada.
   - **Entrada em sequência:** "31, 26, 28, 33, 6, 3, 5, 19, 25" preenche 1→9. Colar o texto inteiro também funciona
     (botão "Colar" ou colar no campo). Separadores aceitos: vírgula, espaço, ponto, ponto e vírgula, quebra de linha.
   - **Autoavanço:** com números 1–36, o primeiro dígito `4`–`9` confirma na hora; `1`, `2`, `3` esperam o segundo
     dígito ou um separador/OK; dois dígitos confirmam. Sem temporizador.
   - **Inválida** (ex.: `37`, `0`): a posição não muda; mensagem "Não existe carta 37 — o baralho vai de 1 a 36".
   - **Duplicada:** bloqueada. Mensagem "A 26 já está na posição 2" + botões **Trocar de lugar** / **Ok**.
   - **Correção rápida:** tocar numa posição preenchida a torna ativa; o próximo número a substitui. `⌫` com o campo
     vazio apaga a última carta colocada.
   - **Reorganizar:** arrastar uma carta sobre outra troca as duas. Alternativa sem arrastar (obrigatória): tocar e
     segurar → "Trocar com…" → tocar a outra posição. Teclado físico: selecionar posição + `Alt+setas`.
   - **Busca por nome:** tecla `Aa` troca para campo de texto com autocompletar ("cora" → `24 · <nome do manual>`).
     Os nomes vêm do "Meu manual" (`SignificadoUsuario.nome`) e, depois, da base (`nomes.principal/variantes`); sem
     nenhum dos dois, aparece "Carta 24". Resolução por `resolverCarta()`; ambiguidade → lista de candidatos.
   - **Seleção visual:** botão "Ver as 36" abre a grade 6×6 de cartas; as já usadas ficam esmaecidas e desabilitadas;
     tocar preenche a posição ativa.
   - **Limpar mesa:** um toque; toast "Mesa limpa · Desfazer" por 6 s (sem diálogo de confirmação).
4. **"Revelar leitura"** — botão largo na base, habilitado com 9 cartas. Animação: as 9 cartas viram em ordem
   (520 ms + 70 ms por carta; reduzir movimento → só esmaecimento de 120 ms). Um toque na tela pula a animação.
5. **Leitura em blocos** (tela Live-Leitura): matriz recolhida no topo (72 px, toca para expandir), **Resposta
   imediata** + **classificação oracular** primeiro, depois os demais blocos em sequência (§2.3). Barra inferior:
   `Curta|Aprofundada` · `Estilo` · `A− A+` · `Teleprompter`. Cada frase: tocar e segurar → "Copiar frase".
6. **Teleprompter discreto** (opcional): tela preta, texto marfim grande, um bloco por vez; tocar na metade direita
   avança, na esquerda volta; rolagem automática só se ela ligar (com pausa sempre visível); tela acesa (Wake Lock,
   quando o aparelho suportar). Controles somem após 3 s e voltam com um toque.
7. **"Próxima pergunta"** — um toque: salva a leitura no Histórico (se o ajuste "Salvar leituras do Live" estiver
   ligado — padrão: ligado), limpa pergunta, âmbito e mesa, e volta ao passo 2 com o foco no campo da pergunta.

### 2.2 Ditado por voz
- Botão microfone usa a Web Speech API (`lang="pt-BR"`) quando existe; texto parcial aparece no campo em cinza e
  vira definitivo ao parar. Sem a API: o botão mostra a dica "Use o microfone do teclado do iPhone".
- Configurações → Ditado explica que o reconhecimento pode passar por servidores do sistema (Apple/Google) e permite
  desligar o botão. O ditado do teclado do iPhone continua disponível de qualquer forma.

### 2.3 Resposta em blocos (ordem fixa)

| # | Bloco | Na versão curta | Origem esperada |
|---|---|---|---|
| 1 | Resposta imediata (15–30 s de fala) + classificação oracular | sim | composição do motor |
| 2 | Abertura | não | composição do motor |
| 3 | O que a mesa revela | sim (1ª frase) | motor (contexto/estrutura) |
| 4 | As 9 cartas | sim (nome + 1 frase) | manual > base |
| 5 | Combinações determinantes | sim (até 2) | base/manual; regra documentada |
| 6 | Análise espacial (linhas, colunas, diagonais, centro, cantos) | não | regras da tiragem |
| 7 | Atenção | sim | motor |
| 8 | Possibilidades favoráveis | não | motor |
| 9 | Tendência | sim | motor |
| 10 | Conselho prático | sim | manual (`conselho`) > base |
| 11 | Conselho espiritual | não | manual/base/tradição |
| 12 | Frase de encerramento | sim | composição do motor |
| 13 | Oração | não | oração tradicional (com fonte) ou autoral (da usuária) |
| 14 | Prática simbólica | não | tradição com fonte |
| 15 | Pergunta complementar | não | composição do motor |

- **Curta** = só os blocos marcados, com a 1ª frase de cada. **Aprofundada** = todos, todas as frases. Não é um
  resumo gerado: é um recorte do que o motor devolveu.
- **Estilo** (direto · místico-poético · profundo-filosófico) troca só as frases de composição do motor (selo
  **expansão do sistema**: aberturas, transições, encerramento). Texto do manual, de fonte ou de oração **nunca** é
  reescrito. Se o motor não tiver variante para um bloco, o bloco fica igual e a interface não avisa (sem ruído ao vivo).
- **Classificação oracular** (afirmativa · tendência afirmativa · negativa · tendência negativa · condicional ·
  contraditória · inconclusiva): chip com rótulo + símbolo; "por quê?" mostra quais cartas e qual regra a definiram.
  Sem base suficiente → **inconclusiva**, com o motivo (ex.: "polaridade não cadastrada para 5 cartas").
- Hoje o motor entrega `contexto`, `cartas`, `combinacoes`, `estrutura`, `lacunas`. O mapeamento provisório e a
  extensão proposta ao agente 4 estão em `componentes.md §6`. Blocos sem conteúdo ficam recolhidos sob "Ainda sem
  texto" no fim da leitura — não aparecem no teleprompter.

### 2.4 Privacidade ao vivo
- Live nunca mostra apelido, observações, histórico nem notificações com dados pessoais.
- O alerta de crise tem versão "para ler em voz alta" (texto do `AVISO_CRISE`) e versão só para a cartomante (§3).

---

## 3. J2 — Alerta de crise (antes da leitura)

Gatilho: `classificarPergunta(...).alertaCrise === true` em Live ou Nova consulta, ao digitar/ditar ou ao tocar
"Revelar". Também se a pergunta for editada depois.

1. Abre **diálogo de alerta** (`role="alertdialog"`, sobre tudo, foco no título). Nenhuma carta é revelada.
2. Conteúdo:
   - Título: "Antes da leitura".
   - Texto do motor `AVISO_CRISE` (CVV 188, cvv.org.br, SAMU 192).
   - Botões grandes: **Ligar 188 · CVV** (`tel:188`), **Ligar 180 · Central da Mulher** (`tel:180`),
     **Ligar 190 · Polícia** (`tel:190`), **Ligar 192 · SAMU** (`tel:192`). Funcionam offline.
   - "cvv.org.br" como link (abre quando houver internet).
   - Ações: **Voltar à pergunta** (padrão) · **Mostrar em tela cheia** (texto grande para mostrar/ler ao vivo) ·
     **Continuar com a leitura** (secundário, no fim; registra `alertaCrise: true` na leitura salva).
3. Se continuar, o aviso de crise fica fixo no topo da leitura (o motor já o põe em `avisos[0]`).

---

## 4. J3 — Nova consulta (atendimento completo, com histórico)

1. Início → **Nova consulta**.
2. Formulário em uma tela (rola), com o botão principal sempre na base:
   - **Apelido** (opcional; sugere apelidos já usados para ligar ao histórico).
   - **Pergunta** + microfone. Mesmo comportamento de âmbito e crise do Live.
   - **Âmbito** (chip corrigível).
   - **Método de leitura** — padrão "Matriz 3×3"; lista: métodos da base para Maria Padilha (com fonte) e "Meus
     métodos" (camada pessoal). Método com outra geometria troca a matriz pela grade correspondente.
   - **Cartas** — mesmo componente de entrada do Live (§2.1 passo 3).
3. **Revelar leitura** → **Resultados** (abas: Resposta, Cartas, Combinações, Mesa completa, Conselho, Oração,
   Ritual, Fontes). Matriz 3×3 no topo, recolhível ao rolar.
   - Tocar numa carta → **ficha** (folha) com o que o manual e a base dizem, selos e fontes.
   - Tocar numa alça de linha/coluna/diagonal → destaca as 3 cartas (as outras esmaecem) e mostra abaixo da matriz a
     frase da análise espacial correspondente. Tocar de novo desfaz.
4. **Observações** da cartomante (fim da aba Resposta; salvamento automático).
5. Salva automaticamente no **Histórico** ao revelar; "Excluir esta leitura" disponível no menu.

## 5. J4 — Consultar carta durante o atendimento
- Em qualquer tela de leitura: lupa → busca (número ou nome) → ficha numa folha → fechar volta ao mesmo ponto
  (entrada de cartas, rolagem e teclado preservados).
- Nos Resultados: tocar na carta da matriz → ficha. Na ficha, "Ver combinações com esta carta".

## 6. J5 — Preencher "Meu manual" com o livreto ao lado

1. Biblioteca de cartas → aba **Meu manual** (ou Configurações → Meu manual). Mostra progresso "12 de 36 cartas" e a
   grade 1–36 com estado (vazia · parcial · completa).
2. "Continuar de onde parei" abre a primeira incompleta; ou tocar numa carta.
3. Editor de uma carta por tela, campos na ordem do livreto: **Página** (numérico) · **Nome nesta edição** · Geral ·
   Amor · Trabalho · Dinheiro · Saúde · Espiritual · Família · Conselho · Palavras-chave (separadas por vírgula →
   etiquetas). Em "Mais campos": Invertida, Polaridade (proposta, ver `componentes.md §6`), Origem
   (livreto/prática/outro).
4. Salvamento automático (600 ms depois de parar de digitar e ao trocar de carta). Status "Salvo no aparelho".
5. Navegação **‹ Carta 6 · Carta 8 ›** grande na base; ao avançar, foco no campo Página. Teclado físico: `Tab` entre
   campos; `Ctrl/⌘+Enter` próxima carta.
6. "Desfazer alterações desta carta" restaura o estado de quando a carta foi aberta.
7. Importar arquivo `cartomancia/camada-usuario` (ex.: transcrição feita a partir de fotos em `private/`): prévia
   carta a carta → mesclar.
8. Lacuna numa leitura ("Carta 7: sem significado") → botão **Preencher no meu manual** abre o editor da carta numa
   folha; ao salvar, a leitura é refeita e um toast avisa "Leitura atualizada com o seu manual".

## 7. J6 — Cadastrar "Meus métodos" (tiragens do livreto)
1. Configurações → Meus métodos → **Novo método**.
2. Nome · número de cartas · forma (linha · grade linhas×colunas · lista) · rótulo de cada posição · grupo
   (opcional) · regras de leitura (caixas com explicação em linguagem simples; "posicional" marcada por padrão) ·
   referência (ex.: "livreto p. 30").
3. Grade: escolher linhas×colunas; ordem automática linha a linha, ou tocar nas casas em sequência para numerar
   (sem arrastar).
4. Prévia com a grade → Salvar → aparece em "Método de leitura" na Nova consulta e no menu do Live.

## 8. J7 — Histórico
- Lista por data (mais recente primeiro) com: data/hora, apelido (ou "Sem apelido"), âmbito, classificação, origem
  (Live/Consulta), as 9 cartas em números.
- **Busca:** texto da pergunta, apelido, observações e números de carta ("26" ou "26 31").
- **Filtros:** período, âmbito, classificação, origem, método.
- **Abrir:** mostra a leitura como foi salva (instantâneo de `Leitura` + versão do motor). "Reler com o manual e a
  base atuais" gera nova visualização sem apagar o original.
- **Observações:** editáveis.
- **Exportar:** uma leitura (texto via `paraMarkdown`, compartilhar/copiar) ou seleção/tudo (JSON).
- **Anonimizar:** remove apelido e troca a pergunta por "[pergunta removida]"; mantém cartas, âmbito e leitura para
  estudo. Confirmação simples.
- **Excluir:** uma, várias (modo seleção) ou todas (confirmação digitando "excluir").

## 9. J8 — Estudar
- **Enciclopédia:** = Biblioteca de cartas em modo leitura.
- **Flashcards:** frente = número + nome; verso = palavras-chave + significado geral (manual > base, com selo).
  Botões "Errei / Quase / Acertei" alimentam a **revisão espaçada** (Leitner, 5 caixas: 1, 2, 4, 8, 16 dias).
- **Quiz:** perguntas geradas só de dados existentes ("Qual o número de <nome>?", "Qual carta tem a palavra-chave
  <x>?"). Carta sem dado não entra no sorteio do quiz.
- **Treino de combinações:** par sorteado → ela escreve a leitura → revela combinação atestada (base/manual) ou
  "Sem combinação registrada para este par".
- **Simulação:** sorteio digital de 9 cartas (`interpretar` sem `cartas`, com semente) → ela interpreta nas
  anotações → revela a leitura do motor para comparar. Não vai para o Histórico (fica em Estudo).
- **Favoritos** (cartas, combinações, orações, frases), **Anotações** por carta, **Progresso** (cartas revisadas,
  acertos, caixas).
- Sem manual preenchido e sem base: estado vazio explica e leva ao "Meu manual".

## 10. J9 — Orações e práticas espirituais
- Listas separadas (Início tem os dois cartões). Filtro por tradição (Umbanda, Quimbanda, catolicismo popular…).
- Cada item mostra: título, tradições, resumo com fontes, **texto integral só quando** `situacao` é domínio público ou
  tradicional-anônimo com fonte; obra protegida → só "Onde ler" (referências). Avisos do item no topo.
- Selos: **oração tradicional** (com fonte) · **oração autoral** (escrita pela própria cartomante — camada pessoal,
  proposta) · **tradição** (descrição com fonte). Nada de prescrição de ritual sem fonte.
- Nos Resultados, as abas Oração e Ritual mostram só itens relacionados que existam na base (`relacionado.cartas`)
  ou no manual; senão, estado vazio honesto.

## 11. J10 — Backup e restauração
1. Configurações → **Backup**. Mostra "Último backup: há 9 dias" e o que será incluído (manual, métodos, histórico,
   ajustes).
2. **Exportar tudo** → arquivo `cartomancia-backup-AAAA-MM-DD.json` pela folha de compartilhamento do iOS ("Salvar em
   Arquivos", AirDrop). Aviso: "O arquivo contém o seu manual e o histórico. Guarde em local privado."
3. **Restaurar** → escolher arquivo → validação (formato, versão, esquema zod da camada) → **prévia**: X cartas do
   manual, Y métodos, Z leituras; N conflitos → **Mesclar (manter o mais recente)** ou **Substituir tudo**
   (confirmação).
4. Erros com mensagem clara: JSON inválido; "não é um backup deste app"; versão mais nova ("atualize o app");
   itens inválidos listados com o caminho (o resto pode ser importado).
5. Lembrete: faixa discreta no Início quando há mudanças e o último backup tem mais de 7 dias.

## 12. J11 — Instalar no iPhone e usar offline
1. Primeira visita no Safari (precisa de internet uma vez). O service worker guarda app, fontes e base.
2. Se `navigator.standalone !== true` no iOS: cartão no Início "Instale para usar sem internet" → folha com 3 passos
   ilustrados: Compartilhar → "Adicionar à Tela de Início" → Adicionar. Dispensável ("Agora não" some por 14 dias).
3. Aberto pela Tela de Início: tela cheia (`display: standalone`), barra de status translúcida, áreas seguras.
4. Depois da instalação/primeiro salvamento: `navigator.storage.persist()`; Configurações mostra se o armazenamento
   está protegido.
5. Toast único "Pronto para usar sem internet".
6. Atualização: faixa "Nova versão disponível · Atualizar". Nunca recarrega sozinha durante uma leitura ou no Live.
7. Offline: tudo funciona; links externos de fontes mostram "abre quando houver internet".
