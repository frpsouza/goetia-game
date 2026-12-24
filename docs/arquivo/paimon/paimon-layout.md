# Planta de implementação — Palácio de Paimon
Versão 0.3 · Nível de ação e plataforma. Requisito: corredores com múltiplos andares, plataformas e estratégias individuais, sem fileiras de espíritos. Coordenadas abaixo são proposta para protótipo (não mapa de colisão final).

## Coordenadas e escalas
W = largura da câmera; H = altura do herói. Coordenada horizontal cresce à direita; altura relativa ao piso mais baixo (Y positiva para cima). Topologia e extensões são iniciais. A câmera acompanha o jogador nos dois eixos quando necessário. A fase é contínua, mesmo que o panorama seja apresentado em três linhas.

| Zona | Início W | Fim W | Topologia |
|---|---:|---:|---|
| Necrópole | 0 | 3 | Ruínas abertas; chão, terraços e colunas, ponte quebrada |
| Salão das Trombetas | 3 | 4 | Arena independente de Bebal |
| Galerias | 4 | 8 | Dois/três pisos interligados por escadas e passarelas |
| Câmara dos Címbalos | 8 | 9 | Arena independente de Abalam |
| Corredor dos Selos | 9 | 13 | Cripta, ponte superior, plataformas suspensas, passagens por baixo |
| Santuário real | 13 | 14,5 | Arena independente de Paimon |

### Regras de navegação
- Andar baixo y=0; patamar intermediário por volta de 1,5 H; patamar superior por volta de 3 H. Alturas e vãos são ajustados à física dos saltos.
- Variação de terreno funcional: plataformas sólidas, passagens de um sentido quando implementadas, escadas ou patamares intermediários e rotas alternativas. Não representar como piso caminhável um ornamento de fundo.
- Calibrar alcance horizontal do salto e altura antes de fixar os vãos. Toda rota obrigatória precisa ter acesso seguro, nenhum salto cego e uma área de aterrissagem legível.
- Plataformas inferiores e superiores podem permitir escolhas de combate; no mínimo um percurso completo sempre acessível, sem necessidade de habilidade exclusiva de um herói.
- Em desvãos, use quedas, descidas a patamares inferiores ou rotas verticais; armadilhas devem ser sinalizadas e não causar morte inevitável.
- O enquadramento deve revelar ameaças antes de o jogador entrar no seu alcance; não disparar fora da área legível da câmera.

## Encontros distribuídos
As posições listadas em W são gatilhos/locais aproximados, não coordenadas finais. Cada ameaça é posicionada por função, não por ordem de sprite. O bestiário tem as estratégias e avisos detalhados.

| Zona | X aproximado | Altura (H) / local | Espírito | Dinâmica |
|---|---:|---|---|---|
| 1 | 0,40 | 0 / atrás de coluna | Zalanes | Emboscada lateral ao passar |
| 1 | 1,15 | 1,5 / parapeito | Ugola | Rajadas desviam o avanço |
| 1 | 1,95 | 1,5 / terraço | Roffles | Salto de plataforma e perseguição |
| 1 | 2,60 | 3 / torre | Rukum | Mergulho diagonal sobre salto |
| 3 | 4,50 | 0 / muro inferior | Ebaron | Materializa-se ao cruzar a cripta |
| 3 | 5,60 | 1,5 / passarela | Astolit | Patrulha e contra-ataque |
| 3 | 5,95 | 3 / voo sobre vão | Menolik | Chuva de partículas |
| 3 | 7,00 | 3 / sacada | Achaniel | Feixe diagonal delimitado |
| 3 | 7,40 | 0 / piso sólido | Kabersa | Tremor exige salto ou rota alta |
| 5 | 9,80 | 3 / poleiro | Aglafos | Mergulho vertical |
| 5 | 10,55 | 1,5 / terraço | Sudoron | Poções em arco |
| 5 | 10,65 | abaixo da ponte | Came | Braços emergem da borda |
| 5 | 11,55 | entre 1,5 e 3 / vão | Tacaros | Voo em zigue-zague |
| 5 | 12,20 | 0 / ponte de saída | Dison | Ataque alternado dos dois lados |
| 5 | 12,65 | 3 / nicho superior | Agafali | Projéteis espectrais em duas alturas |

### Microdesafios
- Necrópole: ensinar salto para o terraço, lidar com ameaça aérea e terrestre; mostrar que aproximar-se pela rota alta ou baixa muda o risco.
- Galerias: subida e descida entre andares; escolher entre contornar o tremor de Kabersa pelo piso superior ou vencer a ameaça diretamente. Combinar Ebaron e Astolit somente quando o jogador já teve tempo de conhecê-los.
- Corredor ritual: rotas paralelas, espaços de queda e ataque de flanco; alternar ataques de cima e de baixo. Usar combinações de inimigos apenas quando suas janelas de ataque não eliminam todas as saídas.
- Encontros regulares não exigem sempre exterminar tudo; permitir avanço e evasão se a saída estiver acessível. Arenas de chefes bloqueiam a progressão até vitória.

## Fluxo e checkpoints
Piso inicial → Bebal sozinho → checkpoint → galerias → Abalam sozinho → checkpoint → corredor → Paimon. A arena final tem espaço para projéteis e invocações (espíritos inferiores, nunca Bebal ou Abalam). A vitória encerra a fase. Checkpoints e recuperação são propostas.

## Escala
Herói 64 px como exemplo; espíritos 29–42 px; Bebal e Abalam 96–115 px; Paimon no dromedário 173–192 px. Medir o sprite sem efeitos; o posicionamento aéreo não altera sua altura corpórea. A resolução final e as colisões serão definidas separadamente.

## Requisitos de protótipo
- Gravidade, salto, colisão em plataformas, mudança de altura, câmera e estados de aterrissagem.
- Estados individuais de inimigo: inativo/patrulha, aviso, ataque, recuperação, morte.
- Gatilhos espacialmente distribuídos; não gerar fileiras a uma altura única.
- Projéteis e ataques seguem padrões individuais do bestiário; avisos visuais consistentes.
- Arenas individuais de Bebal, Abalam, Paimon; não repetir minibosses na luta final.
- Motor, resolução e controles ainda a decidir. Playtest necessário para ajustar física, distâncias, dano e cadência.
