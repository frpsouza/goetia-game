"""Monta o atlas de Astarot montado (ARTE-001) a partir da prancha do ChatGPT.

Uso, na pasta do repositório:
    python tools/atlas-laboratorio/montar_astarot.py

Lê  assets/animations/laboratorio/source/astarot-montado.png (não é alterada)
Grava assets/animations/laboratorio/atlas/astarot-montado.png
      assets/animations/laboratorio/preview/astarot-montado.gif
e atualiza o item "astarot-montado" em assets/animations/laboratorio/manifest.json.

Precisa de Pillow (pip install pillow).
"""
import json
from pathlib import Path
from PIL import Image

RAIZ = Path(__file__).resolve().parents[2]
PASTA = RAIZ / "assets" / "animations" / "laboratorio"
FONTE = PASTA / "source" / "astarot-montado.png"
ATLAS = PASTA / "atlas" / "astarot-montado.png"
PREVIA = PASTA / "preview" / "astarot-montado.gif"
MANIFESTO = PASTA / "manifest.json"

HEROI_PX = 64
ALTURA_REPOUSO = 154          # 240% do herói, como no pedido e no sprite antigo
POSES = ["idle", "motion-a", "motion-b", "anticipation", "attack"]
MARGEM = 2
ALFA_FUNDO = 48               # abaixo disto é franja da prancha: vira transparente
ALFA_CHEIO = 200              # acima disto o corpo fica totalmente opaco


def limpar(im):
    r, g, b, a = im.split()
    a = a.point(lambda v: 0 if v < ALFA_FUNDO else (255 if v >= ALFA_CHEIO else v))
    return Image.merge("RGBA", (r, g, b, a))


def segmentos(im, n):
    """Separa as poses pelas colunas sem nenhum pixel visível."""
    a = im.getchannel("A")
    w, h = im.size
    px = a.load()
    cheia = [any(px[x, y] for y in range(0, h, 2)) for x in range(w)]
    seg, ini = [], None
    for x, c in enumerate(cheia + [False]):
        if c and ini is None:
            ini = x
        elif not c and ini is not None:
            seg.append((ini, x))
            ini = None
    seg = [s for s in seg if s[1] - s[0] > 20]   # descarta respingos
    if len(seg) != n:
        raise SystemExit(f"Esperava {n} poses e achei {len(seg)}: {seg}")
    return seg


def ancora_manto(im):
    """Centro horizontal do manto vermelho de Astarot: o cavaleiro não se move no dorso."""
    px = im.load()
    w, h = im.size
    soma = cont = 0
    for y in range(0, h, 2):
        for x in range(0, w, 2):
            r, g, b, a = px[x, y]
            if a > 200 and r > 90 and r > 2 * g and r > 2 * b:
                soma += x
                cont += 1
    return soma / cont if cont else w / 2


def main():
    fonte = limpar(Image.open(FONTE).convert("RGBA"))
    poses = []
    for x0, x1 in segmentos(fonte, len(POSES)):
        parte = fonte.crop((x0, 0, x1, fonte.height))
        parte = parte.crop(parte.getbbox())
        poses.append(parte)

    escala = ALTURA_REPOUSO / poses[0].height
    reduzidas = []
    for p in poses:
        tam = (max(1, round(p.width * escala)), max(1, round(p.height * escala)))
        q = limpar(p.resize(tam, Image.LANCZOS))
        q = q.crop(q.getbbox())
        reduzidas.append((q, ancora_manto(q)))

    esq = max(round(ax) for q, ax in reduzidas)
    dir_ = max(q.width - round(ax) for q, ax in reduzidas)
    alt = max(q.height for q, _ in reduzidas)
    fw, fh = esq + dir_ + 2 * MARGEM, alt + 2 * MARGEM
    ox, oy = MARGEM + esq, fh - MARGEM          # origem: linha do chão, no eixo do manto

    atlas = Image.new("RGBA", (fw * len(POSES), fh), (0, 0, 0, 0))
    medidas = []
    for i, (q, ax) in enumerate(reduzidas):
        x = i * fw + ox - round(ax)
        y = oy - q.height                       # pés na mesma linha em todas as poses
        atlas.alpha_composite(q, (x, y))
        medidas.append({"pose": POSES[i], "w": q.width, "h": q.height})
    ATLAS.parent.mkdir(parents=True, exist_ok=True)
    atlas.save(ATLAS, optimize=True)

    # prévia animada, 2×, sobre papel (GIF não tem alfa parcial)
    quadros, tempos = [], []
    seq = [(0, 600), (1, 160), (2, 160), (1, 160), (2, 160), (3, 380), (4, 300), (0, 500)]
    for idx, ms in seq:
        c = Image.new("RGBA", (fw, fh), (241, 235, 221, 255))
        c.alpha_composite(atlas.crop((idx * fw, 0, (idx + 1) * fw, fh)))
        quadros.append(c.convert("RGB").resize((fw * 2, fh * 2), Image.NEAREST))
        tempos.append(ms)
    PREVIA.parent.mkdir(parents=True, exist_ok=True)
    quadros[0].save(PREVIA, save_all=True, append_images=quadros[1:], duration=tempos, loop=0, optimize=True)

    item = {
        "id": "astarot-montado",
        "name": "Astarot montado no dragão",
        "referenceHeroPx": HEROI_PX,
        "proposedIdleHeightPx": ALTURA_REPOUSO,
        "frameWidth": fw,
        "frameHeight": fh,
        "origin": {"x": ox, "y": oy},
        "facing": "left",
        "frames": POSES,
        "animations": {
            "idle": {"frames": [0], "durationsMs": [400], "loop": True},
            "movement": {"frames": [1, 2], "durationsMs": [160, 160], "loop": True},
            "attack": {"frames": [3, 4, 0], "durationsMs": [380, 300, 200], "loop": False},
        },
        "poseSizesPx": medidas,
        "note": ("ARTE-001. Escala única para as cinco poses, calculada pelo repouso (154 px = 240%). "
                 "Pés na linha da origem; eixo horizontal no manto de Astarot, que fica parado no dorso. "
                 "Sem hálito: usar halito-astarot.png do pacote de sprites. Sem hitboxes; não testado em motor."),
        "atlas": "atlas/astarot-montado.png",
        "preview": "preview/astarot-montado.gif",
        "sourceSheet": "source/astarot-montado.png",
    }
    man = json.loads(MANIFESTO.read_text(encoding="utf-8"))
    man["items"] = [i for i in man["items"] if i.get("id") != item["id"]] + [item]
    MANIFESTO.write_text(json.dumps(man, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")

    print(f"Escala {escala:.4f}; célula {fw} × {fh}; origem ({ox}, {oy}).")
    for m in medidas:
        print(f"  {m['pose']:13s} {m['w']} × {m['h']}")


if __name__ == "__main__":
    main()
