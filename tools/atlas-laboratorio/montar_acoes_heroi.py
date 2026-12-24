"""Monta as ações de Abramelin (ARTE-016) a partir da prancha do ChatGPT.

Uso, na pasta do repositório:
    python tools/atlas-laboratorio/montar_acoes_heroi.py

Lê source/abramelin-acoes.png, que não é alterado: quatro linhas (escada de costas 4, saída pelo topo 2,
cambalhota 4, agachado 2), cortadas em y = 340, 660 e 920, como o ChatGPT indicou. Grava
atlas/abramelin-acoes.png e o item "abramelin-acoes" no manifest.json, no formato dos atlas de criaturas.
Escala igual à do herói (ARTE-006): o quadro de pé da saída mede 64 px, a altura do repouso.
A cambalhota fica montada, mas o salto duplo foi descartado pelo autor.
"""
import json
import sys
from pathlib import Path
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from montar_astarot import PASTA, MANIFESTO, HEROI_PX, limpar  # noqa: E402

CORTES = [0, 340, 660, 920, 1254]
LINHAS = [
    (["escada-a", "escada-b", "escada-c", "escada-d"], "base"),
    (["saida-a", "saida-b"], "base"),
    (["giro-a", "giro-b", "giro-c", "giro-d"], "centro"),
    (["agachado", "agachado-ataque"], "base"),
]
JUNTAR = 30   # pedaços mais perto que isto (px da prancha) são do mesmo quadro: a mão estendida, a franja do manto


def colunas(im):
    a = im.getchannel("A").load()
    cheia = [any(a[x, y] for y in range(im.height)) for x in range(im.width)]
    trechos, ini = [], None
    for x, c in enumerate(cheia + [False]):
        if c and ini is None:
            ini = x
        elif not c and ini is not None:
            if trechos and ini - trechos[-1][1] < JUNTAR:
                trechos[-1][1] = x
            else:
                trechos.append([ini, x])
            ini = None
    return [t for t in trechos if t[1] - t[0] > 8]


def main():
    fonte = limpar(Image.open(PASTA / "source" / "abramelin-acoes.png").convert("RGBA"))
    quadros = []
    for (nomes, apoio), y0, y1 in zip(LINHAS, CORTES, CORTES[1:]):
        linha = fonte.crop((0, y0, fonte.width, y1))
        cols = colunas(linha)
        if len(cols) != len(nomes):
            raise SystemExit(f"{nomes[0]}: esperava {len(nomes)} quadros e achei {len(cols)}: {cols}")
        for nome, (x0, x1) in zip(nomes, cols):
            q = linha.crop((x0, 0, x1, linha.height)); q = q.crop(q.getbbox())
            quadros.append((nome, q, apoio))
    de_pe = next(q for n, q, _ in quadros if n == "saida-b")
    esc = HEROI_PX / de_pe.height
    red = []
    for nome, q, apoio in quadros:
        r = limpar(q.resize((max(1, round(q.width * esc)), max(1, round(q.height * esc))), Image.LANCZOS))
        red.append((nome, r.crop(r.getbbox()), apoio))
    fw = max(r.width for _, r, _ in red) + 4
    fh = max(r.height for _, r, _ in red) + 4
    oy = fh - 2
    atlas = Image.new("RGBA", (fw * len(red), fh), (0, 0, 0, 0))
    for i, (nome, r, apoio) in enumerate(red):
        x = i * fw + (fw - r.width) // 2
        # na base: pés na linha da origem; no giro: centro do corpo a meia altura do herói acima da origem
        y = oy - r.height if apoio == "base" else oy - HEROI_PX // 2 - r.height // 2
        atlas.alpha_composite(r, (x, max(0, y)))
    atlas.save(PASTA / "atlas" / "abramelin-acoes.png", optimize=True)

    item = {
        "id": "abramelin-acoes",
        "name": "Abramelin: escada, saída, cambalhota e agachado",
        "referenceHeroPx": HEROI_PX,
        "frameWidth": fw, "frameHeight": fh,
        "origin": {"x": fw // 2, "y": oy},
        "facing": "left",
        "frames": [n for n, _, _ in red],
        "animations": {
            "escada": {"frames": [0, 1, 2, 3], "durationsMs": [120, 120, 120, 120], "loop": True},
            "saida": {"frames": [4, 5], "durationsMs": [120, 120], "loop": False},
            "giro": {"frames": [6, 7, 8, 9], "durationsMs": [80, 80, 80, 80], "loop": True},
            "agachado": {"frames": [10], "durationsMs": [400], "loop": True},
            "agachado-ataque": {"frames": [11, 10], "durationsMs": [200, 150], "loop": False},
        },
        "note": ("ARTE-016. Mesma escala do herói da ARTE-006 (o quadro de pé da saída mede 64 px). Escada de costas, tocada ao "
                 "contrário para descer; saída e agachado com os pés na origem; cambalhota centrada a meia altura do herói "
                 "(sem uso: o autor descartou o salto duplo)."),
        "atlas": "atlas/abramelin-acoes.png",
        "sourceSheet": "source/abramelin-acoes.png",
    }
    man = json.loads(MANIFESTO.read_text(encoding="utf-8"))
    man["items"] = [i for i in man["items"] if i.get("id") != item["id"]] + [item]
    MANIFESTO.write_text(json.dumps(man, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
    print(f"{len(red)} quadros de {fw} × {fh}; escala {esc:.4f}")
    for n, r, _ in red:
        print(f"  {n:16s} {r.width} × {r.height}")


if __name__ == "__main__":
    main()
