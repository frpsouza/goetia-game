"""Monta os efeitos de combate do Laboratório (ARTE-009) a partir da prancha do ChatGPT.

Uso, na pasta do repositório:
    python tools/atlas-laboratorio/montar_efeitos.py

Lê source/efeitos.png (seis linhas de efeitos), que não é alterado. Grava atlas/efeitos.png:
uma faixa por efeito, células iguais dentro da faixa, e as medidas no manifest.json.
"""
import json
import sys
from pathlib import Path
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from montar_astarot import PASTA, MANIFESTO, HEROI_PX, limpar  # noqa: E402

# nome, quadros, medida do maior quadro (largura ou altura), apoio (centro ou base), junção (px da prancha):
# pedaços mais perto que a junção pertencem ao mesmo quadro (respingos, bolhas); as estrelas do acerto quase se tocam.
EFEITOS = [
    ("selo", 3, ("altura", 16), "centro", 20),
    ("acerto", 3, ("altura", 16), "centro", 12),
    ("brasa", 2, ("largura", 16), "centro", 50),
    ("redemoinho", 3, ("altura", 48), "base", 30),
    ("nuvem", 3, ("largura", 64), "base", 35),
    ("poca", 2, ("largura", 48), "base", 50),
]
CORTES = [152, 316, 412, 636, 790]   # y dos vales entre as seis linhas da prancha


def faixas(cheia, minimo=4):
    trechos, ini = [], None
    for i, c in enumerate(cheia + [False]):
        if c and ini is None:
            ini = i
        elif not c and ini is not None:
            if i - ini >= minimo:
                trechos.append([ini, i])
            ini = None
    return trechos


def main():
    fonte = limpar(Image.open(PASTA / "source" / "efeitos.png").convert("RGBA"))
    a = fonte.getchannel("A").load()
    w, h = fonte.size
    # As linhas se encostam na vertical (a estrela maior, as bolhas da nuvem): corta nos vales de cobertura,
    # medidos nesta prancha. O script confere que cada corte cai num vale.
    cobertura = [sum(1 for x in range(0, w, 2) if a[x, y]) for y in range(h)]
    for c in CORTES:
        if min(cobertura[c - 4:c + 5]) > 25:
            raise SystemExit(f"o corte em y={c} não cai num vale: a prancha mudou")
    limites = [0] + CORTES + [h]
    juntas = [[limites[i], limites[i + 1]] for i in range(len(limites) - 1)]
    faixas_saida, itens = [], {}
    for (nome, n, (eixo, medida), apoio, juntar), (y0, y1) in zip(EFEITOS, juntas):
        linha = fonte.crop((0, y0, w, y1))
        la = linha.getchannel("A").load()
        cols = faixas([any(la[x, y] for y in range(linha.height)) for x in range(w)], minimo=1)
        grupos = []
        for c in cols:
            if grupos and c[0] - grupos[-1][1] < juntar:
                grupos[-1][1] = c[1]
            else:
                grupos.append(c)
        if len(grupos) != n:
            raise SystemExit(f"{nome}: esperava {n} quadros e achei {len(grupos)}: {grupos}")
        quadros = []
        for x0, x1 in grupos:
            q = linha.crop((x0, 0, x1, linha.height)); q = q.crop(q.getbbox()); quadros.append(q)
        maior = max(q.height if eixo == "altura" else q.width for q in quadros)
        esc = medida / maior
        red = []
        for q in quadros:
            r = limpar(q.resize((max(1, round(q.width * esc)), max(1, round(q.height * esc))), Image.LANCZOS))
            red.append(r.crop(r.getbbox()) if r.getbbox() else r)
        fw = max(r.width for r in red) + 4
        fh = max(r.height for r in red) + 4
        faixa = Image.new("RGBA", (fw * n, fh), (0, 0, 0, 0))
        for i, r in enumerate(red):
            x = i * fw + (fw - r.width) // 2
            y = (fh - r.height) // 2 if apoio == "centro" else fh - 2 - r.height
            faixa.alpha_composite(r, (x, y))
        faixas_saida.append((nome, faixa))
        itens[nome] = {"frames": n, "frameWidth": fw, "frameHeight": fh,
                       "origin": {"x": fw // 2, "y": fh // 2 if apoio == "centro" else fh - 2}}

    largura = max(f.width for _, f in faixas_saida)
    altura = sum(f.height for _, f in faixas_saida)
    atlas = Image.new("RGBA", (largura, altura), (0, 0, 0, 0))
    y = 0
    for nome, f in faixas_saida:
        atlas.alpha_composite(f, (0, y)); itens[nome]["y"] = y; y += f.height
    atlas.save(PASTA / "atlas" / "efeitos.png", optimize=True)

    item = {
        "id": "efeitos",
        "name": "Efeitos de combate",
        "referenceHeroPx": HEROI_PX,
        "kind": "effects",
        "effects": itens,
        "note": ("ARTE-009. Uma faixa por efeito, a partir de y; células iguais dentro da faixa. Medidas pelo maior quadro: "
                 "selo e acerto com 16 px de altura, brasa com 16 px de largura (o rastro conta), redemoinho com 48 px de altura, "
                 "nuvem com 64 px e poça com 48 px de largura. Selo, acerto e brasa com apoio no centro; os outros na base."),
        "atlas": "atlas/efeitos.png",
        "sourceSheet": "source/efeitos.png",
    }
    man = json.loads(MANIFESTO.read_text(encoding="utf-8"))
    man["items"] = [i for i in man["items"] if i.get("id") != "efeitos"] + [item]
    MANIFESTO.write_text(json.dumps(man, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
    for nome, d in itens.items():
        print(f"{nome:11s} {d['frames']} × {d['frameWidth']} × {d['frameHeight']}  y={d['y']}")


if __name__ == "__main__":
    main()
