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

Tipos de frascos visualmente distinguíveis: vidro comum (decoração ou item, sem selo demoníaco), vidro verde com selo vermelho (diabo), recipiente arredondado com líquido azulado e etiqueta mercurial (homúnculo), substância volátil com símbolo próprio (perigo localizado). Usar cor, silhueta, símbolo e movimento combinados.

## Limitações do estudo visual
Os frascos e o homúnculo aparecem ampliados no mockup para evidenciar o mecanismo; na produção, corrigir a escala conforme o bestiário (diabo 45%, homúnculo 30%). O panorama ilustra a oficina e não representa todas as quatro zonas descritas em planta definitiva.

## Próxima produção
Separar tiles de paredes, piso e estantes caminháveis; objetos individuais (forno, alambique, bancada, livros, símbolos, vidraria), versões de iluminação e camadas de parallax. Animar aviso/inclinação/queda/ruptura e estados livres do diabo. O mockup é referência artística, não mapa de colisão nem assets finais.
