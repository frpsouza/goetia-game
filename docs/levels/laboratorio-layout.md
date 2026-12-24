# Laboratório dos Espíritos Aprisionados — planta 7 × 5 (v1.1)

**Proposta de level design solicitada diretamente por Francis em 23/12/2026.** São 6 pisos arquitetônicos, 5 faixas verticais de câmera e até 7 telas de largura, com 30 das 35 células ocupadas. O térreo e o 1º andar compartilham a faixa 3: o lado oeste é a entrada e o salão térreo; o lado leste possui mezanino contínuo e arena de Bael. A largura e as alturas de salto são provisórias, não constituem colisões prontas.

![Planta esquemática](../../assets/levels/laboratorio-layout-v1.png)

[Dados da planta (JSON)](laboratorio-layout-v1.json) · [SVG editável](../../assets/levels/laboratorio-layout-v1.svg) · [Esboço de cada tela](https://frpsouza.github.io/goetia-game/assets/posters/laboratorio-telas.html), gerado do JSON por [tools/telas-laboratorio](../../tools/telas-laboratorio/README.md)

## Corte vertical e ambientação

| Piso | Telas | Cenário e elementos | Inimigos e objetivo |
|---|---|---|---|
| 3º andar | D1–G1 | Câmara de invocação, selos em latão no piso, inscrições, candelabros, astrolábio suspenso, duas válvulas de bronze, janelas altas | Espírito aprisionado na tigela, diabo de prateleira e Astarot na arena de duas telas. A válvula dispersa seu hálito; pedra filosofal após vencer. |
| 2º andar | C2–G2 | Galeria dos metais, balanças de precisão, cadinhos, pinças, lingotes, tubos de cobre, ateliê da prata, câmara lunar opcional | Djinn do fogo no nicho alto, diabo de garrafa e veneno na passarela baixa; Rubedo e obtenção do anel. |
| 1º andar | E3–G3, alcançado em D3 | Galeria suspensa sobre o térreo, ponte de madeira e cobre, válvulas e plataforma móvel, arena de pé-direito alto | Bael alterna ataques de suas três cabeças. Vapor revela a criatura invisível; recompensa de prata. |
| Térreo | A3–D3 | Pórtico, manuscritos, bibliotecas, quadrados mágicos, esferas armilares e incensários. Entrada em A3 e retorno separado em B3. | Djinn da fumaça na sacada, frasco volátil e diabo na subida à primeira galeria. |
| Subsolo 1 | A4–G4 | Escadas de pedra, fornos, alambiques, retortas, condensadores, bancadas sobrepostas, poço de vapor | Veneno volátil na descida, diabo de frasco, homúnculo em bancada alta, djinn do vento próximo ao poço. Albedo. |
| Subsolo 2 | A5–G5 | Depósitos úmidos, barris, estantes de ânforas, nichos de lâmpadas árabes, forno frio e resíduos negros | Diabos caem de alturas diferentes; djinn do fogo sai da lâmpada; poça tóxica e Sapo do Nigredo, que deixa matéria negra. |

Todos os pisos devem usar a linguagem medieval/renascentista da Goétia, com metais envelhecidos, madeira, vidro irregular, celas e lacres de cera. Selos, diagramas planetários, letras hebraicas estilizadas e ornamentação geométrica árabe são elementos do universo ficcional. Evitar tubulação industrial moderna, mostradores elétricos ou néon.

## Progressão

1. A3 (entrada) → A4 → A5: descer pelo lado esquerdo, sem acesso direto ao mezanino do leste.
2. A5 → B5 → C5 → D5 → E5 → F5/G5: primeira garrafa isolada, nicho do djinn, máquina fria, Sapo. A recompensa é a matéria negra.
3. G5 → G4 → F4 → E4 → D4 → C4 → B4: retorno pelo subsolo 1; ativar Albedo na torre D4, que libera as plataformas de vapor. 
4. B4 → B3 → C3 → D3 → E3 → F3/G3: regressar ao térreo pela ala separada, subir ao mezanino do 1º andar, enfrentar Bael. A recompensa é prata.
5. G3 → G2 → F2 → E2 → D2: segundo andar, ateliê do Rubedo. Desvio facultativo para C2. Ativar máquina com a prata e obter o anel antes da subida.
6. D2 → D1 → E1 → F1/G1: terceiro andar, luta contra Astarot montado e depois a pé. Pedra filosofal e saída.
   
A torre da destilação à coluna D é o mesmo conjunto cenográfico visto em diferentes alturas. As máquinas M0/M1/M2 representam estados da mesma máquina, não três máquinas independentes. O jogador não pode usar a torre como elevador para pular o percurso. Os portões das arenas fecham ao entrar; G5→G4 e G3→G2 abrem apenas depois da vitória; D2→D1 requer o anel. F5/G5, F3/G3 e F1/G1 são arenas contínuas de duas telas sem parede divisória. Todas as outras adjacências não indicadas na rota ou no desvio são separadas por paredes, fosso ou lacres.

## Distribuição dos inimigos e risco

- **D01 A5 / D02 B5:** garrafas de demônios em estantes altas; a primeira ensina o aviso e a queda num ponto à frente, a segunda exige avanço ou desvio. D03/D04 F5–G5 entram como pressão intermitente no Sapo; devem cair com indicação visual e nunca bloquear simultaneamente as saídas. D05 E4 cai de bancada superior; D07 D3 cai sobre a passagem alta, dando escolha de recuo ao térreo. D06 E2 pressiona a passarela; D08 F1 é uma ameaça anterior à arena final ou invocação esparsa.
- **J01 C5:** djinn do fogo em candil baixo dispara em arcos; plataforma alta como rota de fuga. **J02 B4:** djinn do vento junto ao poço tenta empurrar horizontalmente, sem impedir o embarque na plataforma. **J03 C3:** djinn da fumaça num incensário alto, materializa-se em dois pontos precedidos por fumaça. **J05 F2:** djinn do fogo elevado, projéteis em arco; rota baixa com cobertura. **J04 D1:** espírito da tigela, inativo até ser perturbado; recipiente lacrado e desvio possível.
- **H01 C4:** homúnculo protegido num frasco na bancada alta lança pulsos de encolhimento. O jogador pode ir pelo caminho inferior, exposto à poça V02, ou interromper o pulso.
- **V01 E5 / V02 C4 / V05 E2:** recipientes verdes deixam poças no piso em alturas diferentes. **V03 A4 / V04 C3:** veneno volátil gera nuvem sinalizada, com espaço vertical de fuga. Diferenciar visualmente veneno, fumaça do djinn e vapor inofensivo da máquina.
- **B01 Sapo do Nigredo (250% do herói):** arena F5/G5, plataformas altas para evitar saltos/ataques e ameaça de parasitas. **B02 Bael (175%):** arena F3/G3 tem piso no 1º andar e duas plataformas elevadas; válvulas revelam o rastro. **B03 Astarot (240% montado / 150% a pé):** F1/G1, alterna movimento, hálito e víbora; válvulas e plataformas oferecem rotas de fuga. Os desenhos no mapa são indicativos, não fixam escala de sprite nem hitboxes.

Nas prateleiras, distinguir frascos por silhueta, lacre e animação: demônio (sombra viva), veneno (bolhas verdes), power-up (selo planetário e brilho próprio). Itens de fase obrigatórios não dependem de sorte. Pontos de retorno G4, G2 e E1 preservam progressão dos bosses e da máquina; validar no protótipo.

## Validação

A rota principal contém 29 células distintas e liga vizinhos ortogonais; uma célula opcional C2 liga-se a D2. Cinco células vazias na parte superior esquerda representam o exterior/recorte arquitetônico. A planta não é um tilemap físico; conferir a escala dos chefes, a física dos saltos, o espaço do primeiro andar e a posição de transições no motor. Se o pé-direito da arena de Bael não comportar a escala, o teto local pode ser aberto como um mezanino de pé-direito duplo, sem ultrapassar as cinco faixas verticais.
