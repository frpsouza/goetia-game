"""Monta a bola de energia do herói (ARTE-015) a partir da prancha do ChatGPT.

Uso, na pasta do repositório:
    python tools/atlas-laboratorio/montar_bola.py

Lê source/bola-energia.png, que não é alterado: quatro linhas (voo 4, saída da mão 2, impacto 3,
ricochete 2) numa grade de quatro colunas. Grava atlas/bola-energia.png e o item "bola-energia" no
manifest.json, no formato dos efeitos (uma faixa por efeito). Medidas na referência de 64 px.
"""
import json
import sys
from pathlib import Path
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from montar_astarot import PASTA, MANIFESTO, HEROI_PX, limpar  # noqa: E402
from montar_efeitos_maquinas import faixa  # noqa: E402

# faixas de linhas medidas na prancha (alfa > 32)
LINHAS = [(59, 276), (374, 571), (659, 908), (977, 1220)]
# centros dos núcleos no voo, informados pelo ChatGPT: alinhar por eles mantém a pulsação sem tremer
NUCLEOS = [(169, 177), (486, 175), (796, 172), (1110, 175)]
# nome, linha, quadros, medida do maior quadro (eixo, px na referência = o dobro do jogo)
EFEITOS = [("bola-saida", 1, 2, ("altura", 24)), ("bola-impacto", 2, 3, ("largura", 32)), ("bola-ricochete", 3, 2, ("altura", 20))]


def celula(fonte, linha, col):
    w = fonte.width / 4
    y0, y1 = LINHAS[linha]
    q = fonte.crop((round(col * w), y0 - 20, round((col + 1) * w), y1 + 20))
    return q, round(col * w), y0 - 20


def voo(fonte):
    quadros = []
    for col, (nx, ny) in enumerate(NUCLEOS):
        q, ox, oy = celula(fonte, 0, col)
        caixa = q.getbbox()
        quadros.append((q, caixa, nx - ox, ny - oy))
    # meia caixa comum em volta do núcleo, para todos os quadros
    meia = max(max(cx - c[0], c[2] - cx, cy - c[1], c[3] - cy) for _, c, cx, cy in quadros)
    maior = max(c[2] - c[0] for _, c, _, _ in quadros)
    esc = 24 / maior
    lado = round(2 * meia * esc) + 2
    im = Image.new("RGBA", (lado * 4, lado), (0, 0, 0, 0))
    for i, (q, _, cx, cy) in enumerate(quadros):
        r = q.crop((cx - meia, cy - meia, cx + meia, cy + meia))
        r = limpar(r.resize((round(2 * meia * esc), round(2 * meia * esc)), Image.LANCZOS))
        im.alpha_composite(r, (i * lado + 1, 1))
    return im, {"frames": 4, "frameWidth": lado, "frameHeight": lado, "origin": {"x": lado // 2, "y": lado // 2}}


def main():
    fonte = limpar(Image.open(PASTA / "source" / "bola-energia.png").convert("RGBA"))
    saidas, itens = [], {}
    im, d = voo(fonte)
    saidas.append(("bola-voo", im)); itens["bola-voo"] = d
    for nome, linha, n, (eixo, medida) in EFEITOS:
        quadros = []
        for col in range(n):
            q, _, _ = celula(fonte, linha, col)
            quadros.append(q.crop(q.getbbox()))
        im, d = faixa(nome, quadros, eixo, medida, "centro")
        saidas.append((nome, im)); itens[nome] = d

    atlas = Image.new("RGBA", (max(f.width for _, f in saidas), sum(f.height for _, f in saidas)), (0, 0, 0, 0))
    y = 0
    for nome, f in saidas:
        atlas.alpha_composite(f, (0, y)); itens[nome]["y"] = y; y += f.height
    atlas.save(PASTA / "atlas" / "bola-energia.png", optimize=True)

    item = {
        "id": "bola-energia",
        "name": "Bola de energia do herói",
        "referenceHeroPx": HEROI_PX,
        "kind": "effects",
        "effects": itens,
        "note": ("ARTE-015. Voo em quatro quadros, virado para a direita, alinhado pelo centro do núcleo com escala comum "
                 "(o maior quadro com 24 px de largura na referência); saída da mão com 24 de altura, impacto com 32 de largura, "
                 "ricochete com 20 de altura; todos com apoio no centro. O jogo reduz à metade e faz o rastro com partículas."),
        "atlas": "atlas/bola-energia.png",
        "sourceSheet": "source/bola-energia.png",
    }
    man = json.loads(MANIFESTO.read_text(encoding="utf-8"))
    man["items"] = [i for i in man["items"] if i.get("id") != item["id"]] + [item]
    MANIFESTO.write_text(json.dumps(man, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
    for nome, d in itens.items():
        print(f"{nome:15s} {d['frames']} x {d['frameWidth']} x {d['frameHeight']}  y={d['y']}")


if __name__ == "__main__":
    main()
