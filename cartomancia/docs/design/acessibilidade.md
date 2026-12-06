# Acessibilidade — checklist WCAG 2.2 AA aplicada

_Agente 6 · 2026-12-06. Verificação no agente 8: axe (sem violações sérias/críticas), VoiceOver no iPhone, teclado
físico no desktop, zoom de 200%, `prefers-reduced-motion`. Contrastes: `tokens.json → contraste` (108 pares, 0
falhas)._

**Regra de ouro do briefing:** legibilidade acima de estética. Se um ornamento, textura ou animação atrapalhar a
leitura, sai.

## 1. Idioma, títulos e estrutura
- [ ] `<html lang="pt-BR">`. Nomes originais estrangeiros (`nomes.originais[].idioma`) e citações em outra língua
      ganham `lang` próprio (3.1.2).
- [ ] `document.title` por tela: "Modo Live — Maria Padilha", "Carta 26 — Biblioteca — Maria Padilha" (2.4.2).
- [ ] Marcos: `header`, `nav` (barra inferior com `aria-label="Navegação principal"`), `main`, `footer` (avisos).
- [ ] Um `h1` por tela (título visível ou visualmente oculto no Live); blocos da resposta são `h2`; frases em `p`.
- [ ] Link "Pular para o conteúdo" como primeiro foco (2.4.1).
- [ ] Ordem do DOM = ordem visual (matriz: 1→9 por linhas) (1.3.2, 2.4.3).

## 2. Foco e teclado
- [ ] Todo controle alcançável e operável por teclado físico (2.1.1); sem armadilhas fora de diálogos (2.1.2).
- [ ] Anel de foco visível: 2px `foco` + afastamento de 2px; contraste ≥ 3:1 com fundo, superfície e bordô
      (verificado: 7.2, 6.77 e 5.67 no escuro) (2.4.7, 1.4.11). Nunca `outline: none` sem substituto.
- [ ] Elemento focado nunca fica escondido sob a barra inferior, o teclado próprio ou a barra de leitura (2.4.11):
      `scroll-padding-bottom` = altura dessas barras + safe-area.
- [ ] Troca de tela: foco vai para o `h1` e o título é anunciado.
- [ ] `Folha`/`Dialogo`: foco preso, `Esc` fecha (exceto alerta de crise, que só fecha por botão), foco volta ao
      elemento que abriu.
- [ ] Alerta de crise: `role="alertdialog"`, `aria-labelledby` (título) + `aria-describedby` (texto); foco inicial no
      título; primeira ação = "Voltar à pergunta".
- [ ] Matriz: `role="grid"` com `row`/`gridcell`, tabindex itinerante; setas movem; `Enter` abre ficha (Resultados) ou
      ativa a posição (entrada); `Alt+setas` troca a carta com a vizinha (alternativa ao arrastar).
- [ ] Teclado de cartas: dígitos, `Backspace`, `Enter`/`,` funcionam do teclado físico com o campo focado.
- [ ] Abas: `role="tablist"`, setas esquerda/direita, `Home`/`End`; painel com `role="tabpanel"`.
- [ ] Teleprompter: `→`/`Espaço` avança, `←` volta, `Esc` sai; zonas de toque invisíveis têm botões equivalentes
      acessíveis ("Bloco anterior", "Próximo bloco").

## 3. Leitores de tela (VoiceOver)
- [ ] Célula da matriz: "Posição 3 de 9, linha 1, coluna 3: carta 28, <nome>". Vazia: "Posição 7, vazia".
      Ativa: acrescenta "posição ativa". Destacada: "destacada, linha 2".
- [ ] Ao colocar carta: `aria-live="polite"` "28, <nome>, posição 3. Próxima: posição 4." (uma mensagem por carta;
      sequência colada → um resumo: "9 cartas colocadas").
- [ ] Erros de entrada (inválida, duplicada): `aria-live="assertive"` + texto visível ligado ao campo por
      `aria-describedby`; `aria-invalid="true"` no campo (3.3.1).
- [ ] Revelação: um único anúncio "Leitura revelada. Resposta imediata: …" — sem anunciar cada carta virando.
- [ ] Selo: nome acessível completo ("Origem: do seu manual"). Classificação: "Classificação: tendência afirmativa"
      (símbolos ●○ são `aria-hidden`).
- [ ] "Por quê?": `button` com `aria-expanded` + `aria-controls`; o conteúdo expandido vem logo depois no DOM.
- [ ] Status de salvamento ("Salvo no aparelho"), toasts e "Copiado": `role="status"`, sem roubar o foco (4.1.3).
- [ ] Ícones decorativos (ornamentos, cantoneiras, fios) com `aria-hidden="true"`; textura via CSS.
- [ ] Botões só com ícone têm `aria-label` (🎙 "Ditar pergunta", 🔍 "Buscar carta", ⧉ "Copiar frase", ▣
      "Teleprompter", ☆ "Favoritar carta").
- [ ] Números de carta lidos como números ("26"), não como datas/telefones: evitar `tel` implícito (iOS) com
      `<meta name="format-detection" content="telephone=no">`; links de telefone só nos botões de crise.

## 4. Rótulos, formulários e erros
- [ ] Todo campo com `<label>` visível (placeholder nunca é rótulo) (1.3.1, 3.3.2). Campos do editor do manual com
      rótulo acima em telas < 430 pt.
- [ ] Inputs com `font-size ≥ 16px` (evita zoom automático do Safari) — corpo é 17px.
- [ ] Autocompletar de carta e apelido: padrão combobox ARIA 1.2 (`role="combobox"`, `aria-expanded`,
      `aria-controls`, `aria-activedescendant`, opções `role="option"`); `autocomplete="off"`.
- [ ] Mensagens de erro dizem o que fazer: "Não existe carta 37 — o baralho vai de 1 a 36" (3.3.3).
- [ ] Ações destrutivas: excluir leitura → confirmação; excluir tudo / substituir no restauro → confirmação digitada;
      limpar mesa → desfazer por 6 s (3.3.4).
- [ ] Entrada redundante (3.3.7): apelido sugerido, método e âmbito lembrados; mesa em andamento persiste se o app
      for fechado.
- [ ] Sem limite de tempo em nenhuma tarefa (2.2.1); autoavanço depende de dígitos, nunca de temporizador.

## 5. Contraste e cor
- [ ] Texto ≥ 4.5:1, texto grande ≥ 3:1, componentes/foco ≥ 3:1 — todos os pares usados estão em `tokens.json`
      (pior margem: texto secundário em folha elevada 4.65:1). Pares restritos (dourado sobre vinho 3.95, cinza
      quente sobre bordô 4.22, cinza sobre vinho 2.94, dourado sobre marfim 1.91) **não** podem ser usados para texto
      normal.
- [ ] Botão vinho sobre preto tem só 1.82:1 de contorno → borda dourada de 1px obrigatória no tema escuro.
- [ ] Cor nunca é o único código (1.4.1): selos com ícone + rótulo; classificação com rótulo + símbolo; carta
      destacada com moldura + brilho (não só o esmaecimento das outras); erro com ícone + texto; estados do manual
      (vazia/parcial/completa) com ✓/◐ + texto acessível.
- [ ] Textura do fundo ≤ 3% e verificada no pior caso (#1B171B: texto principal 12.65:1, secundário 4.91:1).
- [ ] Cartas esmaecidas (opacidade .32) são estado de destaque, não informação: seguem acessíveis e com nome lido.
- [ ] Testar com o modo "Aumentar contraste" do iOS (`prefers-contrast: more`): remover textura e brilhos, bordas
      viram 2px.

## 6. Tamanho de texto, zoom e reflow
- [ ] Unidades `rem`; ajuste do app (1 · 1.15 · 1.3 · 1.5) + "seguir o tamanho de texto do iPhone" (Texto Dinâmico
      via `font: -apple-system-body` na raiz) (1.4.4).
- [ ] `viewport` sem `maximum-scale`/`user-scalable=no`: o pinch-zoom continua livre.
- [ ] Reflow em 320 CSS px sem rolagem horizontal (1.4.10), exceto a matriz grande da aba "Mesa completa" (conteúdo
      bidimensional, permitido) — que tem a alternativa em listas (linhas/colunas/diagonais).
- [ ] Espaçamento de texto ajustável sem cortar conteúdo (1.4.12): nada com altura fixa em texto; nomes longos de
      carta quebram linha (`hyphens: auto` com `lang="pt-BR"`).
- [ ] Serifada só ≥ 20px; texto corrido sempre na sans do sistema; mínimo absoluto 13px (selos, legendas).
- [ ] Teleprompter: 44px base, até 3.5rem; máximo ~28 caracteres por linha em retrato.

## 7. Toque e uma mão
- [ ] Alvos ≥ 44×44 (meta do projeto; acima do mínimo 24×24 do 2.5.8); teclas do teclado de cartas 56px (48px no
      iPhone SE); espaço ≥ 8px entre alvos.
- [ ] Arrastar nunca é o único jeito (2.5.7): "Trocar com…" por toque, `Alt+setas` no teclado.
- [ ] Toque longo nunca é o único jeito: menu da frase também abre por botão "⋯" visível ao focar/tocar na frase.
- [ ] Gestos de deslizar (fechar folha, teleprompter) sempre têm botão equivalente (2.5.1).
- [ ] Ação acontece ao soltar o dedo e pode ser cancelada arrastando para fora (2.5.2).
- [ ] Ações principais na zona do polegar (40% inferiores); topo só para leitura e navegação.
- [ ] Orientação livre: retrato e paisagem (1.3.4); em paisagem a matriz fica à esquerda e o teclado à direita.

## 8. Movimento
- [ ] `prefers-reduced-motion: reduce` ou ajuste "Reduzir animações" → sem virada 3D, sem deslizar, sem tremor de
      erro, sem brilho pulsante; só opacidade ≤ 120 ms (2.3.3 como boa prática).
- [ ] Nada pisca mais de 3 vezes por segundo (2.3.1).
- [ ] Revelação e transições podem ser puladas com um toque; a rolagem automática do teleprompter começa desligada e
      tem pausa sempre visível (2.2.2).
- [ ] Sem rolagem suave forçada (`scroll-behavior: smooth` só em `motion-safe`).

## 9. Conteúdo, avisos e consistência
- [ ] Avisos sempre no mesmo lugar (rodapé da leitura e Configurações → Avisos) (3.2.6).
- [ ] Alerta de crise antes de qualquer carta revelada; números `tel:` funcionam offline.
- [ ] Linguagem simples nos rótulos ("Do seu manual", "Lido em parte", "Ainda sem texto") (3.1.5 como boa prática).
- [ ] Navegação consistente: barra inferior igual em todas as telas que a mostram (3.2.3); mesmos ícones para as
      mesmas funções (3.2.4).
- [ ] Nada muda de contexto só por foco ou digitação (3.2.1, 3.2.2): o âmbito detectado é sugerido no chip, não
      troca a tela; o autoavanço muda só a posição ativa e é anunciado.
- [ ] Modo Live não expõe dados pessoais (apelido, observações) — tela pode estar sendo transmitida.

## 10. Como recalcular o contraste

```js
// node: cole os pares que quiser verificar
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const L = (h) => { const [r, g, b] = [1, 3, 5].map((i) => lin(parseInt(h.slice(i, i + 2), 16) / 255));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const razao = (a, b) => { const [x, y] = [L(a), L(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
console.log(razao("#E8D8BD", "#100D10").toFixed(2)); // 13.79
```
Toda cor nova entra em `tokens.json → contraste.pares` com o uso e a razão antes de ir para o código.
