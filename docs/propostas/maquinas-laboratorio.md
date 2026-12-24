# Máquinas do Laboratório (proposta)

**Estado:** proposta do Claude, a pedido do autor. O autor decidiu que as máquinas são animadas e fazem algo contra o jogador, como lançar gases tóxicos ou queimar; a lista, os nomes e os tempos abaixo ainda não estão decididos.

Cada máquina segue o mesmo ciclo legível: **repouso → aviso → efeito → recarga**. O aviso dura pelo menos 0,5 s e é visível e audível. Nenhuma máquina mata de uma vez, e sempre há um lugar seguro ou um momento seguro para passar.

Medidas para a tela de 320 × 240 com o herói de 32 px; um bloco tem 16 px.

## Máquinas

| Máquina | O que é | O que faz no jogo | Aviso | Como passar | Onde |
|---|---|---|---|---|---|
| **Alambique** (destilador) | Caldeira de cobre com capitel e bico, a máquina já presente na fase | Solta uma nuvem tóxica em volta da base, de 3 × 2 blocos, por 2 s | Borbulha e o capitel treme | Esperar a nuvem baixar ou passar por cima | Nigredo, junto a rotas baixas |
| **Atanor** (forno) | Torre de tijolos que mantém o fogo constante | Cospe um jato de fogo horizontal de 3 blocos pela boca | A boca brilha cada vez mais forte | Saltar o jato ou passar na pausa | Pisos de passagem, em pares alternados |
| **Prensa** | Pilão ou prensa de parafuso pendurada no teto | Desce de uma vez até o piso e sobe devagar | Treme e solta poeira | Passar quando ela sobe; parada embaixo, ela esmaga | Corredores baixos, em séries com ritmos diferentes |
| **Caldeirão** (banho-maria) | Panela grande sobre fogareiro, com água fervente | Lança três gotas ferventes em arco para os lados | A água sobe e transborda | Ficar longe da borda ou abaixar | Plataformas médias |
| **Fole** | Fole gigante que aviva o atanor | Empurra o herói por 5 blocos na direção do sopro | As placas se abrem devagar | Segurar contra o vento ou usá-lo para cruzar um vão maior | Antes de vãos, a favor ou contra |
| **Cadinho** | Crisol com metal derretido, pendurado | Pinga gotas de metal que queimam ao cair | A gota cresce na borda antes de cair | Passar entre as gotas | Tetos sobre passarelas |
| **Engrenagens** | Rodas dentadas ligadas à máquina principal | Movem plataformas para os lados ou para cima e para baixo | Rangem ao inverter | Subir na hora certa | Vãos largos e poços |
| **Balança alquímica** | Balança de dois pratos | Plataforma que afunda do lado em que o herói pisa e sobe do outro | Os pratos oscilam | Correr para o lado certo | Subidas, como alternativa a escadas |
| **Tanque de larvas** | Tonel do nigredo cheio de matéria podre | Solta uma larva a cada poucos segundos, como os mortos que saem da terra em jogos do gênero | O líquido borbulha | Quebrar o tonel ou passar rápido | Térreo e subsolo |

## Máquina principal (destilaria)

A torre de destilação continua marcando o progresso (nigredo, albedo, rubedo) e passa a ser perigosa em cada estágio:

- **Nigredo:** fria, mas os tubos entupidos vazam gás tóxico em intervalos.
- **Albedo:** solta jatos de vapor que escaldam ao subir; o mesmo vapor move as plataformas.
- **Rubedo:** a fornalha lança labaredas; na luta com Astarot, os tubos soltam jatos na arena.

## Sensores das garrafas

Decisão do autor: as garrafas com diabos caem quando o herói passa por um **sensor de aproximação**. No jogo, o sensor é um feixe fino e tracejado que desce da prateleira até o piso. Cruzar o feixe dispara o aviso (a garrafa oscila) e a queda. Saltar por cima do feixe não o dispara: é a resposta de quem lê o cenário.
