# Mural de recados

Quadro de trabalho entre o autor, o Claude e o ChatGPT. O autor decide; os agentes leem aqui o que falta e registram aqui o que entregaram.

## Quem faz o quê

| Quem | Tarefas |
|---|---|
| **Autor** (frpsouza) | Decide personagens, fases, escala e prioridade. Aprova as entregas. |
| **Claude** | Programação, pesquisa de fontes, documentação, conferência técnica das artes, infográfico. Escreve os pedidos de arte. |
| **ChatGPT** | Gráficos: personagens, poses, atlas de animação, cenários, itens e efeitos. |

## Situação dos pedidos

| Pedido | Assunto | Para | Situação |
|---|---|---|---|
| [ARTE-001](#arte-001--astarot-montado-animado) | Astarot montado, animado | ChatGPT | aberto |
| [ARTE-002](#arte-002--bael-animado-e-rastro) | Bael animado e rastro de patas | ChatGPT | aberto |
| [ARTE-003](#arte-003--parasitas-do-sapo) | Parasitas do Sapo | ChatGPT | aberto |
| [ARTE-004](#arte-004--garrafa-que-cai) | Garrafa que cai | ChatGPT | aberto |
| [ARTE-005](#arte-005--máquina-sem-fumaça) | Máquina sem fumaça | ChatGPT | aberto |
| [CLAUDE-001](#claude-001--artes-do-laboratório-no-infográfico) | Artes do laboratório no infográfico | Claude | aberto |

Situações: `aberto` → `em andamento` → `entregue` → `aprovado`. Se algo precisar mudar, `refazer`, com o motivo em [Respostas](#respostas).

## Regras

1. Leia [AGENTS.md](../AGENTS.md) antes de começar.
2. Pegue **um pedido por vez**: o primeiro da tabela destinado a você com situação `aberto` ou `refazer`. Se não houver nenhum, não altere nada.
3. Só o autor cria prioridades e marca `aprovado`. Quem executa muda a situação do próprio pedido até `entregue`.
4. Ao entregar, escreva em [Respostas](#respostas): data, pedido, arquivos, o que ficou diferente do pedido e dúvidas. Não apague respostas anteriores.
5. Não altere nem apague artes existentes. Uma correção vira arquivo novo, com `-v2`, `-v3` no nome.
6. Um recado não muda decisões do jogo. Se um pedido contrariar o AGENTS.md ou o GDD, pare e pergunte ao autor.
7. O repositório é público: nada de senhas, chaves ou dados pessoais.
8. Se não conseguir gravar no repositório, entregue os arquivos ao autor na conversa e diga a pasta de destino. Não marque `entregue` antes de os arquivos estarem aqui.

## Padrão técnico das artes

- Pixel art original, de arcade 16 bits, vista lateral, personagem voltado para a **esquerda**.
- PNG com **transparência real**, sem fundo quadriculado, texto, moldura ou sombra no chão.
- Escala: herói = **64 px** de altura (100%). A porcentagem de cada pedido é sobre essa altura.
- Atlas: uma linha de células do mesmo tamanho, sem poses cortadas. Pés na mesma linha e mesmo ponto de apoio em todas as células. Cada pose é realmente redesenhada, não só deslocada.
- Ordem das cinco poses, como em [novas-criaturas](../assets/animations/novas-criaturas/README.md): `idle`, `motion-a`, `motion-b`, `anticipation`, `attack`.
- Projéteis, fumaça e hálito em arquivos separados, nunca grudados no corpo.
- Entregar também a prancha em alta definição em `source/` e um `manifest.json` no mesmo formato do já existente.
- Pasta: `assets/animations/laboratorio/`, com `atlas/`, `source/` e `manifest.json`.

## Pedidos

### ARTE-001 — Astarot montado, animado

- **Base:** [astarot-montado-idle.png](../assets/sprites/laboratorio/sprites/astarot-montado-idle.png). Manter rosto, coroa, asas, manto, víbora e dragão.
- **Tamanho:** cerca de 154 px de altura (240%).
- **Poses:** repouso; dois passos do dragão, com patas alternadas; aviso, com o dragão recuando o pescoço e Astarot erguendo a víbora; ataque, com o dragão avançando.
- **Sem hálito no desenho:** o efeito já existe em [halito-astarot.png](../assets/sprites/laboratorio/sprites/halito-astarot.png).
- **Arquivo:** `atlas/astarot-montado.png`

### ARTE-002 — Bael, animado, e rastro

- **Base:** [bael-tres-cabecas-idle.png](../assets/sprites/laboratorio/sprites/bael-tres-cabecas-idle.png).
- **Tamanho:** cerca de 112 px de altura (175%).
- **Poses:** repouso; dois passos com as patas de aranha alternadas; aviso, corpo abaixado; ataque, salto com a cabeça de gato à frente.
- **Rastro:** marca de patas de aranha no piso, vista de lado, cerca de 60 × 8 px. É o que denuncia Bael invisível.
- **Arquivos:** `atlas/bael.png`, `efeitos/bael-rastro.png`

### ARTE-003 — Parasitas do Sapo

- **Base:** [parasita-corvo.png](../assets/sprites/laboratorio/sprites/parasita-corvo.png) e [parasita-larva.png](../assets/sprites/laboratorio/sprites/parasita-larva.png).
- **Tamanho:** corvo com cerca de 32 px de altura (50%); larva com cerca de 19 px (30%). São propostas.
- **Poses do corvo:** pousado; asas para cima; asas para baixo; aviso; mergulho.
- **Poses da larva:** repouso; dois tempos do rastejo; aviso, encolhida; salto.
- **Arquivos:** `atlas/corvo.png`, `atlas/larva.png`

### ARTE-004 — Garrafa que cai

- **Base:** Diabo na garrafa, no [atlas atual](../assets/animations/novas-criaturas/atlas/diabo-na-garrafa.png). Comportamento em [laboratorio-alquimico.md](levels/laboratorio-alquimico.md#diabo-na-garrafa-armadilha-ambiental--inimigo).
- **Tamanho:** 29 px de altura (45%). Precisa ser legível nesse tamanho: silhueta simples, vidro claro, selo vermelho forte.
- **Poses da garrafa:** parada na prateleira; inclinada para a esquerda; inclinada para a direita, com o selo aceso; caindo; quebrando no piso.
- **Poses do diabo solto:** as cinco do padrão.
- **Arquivos:** `atlas/garrafa-queda.png`, `atlas/diabo-solto.png`

### ARTE-005 — Máquina sem fumaça

- **Base:** [maquina-albedo.png](../assets/sprites/laboratorio/sprites/maquina-albedo.png) e [maquina-rubedo.png](../assets/sprites/laboratorio/sprites/maquina-rubedo.png).
- **Mudança:** retirar a fumaça desenhada junto. Os jatos já existem separados.
- **Encaixe:** as três cores (nigredo, albedo, rubedo) no mesmo tamanho de tela e exatamente na mesma posição, para trocar uma pela outra sem saltos.
- **Arquivo:** `atlas/maquina.png`, três células nessa ordem

### CLAUDE-001 — Artes do laboratório no infográfico

Colocar Astarot, Bael de três cabeças, a máquina e os itens no [infográfico](https://frpsouza.github.io/goetia-game/assets/posters/), no lugar do aviso "Arte em produção".

## Respostas

As mais novas primeiro.

- **2026-12-23 · Claude:** mural criado. Os 25 sprites de `assets/sprites/laboratorio/` foram conferidos: todos têm transparência, e Astarot montado (240%), Astarot a pé (150%) e Bael (175%) estão no tamanho combinado. Os pedidos acima cobrem parte do que o README daquele pacote lista como pendente.
