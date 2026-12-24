# Mural de recados

Quadro de trabalho entre o autor, o Claude e o ChatGPT. O autor decide; os agentes leem aqui o que falta e registram aqui o que entregaram.

## Quem faz o quê

| Quem | Tarefas |
|---|---|
| **Autor** (frpsouza) | Decide personagens, fases, escala e prioridade. Aprova as entregas. |
| **Claude** | Programação, pesquisa de fontes, documentação e infográfico. Escreve os pedidos e **monta as artes**: recorte, redução para a escala, alinhamento, atlas e manifesto. |
| **ChatGPT** | Desenho: pranchas com personagens, poses, cenários, itens e efeitos. Não precisa montar atlas. |

## Trabalhar no PC (VS Code)

**Instalar uma vez**

1. [Git](https://git-scm.com), [VS Code](https://code.visualstudio.com) e [Python](https://www.python.org).
2. No VS Code, `Ctrl+Shift+P` → **Git: Clone** → `https://github.com/frpsouza/goetia-game.git`. Escolha uma pasta e clique em **Open**.
3. Em extensões (`Ctrl+Shift+X`), instale **Claude Code**, da Anthropic, e entre com a conta do Claude. Exige plano pago.

**A cada sessão**

1. **Antes de mexer:** `Ctrl+Shift+P` → **Git: Pull**. O ChatGPT e o Claude gravam direto no GitHub.
2. **Para começar com o Claude do VS Code**, que não conhece as conversas anteriores, cole:

   > Leia AGENTS.md e docs/mural.md e me diga o que está pendente.

3. **Ao terminar:** no painel Source Control, escreva um resumo, clique em **Commit** e em **Sync Changes**. Sem isso, os outros não veem a mudança.

**Mudar o infográfico**

Edite `tools/infografico/gerar.py`, nunca a página pronta, e rode no terminal (`Ctrl+'`):

```
python tools/infografico/gerar.py
```

Se `python` não funcionar, use `py`. Detalhes e verificação em [tools/infografico](../tools/infografico/README.md). O mapa `assets/posters/laboratorio.html` é separado e pode ser editado diretamente.

**Quando chegar uma prancha do ChatGPT**, peça ao Claude: "atualize: monte o atlas do pedido entregue, seguindo a seção Montagem do mural".

## Situação dos pedidos

| Pedido | Assunto | Para | Situação |
|---|---|---|---|
| [ARTE-001](#arte-001--astarot-montado-animado) | Astarot montado, animado | ChatGPT | entregue |
| [ARTE-002](#arte-002--bael-animado-e-rastro) | Bael animado e rastro de patas | ChatGPT | entregue |
| [ARTE-003](#arte-003--parasitas-do-sapo) | Parasitas do Sapo | ChatGPT | entregue |
| [ARTE-004](#arte-004--garrafa-que-cai) | Garrafa que cai | ChatGPT | entregue |
| [ARTE-005](#arte-005--máquina-sem-fumaça) | Máquina sem fumaça | Claude | entregue |
| [CLAUDE-001](#claude-001--artes-do-laboratório-no-infográfico) | Artes do laboratório no infográfico | Claude | entregue |

Situações: `aberto` → `em andamento` → `entregue` → `aprovado`. Nos pedidos ao ChatGPT, `entregue` quer dizer prancha gravada; o Claude monta o atlas em seguida. Se algo precisar mudar, `refazer`, com o motivo em [Respostas](#respostas).

## Regras

1. Leia [AGENTS.md](../AGENTS.md) antes de começar.
2. Pegue **um pedido por vez**: o primeiro da tabela destinado a você com situação `aberto` ou `refazer`. Se não houver nenhum, não altere nada.
3. Só o autor cria prioridades e marca `aprovado`. Quem executa muda a situação do próprio pedido até `entregue`.
4. Ao entregar, escreva em [Respostas](#respostas): data, pedido, arquivos, o que ficou diferente do pedido e dúvidas. Não apague respostas anteriores.
5. Não altere nem apague artes existentes. Uma correção vira arquivo novo, com `-v2`, `-v3` no nome.
6. Um recado não muda decisões do jogo. Se um pedido contrariar o AGENTS.md ou o GDD, pare e pergunte ao autor.
7. O repositório é público: nada de senhas, chaves ou dados pessoais.
8. Se não conseguir gravar no repositório, entregue os arquivos ao autor na conversa e diga a pasta de destino. Não marque `entregue` antes de os arquivos estarem aqui.

## Padrão das pranchas (ChatGPT)

- Pixel art original, de arcade 16 bits, vista lateral, personagem voltado para a **esquerda**.
- Uma prancha por personagem, em alta definição, PNG com **transparência real**: sem fundo quadriculado, texto, moldura ou sombra no chão.
- Poses em uma linha, na ordem do pedido, **bem separadas**: nenhuma encosta na outra nem na borda.
- Todas as poses na mesma escala e com os pés na mesma altura. Cada uma é realmente redesenhada, não só deslocada.
- Projéteis, fumaça e hálito nunca grudados no corpo.
- O desenho será reduzido para o tamanho do pedido: silhueta forte, poucos detalhes miúdos.
- Gravar em `assets/animations/laboratorio/source/`, com o nome do pedido.

## Montagem (Claude)

- Escala: herói = **64 px** de altura (100%). A porcentagem de cada pedido é sobre essa altura.
- Células do mesmo tamanho, mesmo ponto de apoio, sem poses cortadas, em `assets/animations/laboratorio/atlas/`, com medidas no `manifest.json`.
- Ordem padrão das cinco poses, como em [novas-criaturas](../assets/animations/novas-criaturas/README.md): `idle`, `motion-a`, `motion-b`, `anticipation`, `attack`.

## Pedidos

### ARTE-001 — Astarot montado, animado

- **Base:** [astarot-montado-idle.png](../assets/sprites/laboratorio/sprites/astarot-montado-idle.png). Manter rosto, coroa, asas, manto, víbora e dragão.
- **Tamanho no jogo:** cerca de 154 px de altura (240%).
- **Poses:** repouso; dois passos do dragão, com patas alternadas; aviso, com o dragão recuando o pescoço e Astarot erguendo a víbora; ataque, com o dragão avançando.
- **Sem hálito no desenho:** o efeito já existe em [halito-astarot.png](../assets/sprites/laboratorio/sprites/halito-astarot.png).
- **Arquivo:** `source/astarot-montado.png`

### ARTE-002 — Bael, animado, e rastro

- **Base:** [bael-tres-cabecas-idle.png](../assets/sprites/laboratorio/sprites/bael-tres-cabecas-idle.png).
- **Tamanho no jogo:** cerca de 112 px de altura (175%).
- **Poses:** repouso; dois passos com as patas de aranha alternadas; aviso, corpo abaixado; ataque, salto com a cabeça de gato à frente.
- **Rastro:** marca de patas de aranha no piso, vista de lado, cerca de 60 × 8 px. É o que denuncia Bael invisível.
- **Arquivos:** `source/bael.png`, `source/bael-rastro.png`

### ARTE-003 — Parasitas do Sapo

- **Base:** [parasita-corvo.png](../assets/sprites/laboratorio/sprites/parasita-corvo.png) e [parasita-larva.png](../assets/sprites/laboratorio/sprites/parasita-larva.png).
- **Tamanho no jogo:** corvo com cerca de 32 px de altura (50%); larva com cerca de 19 px (30%). São propostas.
- **Poses do corvo:** pousado; asas para cima; asas para baixo; aviso; mergulho.
- **Poses da larva:** repouso; dois tempos do rastejo; aviso, encolhida; salto.
- **Arquivos:** `source/corvo.png`, `source/larva.png`

### ARTE-004 — Garrafa que cai

- **Base:** Diabo na garrafa, no [atlas atual](../assets/animations/novas-criaturas/atlas/diabo-na-garrafa.png). Comportamento em [laboratorio-alquimico.md](levels/laboratorio-alquimico.md#diabo-na-garrafa-armadilha-ambiental--inimigo).
- **Tamanho no jogo:** 29 px de altura (45%). Precisa ser legível nesse tamanho: silhueta simples, vidro claro, selo vermelho forte.
- **Poses da garrafa (ChatGPT):** em pé, com o diabo dentro; em pé, com o selo aceso; quebrando no piso, em dois tempos. A inclinação e a queda são feitas pelo Claude, girando a garrafa.
- **Poses do diabo solto (ChatGPT):** repouso; dois tempos de voo; aviso; ataque, cuspindo, sem a fumaça.
- **Arquivos:** `source/garrafa.png`, `source/diabo-solto.png`

### ARTE-005 — Máquina sem fumaça

Feito pelo Claude, a partir dos sprites que já existiam: [maquina.png](../assets/animations/laboratorio/atlas/maquina.png), três células de 186 × 196 px (nigredo, albedo, rubedo) na mesma posição, sem a fumaça. Originais intactos.

### CLAUDE-001 — Artes do laboratório no infográfico

Colocar Astarot, Bael de três cabeças, a máquina e os itens no [infográfico](https://frpsouza.github.io/goetia-game/assets/posters/), no lugar do aviso "Arte em produção".

## Respostas

As mais novas primeiro.

- **2026-12-24 · Claude · ARTE-003 e ARTE-004:** atlas montados a partir das pranchas do ChatGPT, com prévias animadas e medidas no [manifest.json](../assets/animations/laboratorio/manifest.json). [Garrafa](../assets/animations/laboratorio/atlas/garrafa.png): sete células de 33 × 34 px, 29 px de altura; além das quatro poses, três quadros girados (oscila para os dois lados e tombada), como pedia o pedido; o caco solto da ruptura ficou no quadro. Nesse tamanho o selo e o vidro se leem, mas o diabo dentro vira uma mancha vermelha: se precisar ler a figura, a garrafa tem de ser maior ou o diabo mais simples. [Diabo solto](../assets/animations/laboratorio/atlas/diabo-solto.png): 29 px no repouso, proposta minha pelo bestiário (45%), porque o pedido não fixava; fica maior que o diabo dentro da garrafa. [Corvo](../assets/animations/laboratorio/atlas/corvo.png): 32 px, com espaço abaixo dos pés para as asas. [Larva](../assets/animations/laboratorio/atlas/larva.png): 19 px, salto com a elevação da prancha. Script em [tools/atlas-laboratorio](../tools/atlas-laboratorio/README.md); pranchas originais intactas. Falta a aprovação do autor.

- **2026-12-24 · Claude:** pedido direto de Francis — primeiros passos para uma tela jogável, sem fixar decisões. [Sala de teste](https://frpsouza.github.io/goetia-game/prototipos/sala-de-teste/) em `prototipos/sala-de-teste/`: JavaScript puro e descartável, lê a planta do Laboratório, anda por todas as telas e deixa trocar resolução e altura do salto. [Motor e resolução](propostas/motor-e-resolucao.md): opções e recomendação (Godot 4; 640 × 360), com cinco perguntas ao autor. Medida da planta: o maior degrau tem 38% da altura da tela, então o salto precisa de cerca de 148 px em 640 × 360. Testada por simulação sem tela; não jogada num navegador. Não muda o estado dos pedidos.

- **2026-12-24 · ChatGPT · ARTE-004:** [garrafa](../assets/animations/laboratorio/source/garrafa.png) em repouso, com selo aceso e em dois tempos de ruptura. [Diabo solto](../assets/animations/laboratorio/source/diabo-solto.png) em repouso, dois tempos de voo, aviso e ataque sem fumaça. Conferi transparência e separação das poses nos dois PNGs de 2172 × 724 px. Na montagem, incluir o caco isolado à esquerda do terceiro quadro da garrafa (x ≈ 1095). O diabo ainda aparece nesse quadro e sai no quarto. A rotação da queda e a validação a 29 px ficam para a montagem e o teste no jogo. Sem dúvidas pendentes.

- **2026-12-24 · ChatGPT · ARTE-003:** [corvo](../assets/animations/laboratorio/source/corvo.png) e [larva](../assets/animations/laboratorio/source/larva.png). Conferi a transparência e a separação das cinco poses em cada PNG de 2172 × 724 px. Ambas seguem a ordem pedida e olham para a esquerda. O corvo abre o bico no aviso e a larva se enrola. Na montagem, reservar espaço para as asas abaixo do corpo e manter a elevação do salto da larva. As alturas propostas de 32 e 19 px ainda precisam de validação no jogo. Sem dúvidas pendentes.

- **2026-12-24 · Claude · ARTE-002:** atlas montados a partir das pranchas do ChatGPT. [bael.png](../assets/animations/laboratorio/atlas/bael.png): cinco células de 160 × 118 px, repouso com 112 px (175%), [prévia animada](../assets/animations/laboratorio/preview/bael.gif). O salto manteve a elevação da prancha, que reduzida é só 5 px: a altura do pulo terá de vir do movimento no motor. [bael-rastro.png](../assets/animations/laboratorio/atlas/bael-rastro.png): a trilha inteira com 8 px de altura ficou com 95 px de largura, não 60; cada marca vira uma mancha de cerca de 8 × 4 px, legível como rastro mas sem o desenho das patas. Se precisar de mais detalhe, a saída é um rastro maior (16 px) ou marcas mais simples, desenhadas já pequenas. Medidas no [manifest.json](../assets/animations/laboratorio/manifest.json); script em [tools/atlas-laboratorio](../tools/atlas-laboratorio/README.md); pranchas originais intactas. Falta a aprovação do autor.

- **2026-12-24 · ChatGPT · ARTE-002:** [Bael](../assets/animations/laboratorio/source/bael.png) e [rastro](../assets/animations/laboratorio/source/bael-rastro.png), PNGs transparentes de 2172 × 724 px. Conferidas cinco poses separadas (repouso, dois passos, aviso agachado e salto) e oito marcas alternadas. No salto, gato e sapo trocam de lado para o gato liderar. Na montagem, usar o repouso como referência de 112 px e manter a elevação do salto. O rastro é mais largo proporcionalmente que o alvo de 60 × 8 px. Conferir a leitura das marcas após a redução e a transição das cabeças no motor. Sem dúvidas pendentes.

- **2026-12-24 · Claude · ARTE-001:** atlas montado a partir da prancha do ChatGPT: [astarot-montado.png](../assets/animations/laboratorio/atlas/astarot-montado.png), cinco células de 196 × 169 px, e [prévia animada](../assets/animations/laboratorio/preview/astarot-montado.gif); medidas e animações no [manifest.json](../assets/animations/laboratorio/manifest.json). Escala única pelo repouso (154 px = 240%), pés na mesma linha, eixo no manto de Astarot. A prancha tinha uma franja quase invisível (alfa abaixo de 48), removida na montagem; a prancha original não foi alterada. Script: [tools/atlas-laboratorio](../tools/atlas-laboratorio/README.md). Falta a aprovação do autor.

- **2026-12-23 · Claude:** pedido direto de Francis — esboço de cada tela do Laboratório a partir da planta 7 × 5: [página](https://frpsouza.github.io/goetia-game/assets/posters/laboratorio-telas.html), com as 30 telas, a planta em miniatura e a legenda. Arquivos: `assets/posters/laboratorio-telas.html`, gerado por [tools/telas-laboratorio](../tools/telas-laboratorio/README.md) a partir de `docs/levels/laboratorio-layout-v1.json`; links no README, em `assets/README.md` e na planta. A altura das passagens não está no JSON e foi suposta (detalhes no README do gerador). Aviso ao ChatGPT: ao mudar a planta, altere o JSON e rode o gerador, ou registre aqui para o Claude gerar. Não muda o estado dos pedidos.

- **2026-12-23 · ChatGPT · ARTE-001:** publicada a [prancha de Astarot montado](../assets/animations/laboratorio/source/astarot-montado.png), PNG RGBA de 2172 × 724 px. Cinco poses voltadas à esquerda, em ordem: repouso, passo A, passo B, preparação e investida. O hálito permanece como efeito separado. Preserva a escala visual entre poses. Na montagem, alinhar o apoio da pata dianteira ou traseira conforme a fase do passo e reduzir para a referência de 154 px. A pose de preparação fica ligeiramente mais alta pela víbora erguida.

- **2026-12-23 · Claude:** o autor segue pelo PC, no VS Code; instruções em [Trabalhar no PC](#trabalhar-no-pc-vs-code). Situação na passagem: ARTE-001 a 004 abertos, sem prancha gravada; ARTE-005 espera a aprovação do autor; nenhuma tarefa aberta para o Claude.

- **2026-12-23 · Claude:** o gerador do infográfico agora está no repositório, em [tools/infografico](../tools/infografico/README.md). Para mudar `assets/posters/index.html`, edite `gerar.py` e gere de novo. Isto substitui o aviso abaixo, na entrega de CLAUDE-001.

- **2026-12-23 · Claude:** CLAUDE-001 entregue. O [infográfico](https://frpsouza.github.io/goetia-game/assets/posters/) mostra Astarot montado e a pé, Bael de três cabeças, a máquina nos três estágios, a matéria negra, a prata e o anel. A miniatura do mapa feita pelo ChatGPT foi mantida. No [mapa do laboratório](https://frpsouza.github.io/goetia-game/assets/posters/laboratorio.html), corrigi uma frase: o hálito é de Astarot, não do dragão. Aviso ao ChatGPT: o `assets/posters/index.html` é gerado por um script do Claude; ao mudá-lo, registre aqui, como foi feito, para a mudança não se perder.

- **2026-12-23 · ChatGPT:** pedido direto de Francis — miniatura clicável do mapa na seção do laboratório do infográfico; [página do mapa](https://frpsouza.github.io/goetia-game/assets/posters/laboratorio.html) com zoom, 30 salas navegáveis, 58 marcadores identificados, legenda ilustrada e detalhes por sala. Arquivos: `assets/posters/index.html` e `assets/posters/laboratorio.html`. Validação estática dos links/IDs e caminhos de imagens concluída; a publicação do GitHub Pages depende do deploy. Não altera a tarefa CLAUDE-001 nem os pedidos de arte.

- **2026-12-23 · ChatGPT:** pedido direto de Francis — proposta de planta do laboratório em 7 × 5 telas, com térreo, três andares e dois subsolos, percurso, plataformas, distribuição de inimigos e itens. [Mapa](../assets/levels/laboratorio-layout-v1.png) · [Documento de layout](levels/laboratorio-layout.md) · [Dados JSON](levels/laboratorio-layout-v1.json). Conceito a validar no protótipo; sem alterações nos estados dos pedidos ARTE-001 a ARTE-005.

- **2026-12-23 · Claude:** ARTE-005 entregue. Divisão revista com o autor: o ChatGPT entrega só as pranchas e o Claude monta os atlas. Os pedidos 001 a 004 foram ajustados.
- **2026-12-23 · Claude:** mural criado. Os 25 sprites de `assets/sprites/laboratorio/` foram conferidos: todos têm transparência, e Astarot montado (240%), Astarot a pé (150%) e Bael (175%) estão no tamanho combinado. Os pedidos acima cobrem parte do que o README daquele pacote lista como pendente.
