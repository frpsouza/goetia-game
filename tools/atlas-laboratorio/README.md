# Montagem dos atlas do laboratório

Scripts que transformam as pranchas do ChatGPT (`assets/animations/laboratorio/source/`) em atlas para o jogo (`atlas/`), com prévia animada (`preview/`) e medidas no `manifest.json`. As pranchas nunca são alteradas.

| Script | Pedido | Resultado |
|---|---|---|
| `montar_astarot.py` | ARTE-001 | `atlas/astarot-montado.png`, 5 células de 196 × 169 px |
| `montar_bael.py` | ARTE-002 | `atlas/bael.png`, 5 células de 160 × 118 px, e `atlas/bael-rastro.png`, 95 × 8 px |
| `montar_pequenos.py` | ARTE-003, 004, 006, 008 e 010 | `atlas/garrafa.png`, `diabo-solto.png`, `corvo.png`, `larva.png`, `abramelin.png` (separado por contorno), `candil.png`, `djinn-fogo.png`, os três receptáculos e os três espíritos da ARTE-010 |
| `montar_cenario.py` | ARTE-007 | `atlas/cenario.png` (peças, com retângulos no manifesto) e `atlas/fundo-laboratorio.png` |
| `montar_efeitos.py` | ARTE-009 | `atlas/efeitos.png`, uma faixa por efeito |

Uso, na pasta do repositório (precisa de Pillow: `pip install pillow`):

```
python tools/atlas-laboratorio/montar_astarot.py
python tools/atlas-laboratorio/montar_bael.py
python tools/atlas-laboratorio/montar_pequenos.py
```

Regras seguidas, as da seção Montagem do [mural](../../docs/mural.md): herói de 64 px; uma escala para todas as poses, calculada pelo repouso; células iguais; pés na linha da origem; ordem `idle`, `motion-a`, `motion-b`, `anticipation`, `attack`. Pixels com alfa abaixo de 48 são franja da prancha e saem; acima de 200 ficam opacos.
