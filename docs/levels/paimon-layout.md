# Planta de implementação — Palácio de Paimon

Versão 0.2 · Proposta para protótipo. A ordem dos encontros é requisito estabelecido; dimensões, quantidades e tempos abaixo são hipóteses iniciais, sujeitas a playtest e aprovação.

## Coordenadas
Use a largura da câmera jogável como unidade W. Cada uma das seis zonas é contígua. Os intervalos não incluem margens externas (que dependerão do motor). A câmera progredirá no eixo horizontal; o mapa ilustrado pode quebrar visualmente a fase em linhas para caber na página, mas o jogo não terá saltos entre linhas.

| Zona | Início (W) | Fim (W) | Extensão | Objetivo |
|---|---:|---:|---:|---|
| Necrópole | 0 | 3 | 3 W | Apresentar espíritos inferiores |
| Salão das Trombetas | 3 | 4 | 1 W | Derrotar Bebal |
| Galerias subterrâneas | 4 | 8 | 4 W | Combinar ameaças terrestres e aéreas |
| Câmara dos Címbalos | 8 | 9 | 1 W | Derrotar Abalam |
| Corredor dos Selos | 9 | 13 | 4 W | Intensificar ondas de espíritos |
| Santuário real | 13 | 14.5 | 1,5 W | Derrotar Paimon |

## Distribuição proposta de ondas

| Zona | Onda | Espíritos | Gatilho |
|---|---:|---|---|
| 1 | 1 | 2 Zalanes | Entrada na necrópole |
| 1 | 2 | 1 Zalanes + 1 Rukum | Avanço |
| 1 | 3 | 2 Zalanes + 1 Ugola | Último trecho |
| 3 | 1 | 2 Rukum + 1 Zalanes | Depois de Bebal |
| 3 | 2 | 1 Ebaron + 1 Ugola | Avanço |
| 3 | 3 | 2 Zalanes + 1 Rukum + 1 Ugola | Antes de Abalam |
| 5 | 1 | 2 Ebaron + 1 Rukum | Depois de Abalam |
| 5 | 2 | 2 Zalanes + 2 Ugola | Avanço |
| 5 | 3 | 2 Rukum + 1 Ebaron + 1 Zalanes | Antes de Paimon |

Utilizar os outros espíritos do bestiário em variações posteriores de ondas; as habilidades deles ainda não foram definidas. Os espíritos devem ser menores que os heróis. O número de inimigos ativos deve respeitar a clareza visual.

## Fluxo e checkpoints
1. O corredor introduz inimigos e termina diante de uma porta de pedra.
2. Ao entrar no salão de Bebal, bloqueie a saída e as transições de câmera. Bebal é o único miniboss presente. A vitória abre a porta de saída.
3. Após a vitória, ofereça um ponto de recuperação/checkpoint; seguir pela galeria com novas ondas.
4. A câmara de Abalam é uma arena independente; vitória libera o último corredor.
5. Segundo checkpoint antes da entrada no santuário.
6. Feche a arena de Paimon quando os heróis chegarem. A chefe invoca espíritos comuns (não Bebal nem Abalam). A vitória encerra a fase.

## Regras de escala
Para um herói de 64 px de altura (exemplo, não resolução fixada):
- Espíritos inferiores: 29–42 px.
- Bebal e Abalam: 96–115 px.
- Paimon no dromedário: 173–192 px.

A altura é medida do chão ao topo do personagem sem efeitos mágicos. Sprite de Abalam em voo pode ocupar mais espaço, mas deve manter o tamanho corpóreo definido. Separar colisão de desenho. A dimensão final depende da resolução escolhida.

## Requisitos de protótipo
- Máquina de estados para zonas: exploração, arena bloqueada, encontro ativo, vitória, saída liberada.
- Spawn por gatilhos ao avançar; não gerar inimigos fora das zonas previstas.
- Controle claro de limite de inimigos ativos e sinais de preparação dos ataques.
- Paimon só pode ativar invocação de espíritos inferiores.
- Sem encontro simultâneo dos dois minibosses.
- Motor, resolução e controle ainda a definir; arte final requer spritesheets, pivôs e caixas de colisão consistentes.
