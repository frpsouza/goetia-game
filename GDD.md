# Goétia — Game Design Document
**Versão:** 0.2 (pré-produção). Título de trabalho.

## Conceito
Jogo original de ação e plataforma lateral, em que alquimistas e magos atravessam domínios demoníacos inspirados na literatura solomônica. O imaginário visual aproxima manuscritos medievais, gravuras antigas, culturas do Mediterrâneo e do Levante e retratos de eruditos medievais e renascentistas. A obra é uma ficção; as criaturas e mecânicas são adaptações criativas, não descrições históricas exatas.

## Pilares
- Combate mágico de leitura clara, com silhuetas distintas, ataques telegrafados e janelas de vulnerabilidade.
- Progressão lateral por ruínas, plataformas, múltiplos andares e arenas; cada espírito possui padrão próprio e posição tática; chefes marcam a conquista de cada área. A inspiração são jogos de ação e plataforma arcade clássicos, sem copiar seus níveis ou assets.
- Pixel art original de inspiração arcade 16 bits sem copiar jogos existentes.
- Heróis visualmente associados a tradições históricas de alquimia e erudição, não a arquétipos de RPG moderno.
- Bestiário grotesco, fantástico e variado; hierarquia visual de poder.

## Personagens
Maria a Judia e Abramelin eram os dois heróis da fase de Paimon, hoje arquivada; no Laboratório, o jogador é Anselmo de Pádua (escolha do autor) e os outros heróis entram por `?heroi=`. Há conceitos adicionais para Al-Razi (alquimista persa), Anselmo de Pádua (mago europeu fictício) e figuras inspiradas em John Dee, Paracelso, Agripa, Nicolas Flamel e Ramon Llull. Ver [personagens](docs/characters.md).

## Foco: o Laboratório
Decisão do autor (24/12/2026): o jogo se concentra na fase do Laboratório. Ver [fase](docs/levels/laboratorio-alquimico.md), [planta](docs/levels/laboratorio-layout.md) e [protótipo jogável](prototipos/laboratorio/README.md).

## Fase de Paimon (arquivada)
Deixada de lado por enquanto; ver [arquivo](docs/arquivo/README.md). Espíritos inferiores → Bebal → espíritos inferiores → Abalam → espíritos inferiores → Paimon. Bebal e Abalam **nunca** são enfrentados juntos nem reaparecem no combate final. Paimon é uma mulher na adaptação, montada num dromedário, lançando encantamentos astrais e invocando espíritos menores. Ver [mapa narrativo](docs/arquivo/paimon/paimon.md).

## Direção artística e combate
Ver [arte](docs/art-direction.md), [bestiário](docs/bestiary.md) e [combate](docs/combat.md).

## Escopo técnico inicial (proposta, não implementação)
Primeiro marco: protótipo jogável de uma fase, com movimento lateral, gravidade, saltos entre plataformas, rotas altas e baixas, ataque básico e magia, colisão, vida, inimigos, transições de arenas e chefe. A escolha de motor, resolução interna, taxa de quadros, controles e modo solo/cooperativo permanece aberta. As imagens atuais são conceitos, não spritesheets finais recortados e alinhados. Antes de implementar, separar assets de produção e confirmar decisões com o responsável pelo projeto.
