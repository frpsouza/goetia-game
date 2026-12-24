# Laboratório dos Espíritos Aprisionados — conceito de cenário
**Estado:** proposta de level design, sem motor definido. Desde 24/12/2026 é o foco do jogo, por decisão do autor (protótipo em `prototipos/laboratorio/`); a fase de Paimon está arquivada.

![Estudo de cenário](../../assets/levels/laboratorio-alquimico-v1.png)

**Em revisão (24/12/2026):** o autor quer trocar os demônios da Goétia por criaturas de bestiário medieval e renascentista e acrescentar máquinas gigantes ao cenário. Das [prévias animadas](../../prototipos/conceitos-laboratorio/index.html), ele escolheu roda de livros, pelicano, cabeça de vapor e pilões, parafuso d’água, forno dos quatro ventos, homúnculos, golem e a decoração de manuscritos: já estão no [protótipo](../../prototipos/laboratorio/README.md), com desenho provisório. O diabo na garrafa deu lugar ao homúnculo. Os djinns, Bael e Astarot continuam até nova decisão; onde o texto abaixo cita o diabo na garrafa, vale a versão anterior.

## Identidade visual
Oficina erudita abandonada, inspirada em laboratórios medievais e renascentistas: pedra escura, vigas e estantes de madeira, atanores, alambiques, retortas, recipientes de vidro e cerâmica, balanças, almofarizes, astrolábios, esferas armilares, manuscritos, diagramas astrais, quadrados mágicos e selos de cera. Paleta de âmbar dos fornos, cobre envelhecido, verde-oliva dos frascos e sombras arroxeadas. A simbologia e o aprisionamento de espíritos são composição ficcional, não reconstrução de um laboratório específico. Manter a pixel art de arcade 16 bits original e a direção histórica.

## Layout jogável (proposta)
**Planta v1.1 (pedido direto do autor):** seis pisos (dois subterrâneos, térreo e três andares superiores) dentro de 7 × 5 telas. Térreo e primeiro andar compartilham a terceira faixa de câmera. Entrada no térreo, descida ao Sapo e subida por outra ala até Astarot. Ver [planta, distribuição dos inimigos e dados de layout](laboratorio-layout.md). Distâncias dependem da física a definir.
- **Depósito de frascos:** corredor baixo sob estantes e plataformas superiores. Primeiro frasco demoníaco isolado ensina a reconhecer o aviso e desviar da queda.
- **Sala de destilação:** bancadas elevadas, passarelas, fornos e retortas. Gêiseres de vapor saem de uma válvula após borbulhamento e pausa legíveis. Rota baixa curta, rota superior alternativa com frascos esparsos.
- **Galeria dos experimentos:** homúnculo numa bancada elevada dispara pulsos de encolhimento; frascos de demônios em diferentes alturas exigem mudança de rota. Reservar espaço de aterrissagem e não sobrepor avisos de modo a eliminar saídas.
- **Câmara dos selos:** círculo e diagramas planetários ao fundo, acesso à saída; arena de Astarot, chefe final da fase (ver Sequência da fase).

O fundo é passivo, escurecido e menos contrastado. Somente superfícies de colisão recebem borda iluminada consistente; estantes de fundo não são plataformas, exceto trechos explicitamente desenhados como tal.

## Sequência da fase e chefes
**Decidido:** a ordem dos chefes é Sapo do nigredo, Bael e Astarot, e a fase tem uma máquina de destilação. Astarot é o chefe final. **Proposta a testar:** mecânicas, tamanhos, tempos e a distribuição abaixo.

| Trecho | O que acontece | O que o jogador aprende |
|---|---|---|
| 1. Entrada | Abramelin entra na oficina. Uma garrafa cai longe dele, quebra e solta um diabo. | A sequência de aviso, queda e ruptura, sem risco. |
| 2. Depósito de frascos | Primeira garrafa no caminho, com um Elixir solar ao lado. Um candil com djinn do fogo, isolado. | Diferença entre inimigo, recompensa e receptáculo. |
| 3. Máquina de destilação, apagada | Sala central. A máquina está fria e bloqueia a subida. | Há algo a religar. |
| 4. **Sapo do nigredo** (miniboss) | Arena baixa, com prateleiras dos dois lados. Deixa a matéria negra. | Usar as garrafas que caem contra o inimigo. |
| 5. Máquina, primeiro estágio | O forno acende. Jatos de vapor passam a mover plataformas. | Ler o ritmo do vapor. |
| 6. Galeria dos experimentos | Homúnculo, venenos, jarro com djinn do vento e incensário com djinn da fumaça. | Combinar altura, vento e nuvens. |
| 7. **Bael** (segundo miniboss) | Passarelas em três alturas, com válvulas de vapor. Deixa a prata. | Usar o vapor para revelar o invisível. |
| 8. Máquina, segundo estágio | Matéria negra e prata são destiladas. Sai o anel de prata. | O anel protege de nuvens tóxicas por pouco tempo. |
| 9. Câmara dos selos | Trecho curto com tigelas de encantamento nas soleiras, antídoto e ponto de retorno. | Praticar o anel antes do chefe. |
| 10. **Astarot** (chefe final) | Círculo dos selos. A máquina, ao fundo, chega ao último estágio. | Tudo junto. |

Pontos de retorno sugeridos: depois do Sapo, depois de Bael e antes de Astarot. Com três chefes, manter os trechos 5 a 9 curtos. Se a fase ficar longa no playtest, dividi-la em duas partes depois de Bael.

### Máquina de destilação
Atanor, alambique de cobre, serpentina e receptáculo, em uma torre visível ao fundo de vários trechos. É o marcador de progresso da fase: cada chefe vencido libera um estágio e muda a cor do líquido e da luz da sala.

| Estágio | Cor | Quando | Efeito no cenário |
|---|---|---|---|
| Nigredo | negro | até vencer o Sapo | Máquina fria, tubos entupidos, rota de cima fechada. |
| Albedo | branco | depois do Sapo | Vapor nas válvulas: ergue plataformas e revela Bael. |
| Rubedo | vermelho | depois de Bael | Destila o anel de prata; na luta final, os tubos soltam jatos na arena. |

- Interação simples: atingir uma válvula ou alavanca com qualquer ataque. Nenhuma receita a decorar.
- O jato borbulha e faz uma pausa antes de sair. O vapor branco move e revela; não causa dano no primeiro contato do jogador com ele.
- Diferenciar por forma, além da cor: vapor da máquina sai em coluna vertical; nuvem venenosa é baixa e delimitada; fumaça de djinn tem silhueta.

### Sapo do nigredo — miniboss (250%)
Imóvel, no fundo da arena. Usa o [atlas existente](../../assets/animations/novas-criaturas/README.md).
- **Língua:** incha a garganta e varre o piso. Saltar ou subir na prateleira.
- **Impacto:** o golpe da língua sacode as prateleiras e derruba garrafas, com o aviso normal.
- **Vapores:** cobrem o piso baixo por alguns segundos. Usar as prateleiras.
- **Como vencer:** fazer uma garrafa cair sobre ele o deixa atordoado; subir então ao dorso e destruir os parasitas.

### Bael — segundo miniboss (175%)
Rei de três cabeças: sapo, homem coroado e gato, sobre patas de aranha. A cabeça de sapo liga esta luta à anterior. Anda pelas paredes e passarelas.
- **Sapo:** cospe veneno em arco, que forma uma poça curta.
- **Homem:** ordem rouca, em onda horizontal que exige salto; em seguida, Bael fica invisível.
- **Gato:** bote rápido entre passarelas, com os olhos acesos como aviso.
- **Como vencer:** a cabeça que vai agir se ilumina e fica vulnerável logo depois do ataque. Invisível, ele deixa marcas das patas no pó; acionar uma válvula de vapor o revela e o derruba.

### Astarot — chefe final (150% a pé; cerca de 240% montado)
Grande duque: anjo decaído e coroado, montado em um dragão, com uma víbora na mão. O hálito é a arma principal.
- **Montado:** o dragão cruza a câmara e derruba garrafas. Alcançar Astarot pelas plataformas altas.
- **Hálito:** ele inspira, a luz escurece e uma nuvem toma a câmara. O anel de prata protege por poucos segundos; a Essência lunar também protege. Sempre deixar um ponto alto livre da nuvem.
- **A pé:** com o dragão derrotado, ataca com a víbora, que envenena. Fica vulnerável logo depois do bote.
- **Final:** os jatos da máquina dissipam a nuvem quando o jogador atinge as válvulas. Vencido, ele é selado no círculo, e a máquina produz a Pedra filosofal.

### Regras comuns
- Qualquer herói deve conseguir vencer. O anel é um item da fase, igual para todos. Abramelin pode selar de novo um diabo ou djinn (habilidade proposta), mas nenhuma luta depende disso.
- Os power-ups ajudam, sem serem indispensáveis. Repor um antídoto antes de Bael e outro antes de Astarot.
- Durante os chefes, no máximo uma garrafa em aviso por vez, e nenhum djinn.
- Astaroth também é chefe em um jogo comercial conhecido do gênero. Desenhar a partir dos grimórios (dragão, víbora, hálito e anel) e não reproduzir aquele personagem.

### Referências
- Bael com cabeças de sapo, homem e gato, e o poder da invisibilidade: [Bael](https://en.wikipedia.org/wiki/Bael_(demon)).
- Astarot sobre o dragão, a víbora, o hálito e o anel mágico: [Goetia de Mathers](https://www.fromoldbooks.org/Mathers-Goetia/pages/029-Seal-of-Astaroth) e [Astaroth](https://en.wikipedia.org/wiki/Astaroth). A origem do anel na máquina e o uso das garrafas são criação do jogo.

### Sprites criados — lista de arte da fase
[Pacote do laboratório](../../assets/sprites/laboratorio/README.md) · [Galeria](../../assets/sprites/laboratorio/index.html) · [Manifesto](../../assets/sprites/laboratorio/manifest.json)
- **Astarot:** [montado, a pé e ataques](../../assets/sprites/laboratorio/source/astarot.png); [dragão íntegro e derrotado, víbora e hálito](../../assets/sprites/laboratorio/source/astarot-acessorios.png).
- **Bael:** [nova versão de três cabeças, repouso e três ataques](../../assets/sprites/laboratorio/source/bael.png), sem alterar a original.
- **Máquina:** [torre nos três estágios de cor](../../assets/sprites/laboratorio/source/maquina.png), válvula e dois jatos independentes.
- **Sapo:** [atordoado, vulnerável sem parasitas, larva e corvo separados](../../assets/sprites/laboratorio/source/sapo.png).
- **Itens:** [matéria negra, prata e anel; válvula e vapor](../../assets/sprites/laboratorio/source/itens.png).

As seis pranchas estão acompanhadas de 25 PNGs RGBA recortados individualmente e escalados provisoriamente, com pivôs aproximados. Ainda faltam ciclos completos de animação, colisões, efeitos limpos/separados de ataques, rastro de patas de Bael, camadas do cenário e testes no motor. A arte original permanece preservada.

## Diabo na garrafa: armadilha ambiental + inimigo
O conceito de criatura original é o pequeno diabo vermelho, com chifres e asas, preso numa garrafa de vidro verde com selo vermelho. Meta anterior: 45% da altura do herói; validar também a escala do recipiente. Usar o [atlas já criado](../../assets/animations/novas-criaturas/README.md) como ponto de partida; é preciso desenhar poses adicionais de inclinação/queda e locomoção.

| Estado | Comportamento | Contrajogo |
|---|---|---|
| Inativo | Frasco repousa perto da borda da prateleira, demônio visível; frente de fundo contrastada. | Reconhecer o recipiente; evitar cruzar sua zona de queda. |
| Aviso | Ao entrar no raio de gatilho, o diabo bate no vidro, a garrafa oscila e o selo pisca; som de vidro. | Recuar, mudar de piso ou atravessar antes da queda. |
| Queda | Frasco inclina, tomba e cai sob gravidade; contato direto causa dano (a testar). | Sair da trajetória vertical/diagonal. |
| Ruptura | Ao tocar o primeiro piso sólido abaixo, o vidro se parte e o diabo surge. Fragmentos visuais sem dano proposto. | Janela curta de recuperação e reação. |
| Liberto | Pequeno salto/voo baixo, perseguição breve; prepara sopro de fumaça com aviso distinto. | Ataque básico, salto evasivo ou mudança de nível. |
| Resolvido | Inimigo derrotado, dissipado ou selado; não repete indefinidamente no mesmo frasco. | Abramelin pode tentar selá-lo novamente (habilidade proposta, não obrigatória). |

Objetos atacados diretamente também podem romper-se antes de cair; avaliar interação em teste. Evitar quedas de fora da câmera e frascos que caem instantaneamente sem aviso. Proposta de ajuste inicial: aviso de 0,6–1,0 s e pausa de 0,25–0,4 s antes do primeiro ataque após ruptura; confirmar em playtest. O jogador deve conseguir vencer com qualquer herói.

Tipos de frascos visualmente distinguíveis: vidro comum (decoração), frasco de recompensa (símbolo de metal/planeta, sem selo demoníaco), vidro verde com selo vermelho (diabo), recipiente arredondado com líquido azulado e etiqueta mercurial (homúnculo), veneno com caveira/lacre escuro (perigo localizado ou item nocivo), antídoto com emblema floral claro. Usar cor, silhueta, símbolo e movimento combinados.

## Frascos de recompensa (decisão)
Nem todos os frascos contêm inimigos: alguns contêm power-ups. O depósito ensina a diferença por silhueta, cor, símbolo e movimento, sem exigir que o jogador conheça os glifos alquímicos.

![Prancha conceitual de frascos de recompensa](../../assets/levels/laboratorio-powerups-v1.png)

Prancha em ordem de leitura: solar, mercúrio, Marte; lunar, Júpiter, pedra filosofal. Estudo visual, não atlas final; reduzir e recortar para escala de jogo.

Os efeitos e símbolos abaixo são propostas para playtest; não representam propriedades históricas reais dos metais.
 
| Power-up | Identidade visual | Efeito proposto |
|---|---|---|
| Elixir solar (ouro) | Frasco arredondado dourado, símbolo do Sol | Recuperação de vida |
| Mercúrio | Ampola estreita azul-prateada, símbolo de Mercúrio | Velocidade temporária |
| Essência de Marte (ferro) | Frasco robusto avermelhado, símbolo de Marte | Dano de ataque temporariamente ampliado |
| Essência lunar (prata) | Frasco claro com crescente | Proteção temporária |
| Essência de Júpiter (estanho) | Frasco azul-violeta, símbolo de Júpiter | Recuperação de energia mágica (se houver medidor) |
| Pedra filosofal | Cristal rubro dentro de recipiente octogonal | Recompensa rara, potencializa magias temporariamente |

- Frascos de recompensa ficam imóveis até serem atingidos; um ataque pode quebrá-los no lugar ou derrubá-los para que se rompam ao tocar um piso, conforme o posicionamento; em ambos os casos, liberam o item recolhível. Frascos demoníacos têm selo vermelho, criatura visível e oscilam no aviso antes de cair por conta própria.
- Frascos seguros não causam dano na quebra; não fazer a recompensa desaparecer em um abismo inacessível. Deixar claros quais recipientes são interativos.
- Espalhar recompensas em prateleiras e rotas elevadas opcionais, entremeadas por armadilhas e inimigos. Não alinhar os recipientes em séries de recompensas idênticas.
- Primeira recompensa acessível, seguida de combinação com o primeiro diabo, para ensinar o contraste. Recompensas raras exigem uma rota ou desafio adicional (não obrigatório).
- Duração, intensidade, frequência, regras de acúmulo e compartilhamento em cooperação ficam em aberto; nenhum power-up deve ser indispensável para completar o trecho.

## Frascos venenosos (decisão)
Além de inimigos e power-ups, há recipientes com veneno. A composição é inteiramente fictícia; efeitos abaixo são propostas de gameplay.

![Prancha conceitual de venenos e antídoto](../../assets/levels/laboratorio-venenos-v1.png)

| Frasco | Sinal visual | Efeito proposto | Contrajogo |
|---|---|---|---|
| Veneno verde | Vidro angular, líquido verde turvo, caveira e lacre escuro | Quebra e forma poça tóxica temporária sobre o primeiro piso atingido | Saltar a poça, usar outra altura ou esperar dissipação |
| Veneno volátil | Frasco estreito com vapor violeta e caveira | Quebra e cria nuvem localizada temporária; contato aplica envenenamento | Sair da área sinalizada antes da expansão; contornar por outra altura |
| Elixir corrompido | Frasco irregular, líquido amarelado turvo, bolhas escuras e pequena caveira | Após quebra, libera item de aparência suspeita; se recolhido, aplica envenenamento | Não recolher; antídoto cancela o efeito |
| Antídoto | Frasco de vidro em gota, líquido turquesa límpido, emblema floral claro | Cancela o efeito ativo de envenenamento | Recolher em segurança |

Prancha em ordem de leitura: verde, volátil; elixir corrompido, antídoto. É arte conceitual, não atlas final.

- Frascos venenosos podem cair quando atingidos ou derrubados por um diabo; mantêm o padrão de gravidade e colisão dos outros recipientes. Para uma queda automática, usar um aviso visual e proporcionar rota de fuga.
- Envenenamento é estado temporário: perda gradual de vida proposta; comunicar por ícone, tonalidade e pequenos pulsos no personagem. Não acumular indefinidamente, não aplicar morte instantânea; ajustar duração/dano por playtest.
- Poças e nuvens se dissipam. Não bloquear simultaneamente todas as rotas e não deixar perigos fora do enquadramento atingirem o jogador sem aviso.
- Power-ups legítimos têm glifos planetários e líquidos límpidos; venenos têm caveira, turbidez e/ou lacre escuro. Usar forma e símbolo, não somente cor.
- Distribuir venenos nas áreas de destilação, em prateleiras acima de rotas baixas e em atalhos opcionais. A primeira exposição deve ensinar o salto/evasão em situação isolada. Antídotos podem aparecer nas rotas altas, mas não são obrigatórios para completar o nível.
- Avaliar em playtest se venenos também afetam inimigos; não definir ainda regras de dano entre criaturas ou interação com cooperação.

## Djinns e receptáculos de encantamento (decisão)
Além de frascos de vidro, certas lâmpadas de bronze, jarros metálicos lacrados e incensários liberam djinns; tigelas de encantamento protetoras podem liberar espíritos se perturbadas. Distribuir as lâmpadas em nichos, jarros em prateleiras e incensários em passarelas, e as tigelas nas soleiras da câmara dos selos. O lacre dos recipientes metálicos cede, em vez de o metal estilhaçar. Ver [prancha, referências e padrões individuais](djinns-receptaculos.md).

## Limitações do estudo visual
Os frascos e o homúnculo aparecem ampliados no mockup para evidenciar o mecanismo; na produção, corrigir a escala conforme o bestiário (diabo 45%, homúnculo 30%). O panorama ilustra a oficina e não representa todas as quatro zonas descritas em planta definitiva.

## Próxima produção
Separar tiles de paredes, piso e estantes caminháveis; objetos individuais (forno, alambique, bancada, livros, símbolos, vidraria), versões de iluminação e camadas de parallax. Animar aviso/inclinação/queda/ruptura e estados livres do diabo; criar também poças, nuvens tóxicas, ícone de envenenamento e sprites recolhíveis. O mockup é referência artística, não mapa de colisão nem assets finais.
