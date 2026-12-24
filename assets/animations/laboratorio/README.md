# Atlas do laboratório

Atlas montados para o jogo a partir das artes de [sprites/laboratorio](../../sprites/laboratorio/README.md), que continuam intactas. Medidas e pivôs em [manifest.json](manifest.json).

| Atlas | Células | Conteúdo |
|---|---|---|
| [maquina.png](atlas/maquina.png) | 3 de 186 × 196 px | Nigredo, albedo e rubedo na mesma posição, sem a fumaça que vinha desenhada junto |
| [astarot-montado.png](atlas/astarot-montado.png) ([prévia](preview/astarot-montado.gif)) | 5 de 196 × 169 px | ARTE-001: repouso, dois passos, aviso e ataque. Repouso com 154 px (240%), mesma escala nas cinco poses, pés na linha da origem (95, 167). Montado por [tools/atlas-laboratorio](../../../tools/atlas-laboratorio/README.md) |
| [bael.png](atlas/bael.png) ([prévia](preview/bael.gif)) | 5 de 160 × 118 px | ARTE-002: repouso, dois passos, aviso agachado e salto com o gato à frente. Repouso com 112 px (175%), origem (80, 116). O salto mantém a pequena elevação da prancha (5 px) |
| [bael-rastro.png](atlas/bael-rastro.png) | 1 de 95 × 8 px | ARTE-002: trilha de oito marcas alternadas, decalque no piso revelado pelo vapor |

As pranchas novas do ChatGPT entram em `source/`; os atlas são montados pelo Claude. Ver o [mural](../../../docs/mural.md).

Limitações: a máquina tem uma imagem por cor, sem animação do fogo. Astarot tem só dois quadros de passo e não traz o hálito, que é o efeito separado `halito-astarot.png`; o eixo horizontal das poses segue o manto do cavaleiro, então o dragão avança na investida. Nada foi testado em um motor.
