# Laboratório dos Espíritos Aprisionados — conceito de cenário
**Estado:** proposta de level design, sem motor definido. Não altera a fase aprovada de Paimon nem fixa a localização do laboratório na campanha.

![Estudo de cenário](../../assets/levels/laboratorio-alquimico-v1.png)

## Identidade visual
Oficina erudita abandonada, inspirada em laboratórios medievais e renascentistas: pedra escura, vigas e estantes de madeira, atanores, alambiques, retortas, recipientes de vidro e cerâmica, balanças, almofarizes, astrolábios, esferas armilares, manuscritos, diagramas astrais, quadrados mágicos e selos de cera. Paleta de âmbar dos fornos, cobre envelhecido, verde-oliva dos frascos e sombras arroxeadas. A simbologia e o aprisionamento de espíritos são composição ficcional, não reconstrução de um laboratório específico. Manter a pixel art de arcade 16 bits original e a direção histórica.

## Layout jogável (proposta)
Três níveis de circulação, com acesso por escadas e plataformas intermediárias; distâncias dependem da física a definir.
- **Depósito de frascos:** corredor baixo sob estantes e plataformas superiores. Primeiro frasco demoníaco isolado ensina a reconhecer o aviso e desviar da queda.
- **Sala de destilação:** bancadas elevadas, passarelas, fornos e retortas. Gêiseres de vapor saem de uma válvula após borbulhamento e pausa legíveis. Rota baixa curta, rota superior alternativa com frascos esparsos.
- **Galeria dos experimentos:** homúnculo numa bancada elevada dispara pulsos de encolhimento; frascos de demônios em diferentes alturas exigem mudança de rota. Reservar espaço de aterrissagem e não sobrepor avisos de modo a eliminar saídas.
- **Câmara dos selos:** círculo e diagramas planetários ao fundo, acesso à saída; possibilidade de desafio ou encontro posterior, sem chefe obrigatório definido.

O fundo é passivo, escurecido e menos contrastado. Somente superfícies de colisão recebem borda iluminada consistente; estantes de fundo não são plataformas, exceto trechos explicitamente desenhados como tal.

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
