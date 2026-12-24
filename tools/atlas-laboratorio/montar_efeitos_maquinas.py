"""Monta os efeitos das máquinas e o sensor das garrafas (ARTE-013) a partir da prancha do ChatGPT.

Uso, na pasta do repositório:
    python tools/atlas-laboratorio/montar_efeitos_maquinas.py

Lê source/efeitos-maquinas.png, que não é alterado: oito linhas de 402 px, três colunas de 640 px.
Grava atlas/efeitos-maquinas.png, uma faixa por efeito (células iguais dentro da faixa), e o item
"efeitos-maquinas" no manifest.json, no mesmo formato dos efeitos da ARTE-009.
Medidas na referência de 64 px (o dobro do jogo, que reduz à metade).
"""
import json
import sys
from pathlib import Path
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from montar_astarot import PASTA, MANIFESTO, HEROI_PX, limpar  # noqa: E402

LINHA, COLUNA = 402, 640
# nome, linha da prancha, colunas, medida do maior quadro (eixo, px na referência), apoio
EFEITOS = [
    ("gas", 0, [0, 1, 2], ("largura", 96), "base"),
    ("fogo", 1, [0, 1, 2], ("largura", 96), "direita"),         # ponto de emissão à direita
    ("agua-gota", 2, [0, 1], ("largura", 12), "centro"),
    ("agua-respingo", 2, [2], ("largura", 24), "base"),
    ("metal-gota", 3, [0, 1], ("largura", 12), "centro"),
    ("metal-respingo", 3, [2], ("largura", 24), "base"),
    ("sopro", 4, [0, 1, 2], ("largura", 160), "direita"),
    ("poeira", 5, [0, 1], ("largura", 64), "base"),
    ("lente", 6, [0, 1], ("largura", 16), "centro"),
]
# feixe: 4 × 32 no jogo, repetível na vertical. Recorte fixo indicado pelo ChatGPT (y = 2838 a 3199,
# inclusive), que preserva as meias lacunas nas pontas; o traço fica centrado na célula.
FEIXE_Y = (2838, 3200)
FEIXE_CELULA = (8, 64)


def recorte(fonte, linha, coluna):
    q = fonte.crop((coluna * COLUNA, linha * LINHA, (coluna + 1) * COLUNA, (linha + 1) * LINHA))
    caixa = q.getbbox()
    if not caixa:
        raise SystemExit(f"célula vazia: linha {linha}, coluna {coluna}")
    return q.crop(caixa)


def faixa(nome, quadros, eixo, medida, apoio):
    maior = max(q.height if eixo == "altura" else q.width for q in quadros)
    esc = medida / maior
    red = []
    for q in quadros:
        r = limpar(q.resize((max(1, round(q.width * esc)), max(1, round(q.height * esc))), Image.LANCZOS))
        red.append(r.crop(r.getbbox()) if r.getbbox() else r)
    fw = max(r.width for r in red) + 4
    fh = max(r.height for r in red) + 4
    im = Image.new("RGBA", (fw * len(red), fh), (0, 0, 0, 0))
    for i, r in enumerate(red):
        x = i * fw + ((fw - r.width) // 2 if apoio != "direita" else fw - 2 - r.width)
        y = fh - 2 - r.height if apoio == "base" else (fh - r.height) // 2
        im.alpha_composite(r, (x, y))
    origem = {"centro": (fw // 2, fh // 2), "base": (fw // 2, fh - 2), "direita": (fw - 2, fh // 2)}[apoio]
    return im, {"frames": len(red), "frameWidth": fw, "frameHeight": fh, "origin": {"x": origem[0], "y": origem[1]}}


def feixe(fonte):
    cw, ch = FEIXE_CELULA
    quadros = []
    for coluna in (0, 1):
        q = fonte.crop((coluna * COLUNA, FEIXE_Y[0], (coluna + 1) * COLUNA, FEIXE_Y[1]))
        x0, _, x1, _ = q.getbbox()
        q = q.crop((x0, 0, x1, q.height))   # mantém a altura toda: as lacunas das pontas fazem a emenda
        esc = ch / q.height
        r = limpar(q.resize((max(1, round(q.width * esc)), ch), Image.LANCZOS))
        cel = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
        cel.alpha_composite(r, ((cw - r.width) // 2, 0))
        quadros.append(cel)
    im = Image.new("RGBA", (cw * 2, ch), (0, 0, 0, 0))
    for i, q in enumerate(quadros):
        im.alpha_composite(q, (i * cw, 0))
    return im, {"frames": 2, "frameWidth": cw, "frameHeight": ch, "origin": {"x": cw // 2, "y": 0}, "repeatY": True}


def main():
    fonte = limpar(Image.open(PASTA / "source" / "efeitos-maquinas.png").convert("RGBA"))
    if fonte.size != (3 * COLUNA, 8 * LINHA):
        raise SystemExit(f"a prancha mudou de tamanho: {fonte.size}")
    saidas, itens = [], {}
    for nome, linha, colunas, (eixo, medida), apoio in EFEITOS:
        im, d = faixa(nome, [recorte(fonte, linha, c) for c in colunas], eixo, medida, apoio)
        saidas.append((nome, im)); itens[nome] = d
    im, d = feixe(fonte)
    saidas.append(("feixe", im)); itens["feixe"] = d

    largura = max(f.width for _, f in saidas)
    atlas = Image.new("RGBA", (largura, sum(f.height for _, f in saidas)), (0, 0, 0, 0))
    y = 0
    for nome, f in saidas:
        atlas.alpha_composite(f, (0, y)); itens[nome]["y"] = y; y += f.height
    atlas.save(PASTA / "atlas" / "efeitos-maquinas.png", optimize=True)

    item = {
        "id": "efeitos-maquinas",
        "name": "Efeitos das máquinas e sensor das garrafas",
        "referenceHeroPx": HEROI_PX,
        "kind": "effects",
        "effects": itens,
        "note": ("ARTE-013. Uma faixa por efeito, a partir de y; células iguais dentro da faixa; medidas na referência de 64 px "
                 "(o jogo reduz à metade). Fogo e sopro apontam para a esquerda, com a origem no ponto de emissão, à direita. "
                 "Gotas e lente com apoio no centro; gás, respingos e poeira na base. O feixe tem origem no topo e repete na vertical."),
        "atlas": "atlas/efeitos-maquinas.png",
        "sourceSheet": "source/efeitos-maquinas.png",
    }
    man = json.loads(MANIFESTO.read_text(encoding="utf-8"))
    man["items"] = [i for i in man["items"] if i.get("id") != item["id"]] + [item]
    MANIFESTO.write_text(json.dumps(man, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
    for nome, d in itens.items():
        print(f"{nome:15s} {d['frames']} × {d['frameWidth']} × {d['frameHeight']}  y={d['y']}")


if __name__ == "__main__":
    main()
