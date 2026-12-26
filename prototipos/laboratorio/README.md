# Protótipo: o Laboratório

Fase do Laboratório jogável no navegador, em JavaScript puro, sem bibliotecas nem compilação. As 30 telas da planta formam **um mapa só, que rola** (não é troca de tela), em 320 × 240 com paleta de 256 cores. **Não fixa o motor do jogo final** ([proposta de motor](../../docs/propostas/motor-e-resolucao.md)).

**No computador, com dois cliques:** abrir `jogar.html`, que traz código, mapas e artes num arquivo só. O `index.html` aberto direto do disco fica em “Carregando…”, porque o navegador bloqueia módulos e leitura de arquivos em `file://`.

[Jogar no GitHub](https://frpsouza.github.io/goetia-game/prototipos/laboratorio/) · por servidor local: `python -m http.server` na raiz do repositório e abrir `http://127.0.0.1:8000/prototipos/laboratorio/`. A página mostra só o jogo, começando em A3; para testar outra tela, acrescentar `?sala=G5` ao endereço.

Depois de mudar código, dados ou artes, gerar de novo o `jogar.html` com `node prototipos/laboratorio/empacotar.mjs`.

## Controles

**Teclado:** ← → andar · ↓ abaixar · Z saltar · X **ação** · ↑ ↓ escadas e estantes · ← ou → + salto na escada salta para o lado · ↓ + salto desce da plataforma fina · F ou Alt+Enter tela cheia · P pausa · Q liga e desliga a paleta · R recomeça. Ctrl, Shift e Alt não fazem nada no jogo (com eles apertados, as teclas ficam para o navegador).

**Frascos de poder** (encostar para pegar; um de cada vez, com o tempo no alto da tela): **Fogo de enxofre**, 30 s, tiro em parábola que explode e fere em volta; **Quintessência**, 15 s, arcos de energia que avançam, crescem na vertical, atravessam os inimigos e apagam os tiros deles. A Essência de Marte dobra o dano de todos. Letras `i` e `q` em `dados/telas.json`; números em `src/ajustes.js`. Para testar: `?arma=enxofre`, `?arma=quintessencia` ou `?arma=veneno`.

**Controle USB ou Bluetooth** (computador e celular): ligue e aperte um botão. Direcional ou analógico esquerdo anda · A (✕) salta · X, B, RB ou RT (□, ○, R1, R2) faz a ação · Start pausa, com menu · Select liga o debug · LB (L1) liga o zoom no celular. No celular, o joystick da tela some e volta ao tocar nela. Controle desconhecido: Pausa → Configurar o controle, e aperte os botões pedidos; a escolha fica guardada no navegador. Se o controle não responder, abra `controle.html`: mostra o nome, o mapa, os botões e os eixos que o navegador lê.

**Celular:** joystick à esquerda e botões **Ação** e **Salto** à direita, na parte de baixo da tela, em pé ou deitado (deitado o jogo fica maior). O joystick nasce onde o polegar pousa, na metade esquerda, e acompanha o dedo; na metade direita, vale o botão mais perto do toque. Para baixo agacha, para cima e para baixo sobe e desce escadas, esquerda ou direita + Salto na escada salta para o lado, baixo + Salto desce da plataforma fina. O botão de pausa abre o menu: continuar, recomeçar, tela cheia (o iPhone não oferece a páginas; lá, use “Adicionar à Tela de Início”). O botão da seta em círculo, ao lado da pausa, reinicia a fase com dois toques seguidos (a tecla R). O botão do inseto, do lado do joystick, liga e desliga o modo debug (a tecla 0); com ele ligado, as quatro opções aparecem como botões embaixo, junto dos controles, e o painel de dentro do jogo dá lugar a um minimapa maior. As setas e o minimapa respondem ao toque. O botão da lupa, ao lado do inseto, liga o **modo zoom**: em pé, a câmera passa a ver uma faixa mais estreita do mundo (até 240 × 240, conforme a proporção da área livre), cortando os lados, e o jogo cresce para ocupar o espaço acima dos controles; deitado, o jogo já usa a altura toda e quase nada muda. A escolha fica guardada no aparelho; `?zoom` liga para teste. O jogo pausa sozinho ao sair da página. Em notebook com tela de toque, os controles aparecem ao tocar e somem ao usar o teclado. `?toque` mostra os controles no computador.

**Estado salvo** (pedido do autor): ao entrar em cada tela, o progresso fica guardado no navegador (sala, posição, vida e poderes do herói, chefes, itens, portas, chaves e placar). Recarregar a página, inclusive depois de atualizar o código, volta a essa tela; R não apaga o salvamento. `?novo` ou `?sala=` começam sem ele. Código em `src/salvar.js`.

O **salto** tem arco fixo. Não há salto duplo. Logo depois de sair da ponta de uma plataforma ainda dá para saltar do chão (coyote time, 0,1 s), e o salto apertado pouco antes de pousar sai no pouso. Valores em `dados/ajustes.json` (`heroi`).

A **ação** é um botão só. Perto de uma alavanca, válvula, porta ou da máquina da torre, a mão a aciona. Uma porta com fechadura só abre depois de pegar a chave da mesma tela. Quando uma garrafa cai sobre o herói, a ação a apanha. Com uma garrafa na mão, a ação lança a de diabo ou bebe a de elixir. Um **pote de veneno** (rótulo de caveira) se apanha da prateleira, enquanto treme ou no ar, e vira arma por 14 s: cada ação arremessa um pote em parábola, que quebra e solta uma nuvem. Ela fere os inimigos comuns, envenena o herói se ele entrar nela, encolhe e some em 6 s. Fora desses casos, a ação dispara a bola de energia.

**Modo debug** (pedido do autor): a tecla **0** liga e desliga o modo e mostra um painel de opções. Cada opção liga e desliga com um clique ou com a tecla do número.
- **1 caminho:** uma seta verde perto do herói aponta para a próxima sala da rota. Se a passagem estiver fechada, aponta para o que a abre: o chefe, o item ou a válvula. Um anel marca o destino quando ele está na tela.
- **2 invulnerável:** nada fere nem envenena. O ácido só devolve o herói ao chão firme.
- **3 trocar de sala:** mostra a sala atual e uma seta em cada lado que tem saída. Clicar numa seta pula para aquela sala, entrando pelo lado certo, com o progresso das salas anteriores da rota. No canto de baixo à esquerda, um minimapa mostra as 7 × 5 salas e onde o herói está. A sala atual pisca. Em azul ficam as salas da rota já passadas e em vinho as arenas com chefe vivo. As ligações vermelhas são portões fechados. Clicar numa sala do mapa também pula para ela.
- **4 nomes:** um rótulo acima de cada elemento visível. O herói aparece em verde; os inimigos, máquinas, garrafas, itens e plataformas, em creme, com o nome da planta e o id do marcador (por exemplo `Máquina Albedo · M1`) ou, sem nome, o tipo; os perigos (gás, fogo, ondas), em laranja; e o cenário que faz parte do jogo (prateleira, tábua, viga, escada, estante, livros, caixote, tubo, ácido, vapor), em azul-claro, um rótulo por trecho.

Com `?debug` na URL o jogo já começa no modo debug, com as opções 1 e 3 ligadas. Para escolher outras opções, escreva os números: `?debug=24` liga só a 2 e a 4.

**Máquinas grandes e criaturas novas** (`?sala=` leva direto):

- **C3, roda de livros:** as prateleiras levam o herói por cima do poço.
- **C2, pelicano:** a Ação na fornalha atiça o fogo; o líquido sobe e leva a rolha.
- **G4, cabeça de vapor:** quatro pilões batem em sequência; dá para subir neles. A Ação na caldeira fecha o vapor por 6 s.
- **B3, parafuso d'água:** escada rolante até a plataforma do alto.
- **E4, forno dos quatro ventos:** calor fere, frio deixa lento, vapor levanta, vento empurra. A cara incha antes de soprar.
- **C4, retorta-mãe:** o homúnculo cresce em 22 s; quebrar cedo solta um pequeno.
- **E3, golem:** só a letra na testa o desliga (8 s); na terceira vez, para sempre. Com o herói no alto, arremessa barro.
- **Homúnculo solto** (no lugar do diabo da garrafa): agarra a perna; mexer-se e saltar o solta.
- **Larva** (pedidos do autor, 25/12/2026): escala paredes, caixas e portas em vez de pular, e desce beiradas de até 96 px. Se a parede não tem saída em cima (teto, ou mais de 64 px de altura, como a porta da A5), solta-se, cai e faz ronda por uns segundos. Evita o ácido; se cair nele, queima e some (desenho provisório; ARTE-031 pedida). O bote curto contra o herói, no chão plano, continua.

**Outros heróis (ARTE-030, 48 px):** `?heroi=` troca o herói desenhado: `abramelin`, `maria`, `al-razi`, `dee`, `paracelso`, `agripa`, `flamel` ou `llull` (o padrão é `anselmo`, escolha do autor). Só a aparência muda. Os parâmetros se combinam: `jogar.html?heroi=maria&sala=A5&debug`.

## Decisões do autor (24/12/2026)

- Rolagem contínua; a divisão em telas serve só para desenhar o mapa. Inspiração de ritmo: os plataformas de ação dos fliperamas dos anos 80 (só inspiração, sem copiar personagens, arte ou fases).
- 320 × 240, paleta de 256 cores; Alt+Enter alterna a tela cheia.
- Herói de 48 px; cada tela da planta tem duas telas de largura (640 × 240).
- Salto de arco fixo: altura e direção decididas na decolagem, sem controle no ar.
- Mais variedade de plataformas e mais inimigos por tela, com estratégias diferentes.
- Máquinas animadas que atacam (gás, fogo, esmagamento...); o sensor de aproximação derruba as garrafas e solta os homúnculos.
- Só efeitos sonoros curtos (tiro, salto, ataques); sem música por enquanto.
- A mão aciona comandos de máquinas, abre portas etc., no **mesmo botão** do ataque.
- O projétil é uma bola de energia, não um selo.
- O herói apanha a garrafa que cai sobre ele e pode lançá-la; se for elixir, pode bebê-la.
- O cenário faz parte do jogo: estantes servem de escada, pilhas de livros e caixotes são obstáculos e degraus, prateleiras são plataformas.
- O motor pode ser uma página HTML com JavaScript, como este protótipo.
- Sem cooperação por enquanto: um jogador.
- O Sapo é um miniboss com máquina de estados: padrões de ataque e momentos em que fica vulnerável.
- Coyote time na ponta das plataformas. Sem salto duplo (pedido e depois descartado pelo autor).
- Efeitos como os da bola de energia podem usar um sistema de partículas; a arte da bola veio do ChatGPT (ARTE-015) e já está no jogo.
- Placar com pontos por inimigos e chefes, por itens e garrafas, e conquistas (24/12/2026).
- Herói com 48 px de altura; só o herói cresceu (24/12/2026, montado em 26/12). Agachado, 30 px. Salto de 66 px: sobe degraus de quatro blocos. Nenhuma passagem entre maciços tem menos de três blocos (o teste confere).
- Modo zoom do celular: só na câmera; o jogo fica até 60% maior. Em pé, corta mais os lados; deitado, corta em cima e embaixo, e a câmera acompanha o herói na vertical. A visão nunca é menor que 208 × 180 (24/12/2026).

## Arquivos

| Arquivo | O que faz | Dono |
|---|---|---|
| `dados/telas.json` | Os 30 mapas, 40 × 15 blocos de 16 px; legenda em `src/mundo.js` | Claude |
| `src/mundo.js` | Junta a planta e os mapas num mundo contínuo; paredes, vãos, escadas entre andares, portões | Claude |
| `src/jogo.js` | Estado, herói, física, ação de mão, câmera, progresso, morte e retorno | Claude |
| `src/entidades.js` | Garrafas, djinns, máquinas, portas, alavancas, plataformas móveis, inimigos, chefes (o Sapo é uma máquina de estados) | Claude |
| `src/depurar.js` | Modo debug: opções, seta do caminho, saídas da sala e cliques do painel (sem DOM) | Claude |
| `src/particulas.js` | Sistema de partículas: emissores em tabela (rastro e impacto da bola, ricochete, poeira, baba, parasitas, fúria), sorteio com semente | Claude |
| `src/desenho.js` | Desenho com as artes existentes (atlas reduzidos à metade); blocos e retângulos onde falta arte | Claude |
| `src/grandes.js` | Máquinas grandes (roda de livros, pelicano, cabeça de vapor e pilões, parafuso d'água, forno dos quatro ventos), retorta-mãe, homúnculo solto e golem | Claude |
| `src/pintura.js` | Desenho dessas peças com as artes ARTE-022 a 029 (o desenho em código fica de reserva) | Claude |
| `src/decoracao.js` | Lugares e nomes da decoração de manuscritos | Claude |
| `src/salvar.js` | Estado salvo a cada tela, retomado ao recarregar | Claude |
| `src/placar.js` | Placar, pontos por inimigo, chefe, item e garrafa, e conquistas | Claude |
| `src/estantes.js` | Estantes, pilhas de livros e enfeites de prateleira montados livro por livro, com sorteio fixo por posição; só desenho | Claude |
| `src/frascos.js` | Potes de veneno com rolha grande e rótulo de caveira, em 22 × 25 px | Claude |
| `src/caixotes.js` | Caixotes: junta os blocos vizinhos em pilhas de peças de tamanhos variados, com tábuas pregadas tortas; só desenho | Claude |
| `src/acido.js` | Líquido do poço de ácido: fervura, bolhas, espuma; e o desenho da bolha solta | Claude |
| `src/toque.js` | Controles do celular: direções do joystick, botões, leiaute em pé e deitado | Claude |
| `src/controle.js` | Controle físico (Gamepad API): mapa padrão, controles desconhecidos, configuração dos botões | Claude |
| `src/principal.js` | Carrega tudo, teclado e toque, paleta, escala inteira, tela cheia, laço | Claude |
| `empacotar.mjs` | Gera `jogar.html`: junta os módulos num script comum e embute mapas, ajustes e artes | Claude |
| `jogar.html` | Gerado; não editar à mão | — |
| `src/ajustes.js` | Valores e textos padrão, usados quando falta `dados/` | Claude |
| `src/som.js`, `sons.html` | Sete efeitos sintetizados ([TAREFA-006](../../docs/mural/mural-claude.md)) | ver mural |
| `dados/textos.json` | Textos | Claude e ChatGPT |
| `dados/ajustes.json` | Vida, dano e tempos (herói de 48 px) | Claude |
| `dados/paleta.json` | Paleta de 256 cores ([TAREFA-005](../../docs/mural/mural-claude.md)) | ver mural |
| `testes/testar.mjs` | Testes sem tela | Claude |
| `testes/alcance.mjs` | Robô de alcance da rota | Claude |
| `testes/vitrine.html` | Vários efeitos numa tela, para conferir o desenho sem jogar (`?sala=`) | Claude |

## Sapo do nigredo (miniboss)

Máquina de estados em `src/entidades.js` (`SAPO`, `SAPO_PADROES`); tempos e vida em `dados/ajustes.json`, todos provisórios. Fica no fundo da arena G5, virado para o herói.

- **Ataques:** língua baixa, que varre o piso (saltar); língua alta, na altura das prateleiras (ficar no chão); salto com pouso que solta duas ondas no piso e derruba a garrafa da prateleira (só o pouso derruba garrafa); cuspe de três gotas que deixam poça; vapores que cobrem o piso.
- **Avisos:** o papo incha e uma faixa amarela pisca por onde a língua vai passar; ele se agacha antes do salto; enche o peito antes dos vapores.
- **Equilíbrio (24/12/2026):** 40 de vida. Atirando sem parar, invulnerável, o robô vence em 50 s; parado, sem desviar, levaria cerca de 13 de dano, o dobro da vida do herói. É preciso desviar da língua, das ondas e do cuspe.
- **Padrões por fase:** a ordem dos ataques é fixa em cada fase. A fase muda com a vida (2/3 e 1/3), com um rugido de fúria; a fase 3 encurta os avisos e as pausas.
- **Pontos fracos** (no resto do corpo a bola ricocheteia): o papo enquanto incha (três acertos o engasgam e cancelam a língua, só uma vez por rodada do padrão, para o tiro contínuo não travar o chefe) e enquanto ofega depois dos vapores; a ponta da língua estendida depois de varrer (agachado para a baixa, no salto para a alta); atordoado por uma garrafa que cai ou é lançada nele, o corpo todo, e os parasitas do dorso valem o triplo (no salto).

## Testes

```
node prototipos/laboratorio/testes/testar.mjs
node prototipos/laboratorio/testes/alcance.mjs
```

**testar.mjs** confere:
- os mapas estão bem formados;
- as telas da rota começam com o herói no chão;
- a válvula da torre, girada com a mão, liga o albedo e abre C4;
- longe de tudo, a ação dispara a bola;
- a garrafa que cai é apanhada, lançada e solta o homúnculo onde quebra;
- o elixir é bebido;
- a porta tem fechadura quando a tela guarda uma chave: o herói busca a chave, um pouco fora do caminho, e a mão abre a porta (A5, C4 e G2); a alavanca desliga as máquinas;
- a arena fecha atrás do herói sem prendê-lo;
- o ácido tira um de vida e devolve ao chão firme;
- cada poço de ácido com 4 blocos ou mais solta uma bolha de cada vez: a superfície incha por 0,6 s, a bolha com caveira sobe até a altura do salto, oscila e estoura em 3,4 s; o contato tira dois de vida e o tiro a estoura. A cada três vezes, sai uma coluna de vapor que envenena. As bolhas alternam média, pequena (sobe rápido, estoura cedo) e grande (sobe devagar, fica mais no ar). Nos poços com 7 blocos ou mais, cada metade tem a sua bolha, e a segunda avisa 1,2 s depois da primeira; sobra cerca de 1 s livre por ciclo para atravessar. Valores em `bolha`, nos ajustes;
- os três chefes morrem com a bola de energia.

**alcance.mjs** explora o mapa pela física real do herói, em seis etapas da rota (entrada → Sapo → válvula → Bael → máquina → Astarot → saída). Em cada etapa, tenta todos os movimentos a partir de cada ponto de apoio: andar, saltar parado ou para os lados, subir e descer escadas, descer de plataforma. Não há inimigos; plataformas móveis ficam paradas no começo do trajeto, e as portas contam como abertas. Mudou o salto, a corrida ou um mapa? Rode o robô. Foi ele que achou:
- o portão da arena que fechava em cima do herói;
- as plataformas móveis de F2 e B3, que não existiam por erro de letra.

## Ainda são propostas (o autor decide)

- Os mapas de cada tela ([TAREFA-007](../../docs/propostas/laboratorio-telas.md) é a proposta do ChatGPT para comparar).
- As máquinas e seus ataques ([proposta](../../docs/propostas/maquinas-laboratorio.md)).
- Vida em seis corações; o veneno tira aos poucos, mas não mata. Todos os valores de dano, vida e tempo.
- Arenas: o portão de trás fecha até o chefe cair.
- Sapo: língua no piso e vapores; garrafa lançada nele o atordoa (golpes valem o triplo). Bael: invisível, só o vapor das válvulas o revela. Astarot: hálito que cobre o piso; com metade da vida desce do dragão.
- Ao morrer, volta ao último ponto de retorno com a vida cheia, e os inimigos voltam.
- Valores do placar (larva 100, corvo 150, Sapo 5000, golem 3000, Bael 7000, Astarot 10000, chave 500, garrafa apanhada 50, acerto com garrafa 100, conquista 1000) e a lista de conquistas em `src/placar.js`.
