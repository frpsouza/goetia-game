# Montagem dos atlas do laboratório

Scripts que transformam as pranchas do ChatGPT (`assets/animations/laboratorio/source/`) em atlas para o jogo (`atlas/`), com prévia animada (`preview/`) e medidas no `manifest.json`. As pranchas nunca são alteradas.

| Script | Pedido | Resultado |
|---|---|---|
| `montar_astarot.py` | ARTE-001 | `atlas/astarot-montado.png`, 5 células de 196 × 169 px |

Uso, na pasta do repositório (precisa de Pillow: `pip install pillow`):

```
python tools/atlas-laboratorio/montar_astarot.py
```

Regras seguidas, as da seção Montagem do [mural](../../docs/mural.md): herói de 64 px; uma escala para todas as poses, calculada pelo repouso; células iguais; pés na linha da origem; ordem `idle`, `motion-a`, `motion-b`, `anticipation`, `attack`. Pixels com alfa abaixo de 48 são franja da prancha e saem; acima de 200 ficam opacos.
