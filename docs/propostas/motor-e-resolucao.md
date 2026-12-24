# Motor e resolução: opções para decidir

**Proposta do Claude, 24/12/2026.** Depois desta proposta o autor decidiu, no mesmo dia: 320 × 240 com paleta de 256 cores; o motor pode ser uma página HTML com JavaScript (como o [protótipo do Laboratório](../../prototipos/laboratorio/README.md)); sem cooperação por enquanto. O resto do texto fica como registro das opções. O GDD deixa em aberto motor, resolução interna, taxa de quadros, controles e modo solo ou cooperativo. Este texto organiza as opções para o autor escolher. Para sentir a escala antes de decidir, use a [sala de teste](https://frpsouza.github.io/goetia-game/prototipos/sala-de-teste/), que lê a planta do Laboratório e deixa trocar resolução e altura do salto.

## O que o jogo pede

Do GDD e dos documentos de fase: ação lateral em pixel art de 16 bits, vários pisos e rotas verticais, telas encadeadas (o Laboratório tem 30), chefes grandes (Astarot com 154 px, Bael com 112 px, herói com 64 px), atlas com cinco poses por criatura e efeitos separados (vapor, hálito, fumaça). O repositório já publica páginas no GitHub Pages, o que favorece testar no navegador.

## Motores

| Motor | A favor | Contra | Serve para |
|---|---|---|---|
| **Godot 4** | Gratuito e aberto, editor 2D completo (tilemaps, colisões, animação por atlas, câmera por telas), exporta para Windows, Mac, Linux, web e celular. Projeto em texto, bom para Git e para agentes editarem. | A exportação para a web é mais pesada que um jogo feito direto em JavaScript. Consoles exigem empresas terceiras. | O jogo inteiro |
| **Phaser 3** (JavaScript) | Roda no navegador e publica direto no GitHub Pages, sem instalar nada. Fácil de ler e mudar; carrega os atlas e o JSON das plantas como já estão. | Não tem editor visual; mapas e colisões ficam em código ou num editor externo (Tiled). Para desktop ou celular precisa de um empacotador. | Protótipo rápido; jogo pequeno para a web |
| **Unity** | Muito usado, muita documentação, bom suporte a consoles. | Pesado para um jogo 2D em pixel art; projeto binário, ruim de versionar e de editar por agentes; regras de licença já mudaram no passado. | Se o objetivo for console desde o início |
| **GameMaker** | Feito para 2D, rápido para plataforma. | Exportar exige licença paga; projeto menos amigável ao Git. | Equipe que já domina a ferramenta |

**Recomendação:** Godot 4 para o jogo. Se o autor quiser ver algo jogável antes de instalar qualquer coisa, um protótipo curto em Phaser no navegador, sabendo que depois seria refeito em Godot. A sala de teste atual não usa nenhum dos dois: é JavaScript puro e descartável.

## Resolução interna

O herói tem 64 px nos atlas. A resolução decide quanto do mundo cabe em volta dele.

| Resolução | Herói na altura | Escala para 1080p | Leitura |
|---|---|---|---|
| 384 × 216 | 30% | 5× | Personagens enormes, pouco espaço para saltos de vários pisos; Astarot (154 px) ocupa 71% da tela |
| 480 × 270 | 24% | 4× | Meio-termo; os chefes ainda dominam a tela |
| **640 × 360** | 18% | 3× (e 4× em 1440p, 6× em 4K) | Proporção próxima dos jogos de 16 bits; cabem dois ou três pisos por tela; Astarot ocupa 43% |

**Recomendação:** 640 × 360, escalado por números inteiros (3× em Full HD), que mantém os pixels nítidos. Confirmar na sala de teste se os saltos da planta ficam confortáveis.

## Salto e plataformas

Na planta há 55 desníveis entre plataformas de uma mesma tela. A metade fica em até 26% da altura da tela, e o maior chega a 38%. Em 640 × 360 isso dá cerca de 94 px na mediana e 137 px no maior, ou seja, de um e meio a pouco mais de dois heróis. Um salto máximo de 148 px (2,3 heróis), o padrão da sala de teste, alcança todos, com pouca folga nos maiores; com 140 px o herói já não sobe no degrau mais alto. Se o autor preferir saltos mais baixos, esses degraus da planta precisam diminuir.

## Perguntas ao autor

1. Godot 4 serve, ou há preferência por outro motor ou por continuar no navegador?
2. Onde o jogo deve rodar primeiro: computador, navegador, celular ou console?
3. A resolução de 640 × 360 agrada depois de testar na sala?
4. Controle: só teclado e controle, ou também toque no celular?
5. Solo apenas, ou cooperativo local já no primeiro protótipo?
