"""Monta o ácido animado (ARTE-017) a partir da prancha do ChatGPT.

Uso, na pasta do repositório:
    python tools/atlas-laboratorio/montar_acido.py

Lê source/acido.png, que não é alterado: quatro linhas (superfície 4, miolo 2, bolha 3, respingo 3),
cortadas em y = 290, 700 e 910. Grava atlas/acido.png e o item "acido" no manifest.json, no formato dos efeitos.

Superfície e miolo precisam repetir sem emenda: em vez de reduzir com suavização, amostram pontos igualmente
espaçados na resolução do jogo (16 × 8 e 16 × 16), como o ChatGPT testou, e são dobrados sem suavização para a
referência de 64 px. Assim a redução à metade no jogo devolve exatamente os pixels amostrados.
"""
import json
import sys
from pathlib import Path
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from montar_astarot import PASTA, MANIFESTO, HEROI_PX, limpar  # noqa: E402
from montar_efeitos_maquinas import faixa  # noqa: E402

CORTES = [0, 290, 700, 910, 1254]
SUPERFICIE_X = [(32, 300), (369, 591), (649, 892), (949, 1210)]   # centros extremos das colunas, indicados pelo ChatGPT
SUPERFICIE_Y = [100 + 18 * i for i in range(8)]


def amostrar(fonte, xs, ys):
    px = fonte.load()
    im = Image.new("RGBA", (len(xs), len(ys)))
    for j, y in enumerate(ys):
        for i, x in enumerate(xs):
            r, g, b, a = px[x, y]
            im.putpixel((i, j), (r, g, b, 255 if a >= 128 else 0))
    return im.resize((im.width * 2, im.height * 2), Image.NEAREST)


def espacados(a, b, n):
    return [round(a + (b - a) * k / (n - 1)) for k in range(n)]


def blocos_da_linha(fonte, y0, y1, juntar=24):
    linha = fonte.crop((0, y0, fonte.width, y1))
    a = linha.getchannel("A").load()
    cheia = [any(a[x, y] for y in range(linha.height)) for x in range(linha.width)]
    trechos, ini = [], None
    for x, c in enumerate(cheia + [False]):
        if c and ini is None:
            ini = x
        elif not c and ini is not None:
            if trechos and ini - trechos[-1][1] < juntar:
                trechos[-1][1] = x
            else:
                trechos.append([ini, x])
            ini = None
    out = []
    for x0, x1 in trechos:
        q = linha.crop((x0, 0, x1, linha.height)); bb = q.getbbox()
        out.append((q.crop(bb), x0, y0 + bb[1]))
    return out


def main():
    fonte = limpar(Image.open(PASTA / "source" / "acido.png").convert("RGBA"))
    saidas, itens = [], {}

    # superfície: 4 quadros de 16 × 8 no jogo
    sup = [amostrar(fonte, espacados(a, b, 16), SUPERFICIE_Y) for a, b in SUPERFICIE_X]
    im = Image.new("RGBA", (32 * 4, 16), (0, 0, 0, 0))
    for i, q in enumerate(sup):
        im.alpha_composite(q, (i * 32, 0))
    saidas.append(("acido-superficie", im))
    itens["acido-superficie"] = {"frames": 4, "frameWidth": 32, "frameHeight": 16, "origin": {"x": 0, "y": 0}, "repeatX": True}

    # miolo: 2 quadros de 16 × 16 no jogo, amostrados dentro da caixa de cada bloco
    mio = []
    for q, x0, y0 in blocos_da_linha(fonte, CORTES[1], CORTES[2]):
        w, h = q.size
        mio.append(amostrar(fonte, espacados(x0 + w // 32, x0 + w - 1 - w // 32, 16), espacados(y0 + h // 32, y0 + h - 1 - h // 32, 16)))
    if len(mio) != 2:
        raise SystemExit(f"miolo: esperava 2 blocos e achei {len(mio)}")
    im = Image.new("RGBA", (64, 32), (0, 0, 0, 0))
    for i, q in enumerate(mio):
        im.alpha_composite(q, (i * 32, 0))
    saidas.append(("acido-miolo", im))
    itens["acido-miolo"] = {"frames": 2, "frameWidth": 32, "frameHeight": 32, "origin": {"x": 0, "y": 0}, "repeatX": True, "repeatY": True}

    # bolha (6 px no jogo pela primeira) e respingo (16 px de largura no maior), reduzidos como os outros efeitos
    for nome, (y0, y1), n, eixo, medida, apoio in [("acido-bolha", (CORTES[2], CORTES[3]), 3, "largura", 12, "base"),
                                                   ("acido-respingo", (CORTES[3], CORTES[4]), 3, "largura", 32, "base")]:
        qs = [q for q, _, _ in blocos_da_linha(fonte, y0, y1)]
        if len(qs) != n:
            raise SystemExit(f"{nome}: esperava {n} quadros e achei {len(qs)}")
        if nome == "acido-bolha":   # escala pela bolha inteira (primeiro quadro), as outras na mesma
            medida = round(12 * max(q.width for q in qs) / qs[0].width)
        im, d = faixa(nome, qs, eixo, medida, apoio)
        saidas.append((nome, im)); itens[nome] = d

    atlas = Image.new("RGBA", (max(f.width for _, f in saidas), sum(f.height for _, f in saidas)), (0, 0, 0, 0))
    y = 0
    for nome, f in saidas:
        atlas.alpha_composite(f, (0, y)); itens[nome]["y"] = y; y += f.height
    atlas.save(PASTA / "atlas" / "acido.png", optimize=True)

    item = {
        "id": "acido",
        "name": "Ácido animado",
        "referenceHeroPx": HEROI_PX,
        "kind": "effects",
        "effects": itens,
        "note": ("ARTE-017. Superfície (4 quadros, 16 × 8 no jogo) e miolo (2 quadros, 16 × 16) amostrados por pontos na resolução "
                 "do jogo e dobrados sem suavização, para repetirem sem emenda; o jogo desenha o miolo a 65% e espelha blocos "
                 "alternados, como o ChatGPT propôs. Bolha com 6 px pela bolha inteira e respingo com 16 px de largura no maior, "
                 "com apoio na base."),
        "atlas": "atlas/acido.png",
        "sourceSheet": "source/acido.png",
    }
    man = json.loads(MANIFESTO.read_text(encoding="utf-8"))
    man["items"] = [i for i in man["items"] if i.get("id") != item["id"]] + [item]
    MANIFESTO.write_text(json.dumps(man, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
    for nome, d in itens.items():
        print(f"{nome:17s} {d['frames']} x {d['frameWidth']} x {d['frameHeight']}  y={d['y']}")


if __name__ == "__main__":
    main()
