# ROADMAP — ARCANA · Os Segredos de Padilha

Legenda: [x] feito · [~] em andamento · [ ] a fazer. Critério geral: nada é "feito" com dados fictícios ou simulados.

## 1. Pesquisa documental [~]
- [~] Edição/autoria do baralho da usuária, manual, métodos de 9 cartas, combinações, personagens, traição (agente 1).
- [~] Maria Padilha: história documentada, Umbanda/Quimbanda, distinções, orações e práticas documentadas (agente 5).
- [ ] Conferir a lista das 36 cartas com as **fotos do manual** (depende da usuária).
- Aceite: `npm run audit:sources` sem erro; SOURCES.md gerado; lacunas declaradas.

## 2. Enciclopédia das 36 cartas [ ]
- Todos os campos da ficha; 30 âmbitos desenvolvidos; proveniência por item. Aceite: 36/36 fichas, 1080/1080 células
  de âmbito, nenhum item sem natureza; COBERTURA.md separa fonte/tradição/sistema.

## 3. Interpretações posicionais [ ]
- Métodos de 9 cartas: documentados (se a pesquisa achar), adaptações declaradas, **método matricial contextual
  avançado** (complementar) com adaptação aos 30 âmbitos. 324 relações carta×posição; 9.720 compostas.

## 4. Combinações [ ]
- Pares curados por prioridade (personagens, traição, exemplos da usuária) + composição por regra rotulada para os
  demais (630/1.260). Regras de tríade (7.140 tratadas por regra semântica).

## 5. Motor semântico [~]
- [x] Entendimento da pergunta (âmbito, tipo, pessoa, período, natureza, sensíveis, crise) — léxico local.
- [ ] Mesa 3×3: análises A–L; veredito oracular; 15 blocos; 3 estilos; curto/profundo; oração e prática por resultado.
- [ ] Caso obrigatório do casamento + testes por âmbito + propriedades (cobertura, coerência, segurança, < 1 s).

## 6. Design system [~]
- Tokens (paleta, tipografia, molduras), componentes, selos de proveniência e de veredito (agente 6).

## 7. Interface mobile [ ]
- React + TS + Vite + Tailwind; telas Início, Nova consulta, Resultados (abas), ficha da carta.

## 8. Modo Live [ ]
- Pergunta digitada/ditada → âmbito → 9 cartas (número, teclado, busca, visual, colar "31, 26, 28…", arrastar,
  bloqueio de repetição) → "Revelar leitura"; fonte maior, copiar frase, curto/profundo, teleprompter.

## 9. Orações e práticas [~]
- 16 categorias de oração, 12 de prática; tradicional (com fonte) / autoral / neutra; segurança.

## 10. Estudo [ ]
- Enciclopédia, flashcards, exercícios, quiz, combinações, simulação, posicional, comparação, revisão espaçada,
  favoritos, anotações.

## 11. Histórico e privacidade [ ]
- Salvar, buscar, filtrar, observações, exportar, excluir definitivamente, anonimizar; importação do manual privado e
  das fotos das cartas; notas pessoais.

## 12. IA opcional [ ]
- Backend seguro (chave fora do frontend), cache, limite de custo, só os dados das 9 cartas, desligável, fallback local.

## 13. Testes e auditoria [ ]
- Unitários, integração, e2e (Playwright), acessibilidade; auditoria independente (agente 8) em `docs/AUDITORIA.md`.

## 14. Instalação e publicação [ ]
- PWA instalável no iPhone; manual de uso; instruções de instalação, publicação segura, atualização da base;
  estimativa de custos. Publicação só com aprovação da usuária.
