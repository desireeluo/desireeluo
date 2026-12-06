# Componentes — React + TypeScript + Tailwind v4

_Agente 6 · 2026-12-06. Inventário para o agente 7. Tipos do motor: `src/engine/tipos.ts`; camada pessoal:
`src/schema/usuario.ts`; base: `src/kb/tipos.ts`._

## 1. Base técnica

- **Tailwind v4 (CSS-first):** cores e tamanhos de `tokens.json` viram variáveis CSS (`--c-fundo`, `--c-texto`, …)
  em `:root` (tema escuro, padrão) e `[data-tema="claro"]`, expostas por `@theme`:
  ```css
  @theme { --color-fundo: var(--c-fundo); --color-texto: var(--c-texto); --color-dourado: var(--c-dourado);
           --color-vinho: var(--c-vinho); /* … um por token de cor */
           --font-titulo: "Cormorant Garamond Variable", Georgia, serif; --font-texto: system-ui, -apple-system, sans-serif; }
  ```
  Uso: `bg-fundo text-texto`, `font-titulo`. Proibido usar hex solto nos componentes (o agente 8 pode verificar com grep).
- **Variantes:** `motion-safe:` / `motion-reduce:` para toda animação; classe `.reduzir-movimento` na raiz (ajuste do
  app) espelha `prefers-reduced-motion`.
- **Ícones:** `lucide-react` (traço 1.5px). Ícone decorativo `aria-hidden`; ícone sozinho em botão exige `aria-label`.
- **Arrastar:** `@dnd-kit/core` + sensores de toque **e teclado** (alternativa obrigatória "Trocar com…").
- **Dados:** IndexedDB (ex.: `idb`), stores `camada` (uma `CamadaUsuario` de `maria-padilha`), `leituras`, `estudo`,
  `ajustes`, `rascunho`. Base carregada uma vez e validada com `validarBase`.
- **Motor:** chamar `interpretar(pedido, base)` de forma síncrona (rápido); envolver em `try/catch` — a mensagem de
  `Error` já vem em pt-BR e vai para a interface sem alteração.

## 2. Tipos do app (sugestão para `src/app/tipos.ts`)

```ts
import type { Leitura, PedidoLeitura } from "../engine/tipos";
import type { Tema } from "../schema/comum";
import type { CamadaUsuario } from "../schema/usuario";

export type Selo = "manual" | "pessoal" | "fonteComplementar" | "tradicao"
                 | "expansaoSistema" | "oracaoTradicional" | "oracaoAutoral";
export type ValorOracular = "afirmativa" | "tendenciaAfirmativa" | "negativa" | "tendenciaNegativa"
                          | "condicional" | "contraditoria" | "inconclusiva";
export type BlocoId = "resposta-imediata" | "abertura" | "mesa-revela" | "cartas" | "combinacoes"
  | "analise-espacial" | "atencao" | "favoraveis" | "tendencia" | "conselho-pratico" | "conselho-espiritual"
  | "encerramento" | "oracao" | "pratica-simbolica" | "pergunta-complementar";
export type Estilo = "direto" | "mistico-poetico" | "profundo-filosofico";

/** Entrada de uma posição durante a montagem da mesa (null = vazia). */
export type Posicao = { carta: string; invertida?: false } | null;

export interface LeituraSalva {
  id: string;
  criadaEm: string;            // ISO
  origem: "live" | "consulta" | "simulacao";
  apelido?: string;            // removido ao anonimizar
  pedido: Omit<PedidoLeitura, "camada">;  // cartas já como ids canônicos "mp-NN"
  leitura: Leitura;            // instantâneo (guarda versaoMotor)
  observacoes: string;
  anonimizada: boolean;
}

export interface Ajustes {
  tema: "escuro" | "claro"; escalaTexto: 1 | 1.15 | 1.3 | 1.5; reduzirMovimento: "sistema" | "sim" | "nao";
  respostaPadrao: "curta" | "aprofundada"; estiloPadrao: Estilo;
  live: { salvarAutomatico: boolean; telaAcesa: boolean; velocidadeTeleprompter: 1 | 2 | 3 | 4 | 5 };
  ditadoApp: boolean; metodoPadrao: string; ultimoBackup?: string; instalacaoDispensadaAte?: string;
}

export interface Backup {
  formato: "cartomancia/backup"; versao: 1; exportadoEm: string; app: string;
  camada: CamadaUsuario; leituras: LeituraSalva[]; estudo: unknown; ajustes: Ajustes;
}
```

## 3. Derivações (funções puras em `src/app/derivar.ts`, testáveis)

| Função | Entrada → saída | Regra |
|---|---|---|
| `seloDaFrase(f, base, camada)` | `Frase` → `Selo` | `origem "usuario"`: `SignificadoUsuario.origem === "livreto"` → `manual`; senão `pessoal`. `origem "base"`: ref para `EntradaEspiritual` tipo `oracao` com `texto_integral` → `oracaoTradicional`; tipos `tradicao/pratica/ritual/entidade/historia` → `tradicao`; resto → `fonteComplementar`. `origem "regra"` e `"estrutura"` → `expansaoSistema`. Oração da camada pessoal (proposta §6) → `oracaoAutoral`. |
| `blocosDaLeitura(l)` | `Leitura` → `{id: BlocoId; frases: Frase[]}[]` | usa `l.blocos` se existir (§6); senão mapa provisório: `contexto`→`mesa-revela`, `cartas`→`cartas`, `combinacoes`→`combinacoes`, `estrutura`+`mesa-real`→`analise-espacial`; demais blocos vazios. |
| `versaoCurta(blocos)` | → blocos | só os blocos marcados "curta" em `fluxos.md §2.3`, 1ª frase de cada (cartas: 1 frase por carta; combinações: 2). |
| `celulasDestacadas(alvo, cartas)` | `"L1".."L3" \| "C1".."C3" \| "D1" \| "D2"` + `CartaNaLeitura[]` → índices | por `linha`/`coluna`; D1 = (0,0)(1,1)(2,2); D2 = (0,2)(1,1)(2,0). |
| `frasesDoAlvo(alvo, secoes)` | → `Frase[]` | frases da seção `estrutura` cujos `refs` incluem `campo: "regra:linhas"`/`"regra:colunas"`/`"regra:diagonais"` **e** cujas cartas batem com o alvo; vazio → mensagem "método não declara…". |
| `cartasDaFrase(f, cartas)` | `Frase` → índices | refs `tipo "carta"` (id → `CartaNaLeitura.carta`) e `tipo "posicao"` (`"<tiragem>#<n>"`). Usado para destacar na matriz ao tocar numa frase. |
| `cartaDaLacuna(texto)` | `string` → `mp-NN?` | regex `/\((mp-\d{2})\)/`; provisório até lacunas estruturadas (§6). |
| `analisarSequencia(txt)` | `"31, 26 28"` → `(number\|string)[]` | separa por `[,;.\s]+`; cada item vai para `resolverCarta`. |
| `autoavanco(buffer)` | dígitos → `"confirmar" \| "esperar" \| "invalido"` | 1º dígito 4–9 confirma; 1–3 espera; 2 dígitos: 1–36 confirma, senão inválido; `0` sozinho inválido. |
| `tempoDeFala(texto)` | → segundos | palavras ÷ 2,5 (150 palavras/min); exibido como "~25 s". |

## 4. Inventário

### 4.1 Estrutura e navegação
| Componente | Props principais | Notas |
|---|---|---|
| `AppShell` | `children`, `semNav?: boolean` | áreas seguras, link "Pular para o conteúdo", `RegiaoAoVivo` global |
| `BarraTopo` | `titulo`, `onVoltar?`, `acoes?: ReactNode`, `variante?: "padrao" \| "tarefa"` | "tarefa" mostra ✕ Fechar |
| `NavInferior` | `atual: "inicio" \| "live" \| "historico" \| "mais"` | 56px + safe-area; `aria-current="page"` |
| `Folha` | `aberta`, `titulo`, `onFechar`, `altura?: "meia" \| "cheia"`, `children` | `role="dialog"`, `aria-modal`, foco preso e devolvido; botão Fechar sempre |
| `Dialogo` | `aberto`, `titulo`, `descricao`, `acoes`, `alerta?: boolean` | `alerta` → `role="alertdialog"` |
| `Toast` | `mensagem`, `acao?: {rotulo, onClick}`, `duracao=6000` | `role="status"`; pausa ao focar |
| `RegiaoAoVivo` / `useAnunciar()` | `anunciar(msg, "polite" \| "assertive")` | uma região polite + uma assertive no shell |
| `Aviso` | `tipo: "info" \| "aviso" \| "perigo" \| "sucesso"`, `titulo?`, `children`, `acao?` | ícone + texto; nunca só cor |
| `EstadoVazio` | `titulo`, `texto`, `acao?` | |
| `EstadoErro` | `mensagem`, `onTentar?`, `acaoSecundaria?` | |
| `Esqueleto` | `linhas`, `forma?: "texto" \| "carta" \| "cartao"` | sem brilho em movimento reduzido |
| `CartaoInicio` | `titulo`, `descricao?`, `icone`, `destaque?: boolean`, `href` | `destaque` = Modo Live (bordô + moldura) |
| `Ornamento` | `tipo: "fio" \| "cantoneira" \| "losango"` | SVG `aria-hidden`, dourado |

### 4.2 Pergunta e preparação
| Componente | Props | Mapeia |
|---|---|---|
| `CampoPergunta` | `valor`, `onMudar`, `onClassificar(c: Classificacao)` (tipo de `engine/classify.ts`), `ditado: boolean` | chama `classificarPergunta` (debounce 400 ms); devolve `{tema, evidencias, alertaCrise}` |
| `BotaoDitado` | `onTexto(parcial, final)`, `lang="pt-BR"`, `desabilitado?` | Web Speech API; sem API → dica do teclado |
| `ChipAmbito` | `tema: Tema`, `origem: Leitura["temaOrigem"]`, `evidencias?: string[]`, `onCorrigir(t: Tema)` | rótulos pt-BR: Geral, Amor, Trabalho, Dinheiro, Saúde, Espiritual, Família |
| `SeletorMetodo` | `tiragensBase: Tiragem[]`, `tiragensUsuario: Tiragem[]`, `valor: string`, `onMudar` | filtra `baralhos.includes("maria-padilha")`; passa o **objeto** `Tiragem` ao motor quando for da camada |
| `AlertaCrise` | `aberto`, `texto = AVISO_CRISE`, `onVoltar`, `onContinuar`, `onTelaCheia` | botões `tel:188/180/190/192`; `role="alertdialog"` |
| `CampoApelido` | `valor`, `sugestoes: string[]`, `onMudar` | combobox |

### 4.3 Mesa e entrada de cartas (núcleo do Live)
| Componente | Props | Mapeia |
|---|---|---|
| `EntradaCartas` | `tiragem: Tiragem`, `valor: Posicao[]`, `onMudar(Posicao[])`, `ativa: number`, `onAtiva(i)`, `resolver(e) => ResolucaoCarta`, `nomeDe(id) => string`, `onPronto()` | orquestra `MatrizMesa` (modo entrada), `TecladoCartas`, `CampoSequencia`, `BuscaCartaNome`, `SeletorVisual36`; bloqueia duplicadas; anuncia cada carta |
| `MatrizMesa` | `grade: {linhas, colunas}`, `celulas: (CartaNaLeitura \| {indice, linha, coluna, carta?: string})[]`, `modo: "entrada" \| "leitura" \| "recolhida" \| "grande"`, `ativa?`, `destacadas?: number[]`, `alcas?: boolean`, `onCelula(i)`, `onAlca(alvo)`, `onTrocar?(a, b)` | usa `linha`/`coluna` de `CartaNaLeitura`; sem grade → linha. Grade 3×3 padrão; suporta outras (ex.: 4×9) com o mesmo componente |
| `CartaTipografica` | `numero: number`, `nome: string`, `estado: "vazia" \| "preenchida" \| "ativa" \| "destacada" \| "esmaecida" \| "verso"`, `tamanho: "slot" \| "p" \| "m" \| "g"`, `palavrasChave?: string[]` | papel envelhecido, moldura dourada; `aria-label` "Posição 3, carta 28, <nome>" |
| `AlcaMatriz` | `alvo: "L1".."L3" \| "C1".."C3" \| "D1" \| "D2"`, `pressionada`, `onClick` | 44×44, `aria-pressed`, rótulo "Destacar linha 2" |
| `TecladoCartas` | `onDigito(d)`, `onApagar()`, `onConfirmar()`, `onModoNome()`, `tamanhoTecla: 48 \| 56` | 3×4 botões reais; o campo usa `inputmode="none"` enquanto o teclado próprio está aberto; teclado físico funciona igual |
| `CampoSequencia` | `valor`, `onAplicar(itens)` | aceita colar "31, 26, 28…"; mostra erro por item |
| `BuscaCartaNome` | `consulta`, `candidatos: {id, numero, nome, deOnde: "manual" \| "base" \| "provisorio"}[]`, `onEscolher(id)` | combobox ARIA 1.2 |
| `SeletorVisual36` | `usadas: Set<string>`, `onEscolher(id)` | folha 6×6; usadas `aria-disabled` + "na posição N" |
| `BotaoRevelar` | `pronto: boolean`, `faltam: number`, `onRevelar()` | texto "Revelar leitura (6/9)"; desabilitado com motivo visível |
| `AnimacaoRevelar` | `cartas`, `onFim()`, `pular()` | `motion-reduce` → opacidade 120 ms |

### 4.4 Leitura
| Componente | Props | Mapeia |
|---|---|---|
| `TelaLeitura` | `leitura: Leitura`, `variante: "live" \| "resultados"`, `curta`, `estilo`, `escala` | Live = feed de blocos; Resultados = `AbasResultado` |
| `ClassificacaoOracular` | `valor: ValorOracular`, `justificativa: Frase[]`, `onPorQue()` | rótulo + símbolo (`tokens.classificacao`) |
| `BlocoResposta` | `id: BlocoId`, `titulo`, `frases: Frase[]`, `destaque?: boolean`, `tempoFala?: number` | vazio → não renderiza (vai para `BlocosVazios`) |
| `FraseRastreavel` | `frase: Frase`, `selo: Selo`, `fontes: Map<string, Source>`, `onFonte(id)`, `onCarta(id)`, `onRealcar?(indices)`, `copiavel?: boolean` | texto + `SeloOrigem` + botão "Por quê?" (`aria-expanded`) → `ExplicacaoRefs` |
| `SeloOrigem` | `selo: Selo`, `compacto?: boolean` | ícone + rótulo (compacto mantém rótulo curto, ex.: "Manual"); nome acessível completo |
| `ExplicacaoRefs` | `refs: Ref[]`, `fontes`, `camada` | `Ref.tipo` → "Do seu manual · campo X (livreto p. N)" / "Base · carta mp-26 · temas.amor" / "Regra da tiragem: …" / "Técnica …"; cada `Citacao` → `CitacaoFonte` |
| `CitacaoFonte` | `citacao: Citacao`, `fonte?: Source` | "MP-003 · p. 12 · B · lido em parte"; toca → `FichaFonte` |
| `PainelAlvo` | `alvo`, `frases: Frase[]` | sob a matriz; `aria-live="polite"` |
| `AbasResultado` | `aba`, `onAba`, `contagens?` | `role="tablist"`; 8 abas roláveis; setas do teclado |
| `ListaAvisos` | `avisos: string[]`, `alertaCrise: boolean` | crise primeiro e fixo; `AVISO_GERAL` como rodapé |
| `BlocosVazios` | `ids: BlocoId[]` | "Ainda sem texto (3)" recolhido |
| `ListaLacunas` | `lacunas: string[]`, `onPreencher(id)` | botão quando `cartaDaLacuna` acha id |
| `Observacoes` | `valor`, `onMudar` | salvamento automático, status "Salvo no aparelho" (`role="status"`) |
| `BarraLeitura` | `curta`, `onCurta`, `estilo`, `onEstilo`, `escala`, `onEscala`, `onTeleprompter`, `onProxima?` | 56px + safe-area |
| `Teleprompter` | `blocos`, `indice`, `onIndice`, `escala`, `rolagem: {ligada, velocidade}`, `onFechar` | Wake Lock quando houver; zonas de toque esquerda/direita + botões reais acessíveis |
| `MenuFrase` | `frase`, `onCopiar`, `onCopiarBloco`, `onPorQue` | abre com toque longo **e** com botão "⋯" visível ao foco |

### 4.5 Cartas, manual, combinações
| Componente | Props | Mapeia |
|---|---|---|
| `ListaCartas` | `cartas: {id, numero, nome, temManual, temBase}[]`, `filtro` | 1–36 |
| `FichaCarta` | `id: string`, `carta?: Carta`, `meu?: SignificadoUsuario`, `fontes`, `onEditar()`, `onCombinacoes()` | blocos "Do seu manual" (selo manual/pessoal) e "Da base" (`TextoCitado` + fontes); `divergencias[]` lado a lado; `lacunas[]` visíveis; `nomes.originais` com `lang` |
| `TextoCitadoView` | `texto: TextoCitado` | `modo "citacao"` → aspas + "citação"; fontes em chips |
| `ProgressoManual` | `camada: CamadaUsuario`, `onCarta(id)` | grade 6×6 com estados; "12 de 36" |
| `EditorSignificado` | `id: string`, `valor?: SignificadoUsuario`, `nomeBase?: string`, `onSalvar(s: SignificadoUsuario)`, `onNavegar(-1 \| 1)` | campos = `SignificadoUsuario`; Página → `referencia: "livreto p. N"`; `palavras_chave` por vírgula; `origem` padrão `"livreto"`; `atualizado_em` ao salvar; valida com `SignificadoUsuarioSchema` |
| `CampoEtiquetas` | `valor: string[]`, `onMudar` | vírgula/Enter cria etiqueta; ⌫ remove |
| `ImportarCamada` | `onImportar(c: CamadaUsuario)` | valida `CamadaUsuarioSchema`; prévia de conflitos |
| `BuscaCombinacao` | `a?`, `b?`, `onMudar`, `resultados: Combinacao[]` | reusa `TecladoCartas`/`BuscaCartaNome` |
| `EditorMetodo` | `valor?: Tiragem`, `onSalvar(t: Tiragem)` | gera `Tiragem` com `origem: "usuario"`, `baralhos: ["maria-padilha"]`, `grade`, `posicoes`, `regras` (sem fontes) |
| `ConstrutorGrade` | `linhas`, `colunas`, `ordem: number[]`, `onMudar` | numerar por toque, sem arrastar |

### 4.6 Estudo, histórico, espiritual, configurações
| Componente | Props | Notas |
|---|---|---|
| `Flashcard` | `frente`, `verso: Frase[]`, `onResposta("errei" \| "quase" \| "acertei")` | virar: botão real; `motion-reduce` sem giro |
| `RevisaoEspacada` (hook) | `useLeitner(itens)` | caixas 1/2/4/8/16 dias, em `estudo` |
| `Quiz` | `pergunta`, `opcoes`, `correta`, `onResponder` | só com dados existentes |
| `TreinoCombinacao` | `par`, `atestadas: Frase[]` | campo "Minha leitura" antes de revelar |
| `Simulacao` | `semente?` | `interpretar` sem `cartas`; `origem: "simulacao"` |
| `ListaHistorico` | `itens: LeituraSalva[]`, `busca`, `filtros`, `selecao?` | busca por números de carta |
| `ItemHistorico` | `item: LeituraSalva` | números tabulares; selo LIVE |
| `AcoesHistorico` | `onExportar`, `onAnonimizar`, `onExcluir` | confirmações (`Dialogo`) |
| `ListaEspiritual` | `entradas: EntradaEspiritual[]`, `tipo: "oracoes" \| "praticas"`, `filtroTradicao?` | |
| `EntradaEspiritualView` | `entrada`, `fontes` | `texto_integral` só se existir; `referencias` p/ protegidos; `avisos` no topo |
| `FichaFonte` | `fonte: Source` | confiabilidade e `acesso` em linguagem simples |
| `PainelBackup` | `ultimoBackup?`, `onExportar()`, `onRestaurar(f: File)` | Web Share com arquivo; fallback download |
| `PreviaRestauracao` | `resumo`, `conflitos`, `invalidos`, `onMesclar`, `onSubstituir` | |
| `BannerInstalar` | `plataforma: "ios" \| "outro"`, `onDispensar` | iOS: folha com 3 passos |
| `AvisoAtualizacao` | `onAtualizar` | adiado durante Live |

## 5. Hooks
`useBase()` (carrega/valida, estados carregando/erro) · `useCamada()` (CRUD + salvamento automático) ·
`useLeitura(pedido)` (memoiza `interpretar`, refaz quando a camada muda) · `useRascunhoMesa()` (persiste a mesa em
andamento) · `useAjustes()` · `useWakeLock()` · `useDitado()` · `useMovimentoReduzido()` · `useAnunciar()`.

## 6. Pendências de contrato (decisão do agente 4/coordenação — a interface já prevê os dois casos)

1. **15 blocos + classificação + estilos:** hoje `Secao.id` só tem `contexto | cartas | combinacoes | estrutura |
   mesa-real | lacunas`. Proposta: `Leitura.blocos?: { id: BlocoId; titulo: string; frases: Frase[] }[]`,
   `Leitura.classificacao?: { valor: ValorOracular; frases: Frase[] }`, e `Frase.variantes?: Partial<Record<Estilo,
   string>>` **só** para frases `origem "regra"/"estrutura"`. Sem isso, a interface usa o mapa provisório (§3) e
   deixa os outros blocos vazios.
2. **Selo explícito:** opcional `Frase.selo?: Selo` calculado no motor (evita a interface ter de olhar fontes).
3. **Polaridade no manual:** `SignificadoUsuario` não tem `polaridade`; a classificação oracular precisa de
   polaridade com origem (manual ou `carta.polaridade` com fonte). Proposta: `polaridade?: "positiva" | "negativa" |
   "neutra" | "variavel"` na camada pessoal.
4. **Oração autoral:** proposta `CamadaUsuario.oracoes?: { id; titulo; texto; cartas?: string[] }[]` (selo
   `oracaoAutoral`). O app nunca gera oração.
5. **Posição de "Meus métodos":** `PosicaoSchema.significado` exige `TextoCitado` com `fontes` (mín. 1), o que impede
   texto de posição em tiragem `origem: "usuario"`. Proposta: aceitar `fontes: []` quando a tiragem é da usuária (e o
   motor marcar essas frases como `origem "usuario"`).
6. **Lacunas estruturadas:** `lacunas: string[]` obriga a interface a extrair o id por regex. Proposta:
   `{ texto: string; carta?: string; campo?: string }[]`.
7. **Classificação de risco por tipo:** o léxico só tem `alerta_crise`; para priorizar 180/190 seria preciso
   `alerta_violencia`. Até lá, o alerta mostra os quatro números.
