"""Monta as peças do cenário do Laboratório (ARTE-007) a partir das pranchas do ChatGPT.

Uso, na pasta do repositório:
    python tools/atlas-laboratorio/montar_cenario.py

Lê source/cenario.png (onze peças) e source/fundo-laboratorio.png, que não são alterados.
Grava atlas/cenario.png (peças reduzidas, lado a lado, com os retângulos no manifest.json)
e atlas/fundo-laboratorio.png (640 × 360).
"""
import json
import sys
from collections import deque
from pathlib import Path
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from montar_astarot import PASTA, MANIFESTO, HEROI_PX  # noqa: E402

# Ordem de leitura da prancha: três linhas, da esquerda para a direita.
PECAS = ["bloco", "parede", "plataforma-esq", "plataforma-meio", "plataforma-dir",
         "grade-aberta", "grade-fechada", "alavanca-desligada", "alavanca-ligada",
         "retorno-apagado", "retorno-aceso"]


def regioes(im, limiar=8):
    """Regiões ligadas do alfa, com caixas que se tocam ou se cruzam juntadas."""
    w, h = im.size
    a = im.getchannel("A").load()
    visto = [[False] * w for _ in range(h)]
    caixas = []
    for y0 in range(0, h):
        for x0 in range(0, w):
            if visto[y0][x0] or a[x0, y0] <= limiar:
                continue
            fila = deque([(x0, y0)]); visto[y0][x0] = True
            x1 = x2 = x0; y1 = y2 = y0; n = 0
            while fila:
                x, y = fila.popleft(); n += 1
                x1, x2, y1, y2 = min(x1, x), max(x2, x), min(y1, y), max(y2, y)
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < w and 0 <= ny < h and not visto[ny][nx] and a[nx, ny] > limiar:
                        visto[ny][nx] = True; fila.append((nx, ny))
            if n > 40:
                caixas.append([x1, y1, x2 + 1, y2 + 1])
    mudou = True
    while mudou:
        mudou = False
        for i in range(len(caixas)):
            for j in range(i + 1, len(caixas)):
                p, q = caixas[i], caixas[j]
                if p[0] <= q[2] + 6 and q[0] <= p[2] + 6 and p[1] <= q[3] + 6 and q[1] <= p[3] + 6:
                    caixas[i] = [min(p[0], q[0]), min(p[1], q[1]), max(p[2], q[2]), max(p[3], q[3])]
                    del caixas[j]; mudou = True; break
            if mudou:
                break
    return caixas


def em_linhas(caixas):
    caixas = sorted(caixas, key=lambda c: c[1])
    linhas = []
    for c in caixas:
        if linhas and c[1] < linhas[-1][0][3] - 10:
            linhas[-1].append(c)
        else:
            linhas.append([c])
    return [b for linha in linhas for b in sorted(linha, key=lambda c: c[0])]


def reduzir(im, w, h):
    return im.resize((max(1, round(w)), max(1, round(h))), Image.LANCZOS)


def main():
    fonte = Image.open(PASTA / "source" / "cenario.png").convert("RGBA")
    caixas = em_linhas(regioes(fonte))
    if len(caixas) != len(PECAS):
        raise SystemExit(f"Esperava {len(PECAS)} peças e achei {len(caixas)}: {caixas}")
    pecas = {n: fonte.crop(c) for n, c in zip(PECAS, caixas)}

    # A espessura da tábua sai da peça do meio, que não tem apoios: ela vira 8 px; as pontas usam a mesma escala.
    esc_tabua = 8 / pecas["plataforma-meio"].height
    alvo = {
        "bloco": (32, 32),
        "parede": (16, 32),
        "plataforma-meio": (pecas["plataforma-meio"].width * esc_tabua, 8),
    }
    for n in ("plataforma-esq", "plataforma-dir"):
        alvo[n] = (pecas[n].width * esc_tabua, pecas[n].height * esc_tabua)
    for n in ("grade-aberta", "grade-fechada"):           # o portal inteiro com 64 px de altura
        p = pecas[n]; alvo[n] = (p.width * 64 / p.height, 64)
    for n in ("alavanca-desligada", "alavanca-ligada"):
        p = pecas[n]; alvo[n] = (p.width * 16 / p.height, 16)
    for n in ("retorno-apagado", "retorno-aceso"):
        p = pecas[n]; alvo[n] = (32, p.height * 32 / p.width)

    reduzidas = {n: reduzir(pecas[n], *alvo[n]) for n in PECAS}
    margem = 2
    largura = sum(r.width + margem for r in reduzidas.values()) + margem
    altura = max(r.height for r in reduzidas.values()) + 2 * margem
    atlas = Image.new("RGBA", (largura, altura), (0, 0, 0, 0))
    rets, x = {}, margem
    for n in PECAS:
        r = reduzidas[n]
        atlas.alpha_composite(r, (x, margem))
        rets[n] = {"x": x, "y": margem, "w": r.width, "h": r.height}
        x += r.width + margem
    (PASTA / "atlas").mkdir(exist_ok=True)
    atlas.save(PASTA / "atlas" / "cenario.png", optimize=True)

    fundo = Image.open(PASTA / "source" / "fundo-laboratorio.png").convert("RGB")
    fundo.resize((640, 360), Image.LANCZOS).save(PASTA / "atlas" / "fundo-laboratorio.png", optimize=True)

    item = {
        "id": "cenario",
        "name": "Peças do cenário do Laboratório",
        "referenceHeroPx": HEROI_PX,
        "kind": "tileset",
        "pieces": rets,
        "note": ("ARTE-007. Bloco de piso 32 × 32 e parede 16 × 32 que se repetem. Plataformas: a tábua tem 8 px (escala tirada "
                 "da peça do meio); as pontas mantêm os apoios abaixo da tábua, alinhadas pelo topo. Grade: o portal inteiro "
                 "com 64 px de altura, mais largo que os 16 px do pedido, porque o desenho é um portal com pilares. Alavanca "
                 "com 16 px de altura; retorno com 32 px de largura. Neutras: a cor do estágio vem por cima, no motor."),
        "atlas": "atlas/cenario.png",
        "sourceSheet": "source/cenario.png",
    }
    fundo_item = {
        "id": "fundo-laboratorio",
        "name": "Fundo do Laboratório",
        "kind": "background",
        "frameWidth": 640,
        "frameHeight": 360,
        "note": "ARTE-007. Reduzido de 1280 × 720 para a tela de 640 × 360. Passivo: não é plataforma.",
        "atlas": "atlas/fundo-laboratorio.png",
        "sourceSheet": "source/fundo-laboratorio.png",
    }
    man = json.loads(MANIFESTO.read_text(encoding="utf-8"))
    man["items"] = [i for i in man["items"] if i.get("id") not in ("cenario", "fundo-laboratorio")] + [item, fundo_item]
    MANIFESTO.write_text(json.dumps(man, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
    for n in PECAS:
        print(f"{n:20s} {rets[n]['w']} × {rets[n]['h']}")


if __name__ == "__main__":
    main()
