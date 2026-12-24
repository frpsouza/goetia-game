# Sprites do laboratório — chefes, destilação e itens

Material novo, derivado da lista "Arte que falta" de [laboratorio-alquimico.md](../../../docs/levels/laboratorio-alquimico.md). A arte anterior de Bael e o atlas anterior do Sapo foram preservados.

[Galeria visual dos sprites](index.html) · [Manifesto JSON](manifest.json)

| Prancha | Conteúdo |
|---|---|
| [Astarot](source/astarot.png) | montado, hálito, a pé, bote da víbora |
| [Acessórios de Astarot](source/astarot-acessorios.png) | dragão íntegro e derrotado, víbora, nuvem do hálito |
| [Bael de três cabeças](source/bael.png) | repouso, ataque do sapo, ordem do homem, ataque do gato |
| [Sapo do Nigredo](source/sapo.png) | atordoado, vulnerável sem parasitas, larva esquelética, corvo |
| [Máquina de destilação](source/maquina.png) | Nigredo, Albedo, Rubedo; geometria e cor |
| [Itens e efeitos](source/itens.png) | matéria negra, prata, anel de prata, válvula, vapor branco e avermelhado |

## Exportação
- `source/`: seis pranchas-fonte em PNG, preservadas, em alta definição.
- `sprites/`: 25 PNGs RGBA com transparência, recorte individual, redimensionamento de vizinho mais próximo e margem de 2 px.
- `manifest.json`: origem do recorte, dimensão e pivô aproximado de cada sprite.
- Escalas provisórias com herói de 64 px: Astarot montado 154 px, a pé 96 px, Bael 112 px, Sapo vulnerável a calibrar com o atlas antigo (160 px de repouso). Os tamanhos da máquina, dos objetos e dos efeitos são hipóteses artísticas.

## Limitações
Os estados são sprites individuais de pose única (não ciclos de animação completos). As poses de ataque podem incluir efeitos ilustrativos embutidos; para os ataques com colisão independente, usar efeitos separados ou desenhar versões limpas em produção. A máquina tem fumaça decorativa embutida nos estágios ativos; usar os jatos independentes nas zonas de efeito jogáveis. As versões do Sapo complementam o atlas anterior, mas exigem acerto de escala/pivô, e os parasitas ainda precisam de ciclos próprios. Bael invisível pode ser obtido em protótipo por opacidade, mas o rastro de patas e o comportamento de revelação pelo vapor ainda precisam de produção. Não há motor, hitboxes, animações de locomoção, transição de fases, encaixes definitivos ou testagem de gameplay neste pacote.
