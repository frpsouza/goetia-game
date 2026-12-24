"""Monta as máquinas grandes, o golem, os homúnculos e a decoração de manuscritos (ARTE-022 a ARTE-029).

Uso, na pasta do repositório:
    python tools/atlas-laboratorio/montar_grandes.py

As pranchas do ChatGPT estão em escala 4× do jogo e não são alteradas. Os cortes seguem as respostas dele no
mural (docs/mural/mural-chatgpt.md). Cada peça vira um efeito (kind "effects") reduzido à metade, que é a escala
de referência dos atlas (2× o jogo); o jogo reduz de novo ao carregar.

Para cada peça: recorta as células indicadas, acha a caixa visível que cobre todas elas (as células de uma mesma
animação ficam alinhadas como o ChatGPT as desenhou) e grava a origem pedida:
    c centro · b base, no meio · t topo, no meio · tl canto de cima à esquerda · l meio da esquerda
    r meio da direita · (fx, fy) fração da caixa
Grava um atlas por prancha (atlas/<prancha>.png) e um item no manifest.json com o mesmo id.
"""
import json
import sys
from pathlib import Path
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from montar_astarot import PASTA, MANIFESTO, HEROI_PX, limpar  # noqa: E402

ESC = 0.5   # prancha 4× -> referência 2×


def grade(x0, y0, w, h, n, linhas=1):
    return [(x0 + c * w, y0 + r * h, w, h) for r in range(linhas) for c in range(n)]


def cel(cells, *idx):
    return [cells[i] for i in idx]


HOMUN = grade(0, 0, 176, 88, 8) + grade(0, 88, 176, 120, 8) + grade(0, 208, 176, 168, 8)
GARRAFA = grade(0, 0, 136, 144, 4)
GOLEM = grade(0, 0, 232, 200, 4, 4)
RETORTA = grade(0, 0, 384, 360, 4) + grade(0, 360, 512, 240, 3) + grade(0, 600, 256, 184, 6)
RODA = grade(0, 0, 528, 520, 3) + grade(0, 520, 792, 56, 2) + grade(0, 576, 396, 80, 4)
PARAF = grade(0, 0, 232, 144, 3) + grade(0, 144, 232, 88, 3) + grade(0, 232, 232, 216, 3)
PELIC = grade(0, 0, 736, 672, 2) + grade(0, 672, 736, 112, 2)
TURB = grade(0, 0, 352, 184, 3) + grade(0, 184, 352, 288, 3) + grade(0, 472, 176, 152, 6)
FORNO = grade(0, 0, 336, 496, 3) + grade(0, 496, 336, 144, 3, 4)
SOPROS = grade(0, 0, 440, 128, 4, 4)
DECOR = grade(0, 0, 400, 696, 4) + grade(0, 696, 800, 232, 2) + grade(0, 928, 400, 400, 4)

# prancha: (nome do item, ARTE, [(efeito, células, origem, escala)])
PRANCHAS = {
    "homunculo-solto": ("Homúnculo solto, três portes", "ARTE-022", [
        ("homunculo-p", HOMUN[0:8], "b"), ("homunculo-m", HOMUN[8:16], "b"), ("homunculo-g", HOMUN[16:24], "b")]),
    # a garrafa foi desenhada com o dobro da altura da garrafa da ARTE-004 (16 x 29 px na referência)
    "garrafa-homunculo": ("Garrafa com homúnculo", "ARTE-022", [("garrafa-homunculo", GARRAFA, "b", 0.25)]),
    "golem": ("Golem de barro, por partes", "ARTE-023", [
        ("golem-cabeca", cel(GOLEM, 9, 10), "tl"), ("golem-tronco", cel(GOLEM, 1), "tl"), ("golem-ombro", cel(GOLEM, 2), "tl"),
        ("golem-braco", cel(GOLEM, 3), "tl"), ("golem-mao", cel(GOLEM, 4), "tl"), ("golem-punho", cel(GOLEM, 5), "tl"),
        ("golem-quadril", cel(GOLEM, 6), "tl"), ("golem-perna", cel(GOLEM, 7), "tl"), ("golem-perna-dobrada", cel(GOLEM, 8), "tl"),
        ("golem-fogo", cel(GOLEM, 12, 13, 14), "b"), ("golem-torrao", cel(GOLEM, 11, 15), "c")]),
    "retorta-mae": ("Retorta-mãe", "ARTE-024", [
        ("retorta-base", cel(RETORTA, 0), "b"), ("retorta-vidro", cel(RETORTA, 1), "b"), ("retorta-frente", cel(RETORTA, 2), "b"),
        ("retorta-cacos", cel(RETORTA, 3), "b"), ("retorta-racha", cel(RETORTA, 4, 5, 6), "c"),
        ("feto-p", cel(RETORTA, 7, 8), "b"), ("feto-m", cel(RETORTA, 9, 10), "b"), ("feto-g", cel(RETORTA, 11, 12), "b")]),
    "roda-livros": ("Roda de livros", "ARTE-025", [
        ("roda-aro", cel(RODA, 0), "c"), ("roda-cavalete", cel(RODA, 1), "t"), ("roda-cubo", cel(RODA, 2), "c"),
        ("roda-raio", cel(RODA, 3), "l"), ("roda-prateleira", cel(RODA, 4), "tl"), ("roda-livros", RODA[5:9], "b")]),
    "parafuso-agua": ("Parafuso d'água", "ARTE-025", [
        ("parafuso-eixo", cel(PARAF, 0), "c"), ("parafuso-degrau", cel(PARAF, 1), "tl"), ("parafuso-engrenagem", cel(PARAF, 2), "c"),
        ("parafuso-pa", cel(PARAF, 3, 4, 5), "c"), ("parafuso-tina", cel(PARAF, 6, 7), "b"), ("parafuso-escora", cel(PARAF, 8), "t")]),
    "pelicano": ("Pelicano e rolha", "ARTE-026", [
        ("pelicano-fundo", cel(PELIC, 0), "b"), ("pelicano-frente", cel(PELIC, 1), "b"), ("pelicano-base", cel(PELIC, 2), "b"),
        ("pelicano-rolha", cel(PELIC, 3), "tl")]),
    "turbina-piloes": ("Cabeça de vapor e pilões", "ARTE-027", [
        ("turbina-cabeca", cel(TURB, 0, 1, 2), "b"), ("turbina-caldeira", cel(TURB, 3), "b"), ("turbina-roda", cel(TURB, 4), "c"),
        ("pilao-cabeca", cel(TURB, 5), "t"), ("turbina-registro", cel(TURB, 6), "c"), ("pilao-haste", cel(TURB, 7), "t"),
        ("pilao-came", cel(TURB, 8), (0.3, 0.5)), ("pilao-bigorna", cel(TURB, 9), "b"), ("pilao-viga", cel(TURB, 10), "t"),
        ("turbina-luva", cel(TURB, 11), "c")]),
    "forno-ventos": ("Forno dos quatro ventos", "ARTE-028", [
        ("forno-corpo", cel(FORNO, 0), "b"), ("forno-cupula", cel(FORNO, 1), "b"), ("forno-aba", cel(FORNO, 2), "t"),
        ("cara-calor", FORNO[3:6], "c"), ("cara-frio", FORNO[6:9], "c"), ("cara-vapor", FORNO[9:12], "c"), ("cara-vento", FORNO[12:15], "c")]),
    "sopros": ("Sopros do forno dos quatro ventos", "ARTE-028", [
        ("sopro-calor", SOPROS[0:4], "r"), ("sopro-frio", SOPROS[4:8], "r"), ("sopro-vapor", SOPROS[8:12], "r"), ("sopro-vento", SOPROS[12:16], "r")]),
    "decoracao-manuscritos": ("Decoração dos manuscritos", "ARTE-029", [
        ("deco-rolo", cel(DECOR, 0), "t"), ("deco-vitral", cel(DECOR, 1, 2, 3), "t"), ("deco-crocodilo", cel(DECOR, 4), "t"),
        ("deco-selo", cel(DECOR, 5), "t"), ("deco-esfera", DECOR[6:10], "t")]),
}


def caixa_comum(fonte, cells):
    """Caixa visível que cobre todas as células, em coordenadas da célula."""
    a = fonte.getchannel("A")
    caixas = [a.crop((x, y, x + w, y + h)).getbbox() for x, y, w, h in cells]
    if any(b is None for b in caixas):
        raise SystemExit(f"célula vazia em {cells}")
    return min(b[0] for b in caixas), min(b[1] for b in caixas), max(b[2] for b in caixas), max(b[3] for b in caixas)


def origem(modo, w, h, m):
    if isinstance(modo, tuple):
        return m + w * modo[0], m + h * modo[1]
    return {"c": (m + w / 2, m + h / 2), "b": (m + w / 2, m + h), "t": (m + w / 2, m), "tl": (m, m),
            "l": (m, m + h / 2), "r": (m + w, m + h / 2)}[modo]


def peca(fonte, cells, modo, esc):
    bx0, by0, bx1, by1 = caixa_comum(fonte, cells)
    quadros = []
    for x, y, _, _ in cells:
        q = fonte.crop((x + bx0, y + by0, x + bx1, y + by1))
        w, h = max(1, round(q.width * esc)), max(1, round(q.height * esc))
        quadros.append(limpar(q.resize((w, h), Image.LANCZOS)))
    w, h = quadros[0].size
    m = 2                                  # margem: 1 px no jogo
    fw, fh = w + 2 * m + (w % 2), h + 2 * m + (h % 2)   # pares, para a redução do jogo não cair no meio do pixel
    faixa = Image.new("RGBA", (fw * len(quadros), fh), (0, 0, 0, 0))
    for i, q in enumerate(quadros):
        faixa.alpha_composite(q, (i * fw + m, m))
    ox, oy = origem(modo, w, h, m)
    return faixa, {"frames": len(quadros), "frameWidth": fw, "frameHeight": fh, "origin": {"x": round(ox), "y": round(oy)},
                   "game": [round(w / 2), round(h / 2)]}


def main():
    man = json.loads(MANIFESTO.read_text(encoding="utf-8"))
    ids = set(PRANCHAS)
    outros = {n for i in man["items"] if i.get("id") not in ids for n in (i.get("effects") or {})}
    for prancha, (nome, arte, pecas) in PRANCHAS.items():
        fonte = limpar(Image.open(PASTA / "source" / f"{prancha}.png").convert("RGBA"))
        faixas, efeitos = [], {}
        for p in pecas:
            n, cells, modo = p[:3]
            if n in outros:
                raise SystemExit(f"efeito {n} já existe noutro item do manifest")
            f, d = peca(fonte, cells, modo, p[3] if len(p) > 3 else ESC)
            faixas.append(f); efeitos[n] = d
        atlas = Image.new("RGBA", (max(f.width for f in faixas), sum(f.height for f in faixas)), (0, 0, 0, 0))
        y = 0
        for (n, d), f in zip(efeitos.items(), faixas):
            atlas.alpha_composite(f, (0, y)); d["y"] = y; y += f.height
        atlas.save(PASTA / "atlas" / f"{prancha}.png", optimize=True)
        item = {"id": prancha, "name": nome, "referenceHeroPx": HEROI_PX, "kind": "effects", "effects": efeitos,
                "note": f"{arte}. Prancha 4x reduzida à metade; caixa visível comum às células de cada peça "
                        "(tools/atlas-laboratorio/montar_grandes.py). 'game' é o tamanho visível no jogo.",
                "atlas": f"atlas/{prancha}.png", "sourceSheet": f"source/{prancha}.png"}
        man["items"] = [i for i in man["items"] if i.get("id") != prancha] + [item]
        print(f"{prancha}: {atlas.width} x {atlas.height}")
        for n, d in efeitos.items():
            print(f"   {n:22s} {d['frames']} x {d['game'][0]} x {d['game'][1]} no jogo  origem {d['origin']}")
    MANIFESTO.write_text(json.dumps(man, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    main()
