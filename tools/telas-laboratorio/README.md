# Gerador do esboço das telas do Laboratório

`assets/posters/laboratorio-telas.html` é **gerado** por `gerar.py` a partir de [laboratorio-layout-v1.json](../../docs/levels/laboratorio-layout-v1.json). Não edite a página à mão: mude o JSON ou o gerador e gere de novo.

[Abrir a página](https://frpsouza.github.io/goetia-game/assets/posters/laboratorio-telas.html)

## Uso

Na pasta do repositório:

```
python tools/telas-laboratorio/gerar.py
python tools/telas-laboratorio/gerar.py --checar
```

- Só precisa do Python 3.8 ou mais novo. No Windows, se `python` não funcionar, use `py`.
- `--checar` diz se a página está em dia com o JSON, sem gravar nada.
- Depois, faça commit do JSON, se mudou, e de `assets/posters/laboratorio-telas.html`.

## O que a página mostra

Uma planta em miniatura com a ordem da rota e, para cada uma das 30 telas, um esboço em 16:9 com:

- plataformas e piso nas coordenadas do JSON (`[x inicial, x final, y]`, em porcentagem; `y` = 0 no topo) e vão escuro onde não há chão;
- passagens para as telas vizinhas da rota; parede onde não há ligação;
- portões e lacres (`gates`) com a condição escrita, e a junção sem parede das arenas F5–G5, F3–G3 e F1–G1;
- marcadores com o `id` do JSON e a lista de comportamentos embaixo;
- fundo pelo estágio (Nigredo, Albedo, Rubedo), a torre da coluna D e o térreo sob o mezanino em E3–G3.

## Suposições do gerador

O JSON não diz em que altura ficam as passagens. O gerador põe:

- as laterais na altura das plataformas que tocam a borda nas duas telas (por exemplo, D3 → E3 no nível do mezanino);
- as do piso e do teto na posição da escada ou do elevador, na tabela `VX` de `gerar.py` (A3 → A4 à esquerda, A4 → A5 sobre o poço).

Altura de salto, escala dos chefes e colisões continuam indefinidas, como na planta.
