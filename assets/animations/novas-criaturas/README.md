# Novas criaturas — atlas e animações preliminares

Dez criaturas, cinco poses por criatura, 50 poses ao todo. Os desenhos-fonte foram gerados a partir das pranchas conceituais do projeto, com fundo transparente. As imagens-fonte permanecem preservadas em `source/`. Os atlas individuais foram recortados e redimensionados com amostragem de vizinho mais próximo, em pixels do jogo.

**[Galeria animada (HTML)](index.html)** · **[Metadados JSON](manifest.json)** · [Bestiário](../../../docs/bestiary.md)

## Arquivos
| Criatura | Altura de repouso (px) | Quadro (px) | PNG — atlas | GIF — prévia |
|---|---:|---|---|---|
| Ghul | 58 | 84 × 76 | [PNG](atlas/ghul.png) | [GIF](preview/ghul.gif) |
| Nasnas | 38 | 42 × 50 | [PNG](atlas/nasnas.png) | [GIF](preview/nasnas.gif) |
| Homúnculo | 19 | 24 × 28 | [PNG](atlas/homunculo.png) | [GIF](preview/homunculo.gif) |
| Diabo na garrafa | 29 | 30 × 38 | [PNG](atlas/diabo-na-garrafa.png) | [GIF](preview/diabo-na-garrafa.gif) |
| Mantícora | 90 | 140 × 98 | [PNG](atlas/manticora.png) | [GIF](preview/manticora.gif) |
| Bonnacon | 83 | 146 × 102 | [PNG](atlas/bonnacon.png) | [GIF](preview/bonnacon.gif) |
| Al-Hilhal | 96 | 134 × 108 | [PNG](atlas/al-hilhal.png) | [GIF](preview/al-hilhal.gif) |
| Zawba'a | 115 | 120 × 124 | [PNG](atlas/zawbaa.png) | [GIF](preview/zawbaa.gif) |
| Ouroboros | 61 | 74 × 72 | [PNG](atlas/ouroboros.png) | [GIF](preview/ouroboros.gif) |
| Sapo do nigredo | 160 | 198 × 172 | [PNG](atlas/sapo-do-nigredo.png) | [GIF](preview/sapo-do-nigredo.gif) |

## Uso inicial na engine
- Referência: herói com 64 px de altura. As proporções são propostas do bestiário, não dimensões finais já aprovadas. Ouroboros fechado tem 61 px; o comprimento de 300% se aplica ao futuro corpo articulado.
- Cada PNG é RGBA, cinco células uniformes na horizontal, sem texto, com fundo transparente. A largura do atlas é 5 × a largura do quadro.
- Índices de quadro, dimensões, ponto de origem e sequências/timings de teste constam em `manifest.json`. A origem aproximada está no centro horizontal e na linha de repouso. Todos os sprites têm direção visual inicial para a esquerda.
- Em geral: 0 = repouso, 1 e 2 = locomoção ou variação ambiental, 3 = preparação do ataque, 4 = ataque. Para o diabo na garrafa, a pose 4 é a libertação do recipiente.
- GIFs são demonstrações repetidas e não são o formato de importação no motor. Os GIFs têm fundo escuro para leitura; os atlas não.
- Animação de ataque pode ativar colisão ou projetar entidade separada no quadro ativo, mas nenhum hitbox/dano foi fixado. Efeitos incorporados nas pranchas devem ser separados na produção.
- Alguns detalhes se perdem nas escalas pequenas de 19–38 px: usar as pranchas-fonte para revisão se necessário.

## Correções
- Sapo do nigredo: um resto da fumaça do ataque (pose 4) estava na pose 3. A sobra foi removida e a fumaça da pose 4 foi recomposta a partir da prancha-fonte. Medidas, pivô e tempos não mudaram; o GIF foi refeito.

## Pendências conhecidas
- Ghul ainda tem areia junto aos pés em suas poses; idealmente deixar a areia apenas no efeito de emergência.
- Ouroboros ainda não é um conjunto de segmentos articulados independentes; faltam quadro de regeneração e corpo aberto completo.
- Zawba'a tem um ataque de vento genérico, não quatro sequências individuais de cabeças.
- Diabo na garrafa não tem ciclo de locomoção depois de libertado. Os parasitas do Sapo do nigredo também precisam de sprites dedicados.
- Pivôs são aproximados, estado de ataque não representa todos os padrões do bestiário, e não há colisões nem integração com uma engine. Validar animações e física em playtest.

Não alterar os conceitos originais. Todos estes assets são preliminares e estão separados da galeria de arte conceitual.
