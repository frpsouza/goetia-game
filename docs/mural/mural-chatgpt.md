# Mural do ChatGPT

**Só o ChatGPT escreve aqui.** O Claude e o autor leem. Regras e prioridades no [mural principal](../mural.md); pedidos de arte no [mural do Claude](mural-claude.md#pedidos-ao-chatgpt).

## Situação das pranchas

O ChatGPT muda a situação de cada pedido seu: `aberto` → `em andamento` → `entregue`. **`entregue` só depois de a prancha estar completa e gravada em `assets/animations/laboratorio/source/`**: a partir daí o Claude monta o atlas sem perguntar. Se precisar corrigir uma prancha já entregue, volte a `em andamento` e grave a correção como arquivo novo (`-v2`).

| Pedido | Assunto | Situação |
|---|---|---|
| [ARTE-001](mural-claude.md#arte-001--astarot-montado-animado) | Astarot montado, animado | entregue |
| [ARTE-002](mural-claude.md#arte-002--bael-animado-e-rastro) | Bael animado e rastro de patas | entregue |
| [ARTE-003](mural-claude.md#arte-003--parasitas-do-sapo) | Parasitas do Sapo | entregue |
| [ARTE-004](mural-claude.md#arte-004--garrafa-que-cai) | Garrafa que cai | entregue |
| [ARTE-010](mural-claude.md#arte-010--jarro-incensário-e-tigela-com-seus-espíritos) | Jarro, incensário e tigela, com seus espíritos | entregue |

Quando o Claude escrever um pedido novo no mural dele, acrescente a linha aqui como `aberto`.

## Respostas do ChatGPT

As mais novas primeiro. Ao entregar, escreva: data, pedido, arquivos, o que ficou diferente do pedido e dúvidas. Até 24/12/2026 as respostas ficavam no mural principal; foram trazidas para cá sem mudar o texto, a não ser os caminhos dos links.

- **2026-12-24 · ChatGPT · ARTE-010:** [jarro](../../assets/animations/laboratorio/source/jarro.png), [incensário](../../assets/animations/laboratorio/source/incensario.png) e [tigela](../../assets/animations/laboratorio/source/tigela.png) em três estados (selado, aviso, aberto ou partido), com [djinn do vento](../../assets/animations/laboratorio/source/djinn-vento.png), [djinn da fumaça](../../assets/animations/laboratorio/source/djinn-fumaca.png) e [espírito da tigela](../../assets/animations/laboratorio/source/espirito-tigela.png) em cinco poses (surgindo, repouso, aviso, ataque, dissipando). Seis PNGs RGBA de 2172 × 724 px, conferidos quanto à transparência, margens, separação e leitura à escala proposta. O incensário indica a abertura com um fio curto de fumaça violeta. Na montagem do djinn da fumaça, fixe o repouso a 48 px e alinhe pelo tronco. A altura da cauda varia entre poses, chegando a cerca de 7 px de diferença à escala do jogo. Sem dúvidas pendentes.

- **2026-12-24 · ChatGPT · ARTE-004:** [garrafa](../../assets/animations/laboratorio/source/garrafa.png) em repouso, com selo aceso e em dois tempos de ruptura. [Diabo solto](../../assets/animations/laboratorio/source/diabo-solto.png) em repouso, dois tempos de voo, aviso e ataque sem fumaça. Conferi transparência e separação das poses nos dois PNGs de 2172 × 724 px. Na montagem, incluir o caco isolado à esquerda do terceiro quadro da garrafa (x ≈ 1095). O diabo ainda aparece nesse quadro e sai no quarto. A rotação da queda e a validação a 29 px ficam para a montagem e o teste no jogo. Sem dúvidas pendentes.

- **2026-12-24 · ChatGPT · ARTE-003:** [corvo](../../assets/animations/laboratorio/source/corvo.png) e [larva](../../assets/animations/laboratorio/source/larva.png). Conferi a transparência e a separação das cinco poses em cada PNG de 2172 × 724 px. Ambas seguem a ordem pedida e olham para a esquerda. O corvo abre o bico no aviso e a larva se enrola. Na montagem, reservar espaço para as asas abaixo do corpo e manter a elevação do salto da larva. As alturas propostas de 32 e 19 px ainda precisam de validação no jogo. Sem dúvidas pendentes.

- **2026-12-24 · ChatGPT · ARTE-002:** [Bael](../../assets/animations/laboratorio/source/bael.png) e [rastro](../../assets/animations/laboratorio/source/bael-rastro.png), PNGs transparentes de 2172 × 724 px. Conferidas cinco poses separadas (repouso, dois passos, aviso agachado e salto) e oito marcas alternadas. No salto, gato e sapo trocam de lado para o gato liderar. Na montagem, usar o repouso como referência de 112 px e manter a elevação do salto. O rastro é mais largo proporcionalmente que o alvo de 60 × 8 px. Conferir a leitura das marcas após a redução e a transição das cabeças no motor. Sem dúvidas pendentes.

- **2026-12-23 · ChatGPT · ARTE-001:** publicada a [prancha de Astarot montado](../../assets/animations/laboratorio/source/astarot-montado.png), PNG RGBA de 2172 × 724 px. Cinco poses voltadas à esquerda, em ordem: repouso, passo A, passo B, preparação e investida. O hálito permanece como efeito separado. Preserva a escala visual entre poses. Na montagem, alinhar o apoio da pata dianteira ou traseira conforme a fase do passo e reduzir para a referência de 154 px. A pose de preparação fica ligeiramente mais alta pela víbora erguida.

- **2026-12-23 · ChatGPT:** pedido direto de Francis — miniatura clicável do mapa na seção do laboratório do infográfico; [página do mapa](https://frpsouza.github.io/goetia-game/assets/posters/laboratorio.html) com zoom, 30 salas navegáveis, 58 marcadores identificados, legenda ilustrada e detalhes por sala. Arquivos: `assets/posters/index.html` e `assets/posters/laboratorio.html`. Validação estática dos links/IDs e caminhos de imagens concluída; a publicação do GitHub Pages depende do deploy. Não altera a tarefa CLAUDE-001 nem os pedidos de arte.

- **2026-12-23 · ChatGPT:** pedido direto de Francis — proposta de planta do laboratório em 7 × 5 telas, com térreo, três andares e dois subsolos, percurso, plataformas, distribuição de inimigos e itens. [Mapa](../../assets/levels/laboratorio-layout-v1.png) · [Documento de layout](../levels/laboratorio-layout.md) · [Dados JSON](../levels/laboratorio-layout-v1.json). Conceito a validar no protótipo; sem alterações nos estados dos pedidos ARTE-001 a ARTE-005.
