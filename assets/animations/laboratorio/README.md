# Atlas do laboratório

Atlas montados para o jogo a partir das artes de [sprites/laboratorio](../../sprites/laboratorio/README.md), que continuam intactas. Medidas e pivôs em [manifest.json](manifest.json).

| Atlas | Células | Conteúdo |
|---|---|---|
| [maquina.png](atlas/maquina.png) | 3 de 186 × 196 px | Nigredo, albedo e rubedo na mesma posição, sem a fumaça que vinha desenhada junto |
| [astarot-montado.png](atlas/astarot-montado.png) ([prévia](preview/astarot-montado.gif)) | 5 de 196 × 169 px | ARTE-001: repouso, dois passos, aviso e ataque. Repouso com 154 px (240%), mesma escala nas cinco poses, pés na linha da origem (95, 167). Montado por [tools/atlas-laboratorio](../../../tools/atlas-laboratorio/README.md) |
| [bael.png](atlas/bael.png) ([prévia](preview/bael.gif)) | 5 de 160 × 118 px | ARTE-002: repouso, dois passos, aviso agachado e salto com o gato à frente. Repouso com 112 px (175%), origem (80, 116). O salto mantém a pequena elevação da prancha (5 px) |
| [bael-rastro.png](atlas/bael-rastro.png) | 1 de 95 × 8 px | ARTE-002: trilha de oito marcas alternadas, decalque no piso revelado pelo vapor |
| [garrafa.png](atlas/garrafa.png) ([prévia](preview/garrafa.gif)) | 7 de 33 × 34 px | ARTE-004: repouso, selo aceso, ruptura em dois tempos e três quadros girados pelo Claude (oscila para os dois lados, tombada). 29 px (45%) |
| [diabo-solto.png](atlas/diabo-solto.png) ([prévia](preview/diabo-solto.gif)) | 5 de 54 × 50 px | ARTE-004: repouso, dois tempos de voo, aviso e ataque sem fumaça. Repouso com 29 px, proposta pelo bestiário |
| [corvo.png](atlas/corvo.png) ([prévia](preview/corvo.gif)) | 5 de 68 × 68 px | ARTE-003: pousado, asas para cima, asas para baixo, aviso e mergulho. 32 px (50%); a célula tem espaço abaixo dos pés para as asas |
| [larva.png](atlas/larva.png) ([prévia](preview/larva.gif)) | 5 de 52 × 47 px | ARTE-003: repouso, dois tempos do rastejo, aviso encolhida e salto. 19 px (30%) |
| [abramelin.png](atlas/abramelin.png) ([prévia](preview/abramelin.gif)) | 8 de 52 × 70 px | ARTE-006: repouso, três tempos de corrida, salto, queda, ataque e dano. 64 px (100%, a referência) |
| [candil.png](atlas/candil.png) ([prévia](preview/candil.gif)) | 3 de 38 × 32 px | ARTE-008: selado, aviso e aberto (com a fumaça ígnea). 20 px (30%), medido sem a fumaça |
| [djinn-fogo.png](atlas/djinn-fogo.png) ([prévia](preview/djinn-fogo.gif)) | 5 de 45 × 58 px | ARTE-008: surgindo, repouso, aviso, ataque e dissipando. 54 px (85%) no repouso |
| [jarro.png](atlas/jarro.png), [incensario.png](atlas/incensario.png), [tigela.png](atlas/tigela.png) | 3 cada | ARTE-010: selado, aviso e aberto (a tigela, partida). 22, 22 e 16 px |
| [djinn-vento.png](atlas/djinn-vento.png), [djinn-fumaca.png](atlas/djinn-fumaca.png), [espirito-tigela.png](atlas/espirito-tigela.png) | 5 cada | ARTE-010: surgindo, repouso, aviso, ataque e dissipando. 64, 48 e 42 px no repouso; prévias em `preview/` |
| [cenario.png](atlas/cenario.png) | 11 peças | ARTE-007: bloco 32 × 32, parede 16 × 32, plataforma (pontas e meio, tábua de 8 px), grade aberta e fechada (portal de 44 × 64), alavanca e retorno. Retângulos no `manifest.json` |
| [fundo-laboratorio.png](atlas/fundo-laboratorio.png) | 640 × 360 | ARTE-007: fundo passivo, reduzido de 1280 × 720 |
| [efeitos.png](atlas/efeitos.png) | 6 faixas | ARTE-009: selo (3), acerto (3), brasa (2), redemoinho (3), nuvem venenosa (3) e poça (2). Faixas e células no `manifest.json` |

As pranchas novas do ChatGPT entram em `source/`; os atlas são montados pelo Claude. Ver o [mural](../../../docs/mural.md).

Limitações: a máquina tem uma imagem por cor, sem animação do fogo. Astarot tem só dois quadros de passo e não traz o hálito, que é o efeito separado `halito-astarot.png`; o eixo horizontal das poses segue o manto do cavaleiro, então o dragão avança na investida. Nada foi testado em um motor.
