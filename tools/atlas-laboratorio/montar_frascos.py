"""Monta os frascos de veneno com rótulo de caveira (ARTE-019) a partir da prancha do ChatGPT.

Uso, na pasta do repositório:
    python tools/atlas-laboratorio/montar_frascos.py

Lê source/frascos-veneno.png, que não é alterado: duas linhas separadas em y = 592 (verde em cima, volátil
embaixo), cada uma com repouso, borbulhando, rachando e cacos com respingo. Como o ChatGPT indicou, a altura
do repouso de cada linha é a referência comum aos quatro quadros, e tudo se alinha pela base (o respingo mais
baixo fica preservado). Repouso com 24 px na referência (12 px no jogo).
Grava atlas/frascos-veneno.png (uma linha de oito quadros) e o item "frascos-veneno" no manifest.json.
"""
import json
import sys
from pathlib import Path
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from montar_astarot import PASTA, MANIFESTO, HEROI_PX, limpar  # noqa: E402
from montar_acoes_heroi import colunas  # noqa: E402

CORTE = 592
REPOUSO_PX = 24
NOMES = ["repouso", "aviso", "racha", "cacos"]


def main():
    fonte = limpar(Image.open(PASTA / "source" / "frascos-veneno.png").convert("RGBA"))
    quadros = []
    for sub, (y0, y1) in (("verde", (0, CORTE)), ("volatil", (CORTE, fonte.height))):
        linha = fonte.crop((0, y0, fonte.width, y1))
        cols = colunas(linha)
        if len(cols) != 4:
            raise SystemExit(f"{sub}: esperava 4 quadros e achei {len(cols)}: {cols}")
        pecas = [linha.crop((a, 0, b, linha.height)) for a, b in cols]
        caixas = [p.getbbox() for p in pecas]
        base = max(c[3] for c in caixas)
        esc = REPOUSO_PX / (caixas[0][3] - caixas[0][1])
        for nome, p, c in zip(NOMES, pecas, caixas):
            q = p.crop((c[0], c[1], c[2], base))   # até a base comum da linha
            r = limpar(q.resize((max(1, round(q.width * esc)), max(1, round(q.height * esc))), Image.LANCZOS))
            quadros.append((f"{sub}-{nome}", r))
    fw = max(r.width for _, r in quadros) + 2
    fh = max(r.height for _, r in quadros) + 2
    oy = fh - 1
    atlas = Image.new("RGBA", (fw * len(quadros), fh), (0, 0, 0, 0))
    for i, (_, r) in enumerate(quadros):
        atlas.alpha_composite(r, (i * fw + (fw - r.width) // 2, oy - r.height))
    atlas.save(PASTA / "atlas" / "frascos-veneno.png", optimize=True)
    item = {
        "id": "frascos-veneno",
        "name": "Frascos de veneno com rótulo de caveira",
        "referenceHeroPx": HEROI_PX,
        "frameWidth": fw, "frameHeight": fh,
        "origin": {"x": fw // 2, "y": oy},
        "facing": "left",
        "frames": [n for n, _ in quadros],
        "animations": {
            "verde": {"frames": [0], "durationsMs": [400], "loop": True},
            "verde-aviso": {"frames": [1, 0], "durationsMs": [120, 120], "loop": True},
            "verde-quebra": {"frames": [2, 3], "durationsMs": [100, 140], "loop": False},
            "volatil": {"frames": [4], "durationsMs": [400], "loop": True},
            "volatil-aviso": {"frames": [5, 4], "durationsMs": [120, 120], "loop": True},
            "volatil-quebra": {"frames": [6, 7], "durationsMs": [100, 140], "loop": False},
        },
        "note": ("ARTE-019. Repouso com 24 px (12 no jogo) em cada linha; os quatro quadros da linha na mesma escala, "
                 "alinhados pela base comum."),
        "atlas": "atlas/frascos-veneno.png",
        "sourceSheet": "source/frascos-veneno.png",
    }
    man = json.loads(MANIFESTO.read_text(encoding="utf-8"))
    man["items"] = [i for i in man["items"] if i.get("id") != item["id"]] + [item]
    MANIFESTO.write_text(json.dumps(man, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
    print(f"{len(quadros)} quadros de {fw} × {fh}")
    for n, r in quadros:
        print(f"  {n:16s} {r.width} × {r.height}")


if __name__ == "__main__":
    main()
