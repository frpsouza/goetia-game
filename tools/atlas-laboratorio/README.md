# Montagem dos atlas do laboratório

Scripts que transformam as pranchas do ChatGPT (`assets/animations/laboratorio/source/`) em atlas para o jogo (`atlas/`), com prévia animada (`preview/`) e medidas no `manifest.json`. As pranchas nunca são alteradas.

| Script | Pedido | Resultado |
|---|---|---|
| `montar_astarot.py` | ARTE-001 | `atlas/astarot-montado.png`, 5 células de 196 × 169 px |
| `montar_bael.py` | ARTE-002 | `atlas/bael.png`, 5 células de 160 × 118 px, e `atlas/bael-rastro.png`, 95 × 8 px |
| `montar_pequenos.py` | ARTE-003, 004, 006, 008 e 010 | `atlas/garrafa.png`, `diabo-solto.png`, `corvo.png`, `larva.png`, `abramelin.png` (separado por contorno), `candil.png`, `djinn-fogo.png`, os três receptáculos e os três espíritos da ARTE-010 |
| `montar_cenario.py` | ARTE-007 | `atlas/cenario.png` (peças, com retângulos no manifesto) e `atlas/fundo-laboratorio.png` |
| `montar_efeitos.py` | ARTE-009 | `atlas/efeitos.png`, uma faixa por efeito |
| `montar_maquinas.py` | ARTE-011 e 012 | `atlas/alambique.png`, `atanor.png`, `prensa.png`, `caldeirao.png`, `fole.png`, `cadinho.png`, `tanque-larvas.png` (usa `montar` de `montar_pequenos.py`; `descartar` ignora o eixo solto da prensa, `sem_elevacao` alinha todas as poses pela base) |
| `montar_efeitos_maquinas.py` | ARTE-013 | `atlas/efeitos-maquinas.png`: gás, fogo, gotas e respingos de água e metal, sopro, poeira, lente e feixe do sensor (repetível na vertical), uma faixa por efeito |
| `montar_acido.py` | ARTE-017 | `atlas/acido.png`: superfície (4) e miolo (2) amostrados por pontos para repetir sem emenda, bolha (3) e respingo (3) |
| `montar_acoes_heroi.py` | ARTE-016 | `atlas/abramelin-acoes.png`: escada de costas (4), saída pelo topo (2), cambalhota (4, sem uso) e agachado (2), na escala do herói |
| `montar_bola.py` | ARTE-015 | `atlas/bola-energia.png`: voo (4, alinhado pelo núcleo), saída da mão (2), impacto (3) e ricochete (2) |
| `montar_plataformas.py` | ARTE-014 | `atlas/plataformas.png`: 29 peças (prateleira, viga, tampos, correntes, engrenagem, balança, piso que desmorona, caixotes, tubo, escada, bordas), com retângulo e `topo` (onde se pisa) no manifesto |

Uso, na pasta do repositório (precisa de Pillow: `pip install pillow`):

```
python tools/atlas-laboratorio/montar_astarot.py
python tools/atlas-laboratorio/montar_bael.py
python tools/atlas-laboratorio/montar_pequenos.py
python tools/atlas-laboratorio/montar_maquinas.py
python tools/atlas-laboratorio/montar_efeitos_maquinas.py
python tools/atlas-laboratorio/montar_plataformas.py
python tools/atlas-laboratorio/montar_bola.py
python tools/atlas-laboratorio/montar_acoes_heroi.py
python tools/atlas-laboratorio/montar_acido.py
```

Regras seguidas, as da seção Montagem do [mural](../../docs/mural.md): herói de 64 px; uma escala para todas as poses, calculada pelo repouso; células iguais; pés na linha da origem; ordem `idle`, `motion-a`, `motion-b`, `anticipation`, `attack`. Pixels com alfa abaixo de 48 são franja da prancha e saem; acima de 200 ficam opacos.

- `montar_herois_48.py` (ARTE-030 e 031): os nove heróis de 48 px e a larva queimando, sem filtro (4 × 4 → 1 pixel). São os que o jogo usa.
- `montar_herois.py` (ARTE-018): os oito demais heróis. Lê as faixas `source/<id>.png` e `source/<id>-acoes.png` (oito células iguais cada uma) e grava `atlas/<id>.png`, `atlas/<id>-acoes.png` e os itens no manifest, na escala do Abramelin.
- `montar_chave_porta.py` (ARTE-020): chave parada e com reflexo (`atlas/chave.png`) e porta trancada, girando e aberta (`atlas/porta.png`), com origem na base.
- `montar_bolha.py` (ARTE-021): bolha de ácido solta com caveira, em três faixas de efeito (flutuação, aviso e estouro) em `atlas/bolha-acido.png`.
- `montar_grandes.py` (ARTE-022 a 029): homúnculos, garrafa com homúnculo, golem por partes, retorta-mãe, roda de livros, parafuso d'água, pelicano, cabeça de vapor e pilões, forno dos quatro ventos, sopros e decoração de manuscritos. Um atlas por prancha, com a caixa visível comum às células de cada peça; origens no centro, na base, no topo ou no canto, conforme o código desenha a peça.
- `montar_frascos.py` (ARTE-019): frascos de veneno verde e volátil, cada um com repouso, aviso, rachando e cacos, numa linha de oito quadros (`atlas/frascos-veneno.png`).
