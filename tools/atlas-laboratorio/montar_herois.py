"""Monta os oito demais heróis (ARTE-018) a partir das faixas do ChatGPT.

Uso, na pasta do repositório:
    python tools/atlas-laboratorio/montar_herois.py

Para cada herói lê source/<id>.png e source/<id>-acoes.png, que não são alterados: uma faixa de oito
células de largura igual, pés na mesma linha de base, virados para a esquerda.
- <id>.png: repouso, três tempos de corrida, salto, queda, ataque e dano (mesmos nomes do Abramelin, ARTE-006);
- <id>-acoes.png: escada de costas (4), saída pelo topo (2), agachado e agachado atirando (ARTE-016, sem cambalhota).
Escala: o repouso mede 64 px, como o Abramelin; as ações usam a mesma escala do herói.
Grava atlas/<id>.png, atlas/<id>-acoes.png e os itens "<id>" e "<id>-acoes" no manifest.json.
"""
import json
import sys
from pathlib import Path
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from montar_astarot import PASTA, MANIFESTO, HEROI_PX, limpar  # noqa: E402

HEROIS = [
    ("maria", "Maria a Judia"), ("al-razi", "Al-Razi"), ("anselmo", "Anselmo de Pádua"), ("dee", "John Dee"),
    ("paracelso", "Paracelso"), ("agripa", "Agripa"), ("flamel", "Nicolas Flamel"), ("llull", "Ramon Llull"),
]
POSES = ["idle", "run-a", "run-b", "run-c", "jump", "fall", "attack", "hurt"]
ACOES = ["escada-a", "escada-b", "escada-c", "escada-d", "saida-a", "saida-b", "agachado", "agachado-ataque"]
ANIM_POSES = {
    "idle": {"frames": [0], "durationsMs": [400], "loop": True},
    "run": {"frames": [1, 2, 3, 2], "durationsMs": [100, 100, 100, 100], "loop": True},
    "jump": {"frames": [4], "durationsMs": [200], "loop": True},
    "fall": {"frames": [5], "durationsMs": [200], "loop": True},
    "attack": {"frames": [6, 0], "durationsMs": [200, 150], "loop": False},
    "hurt": {"frames": [7, 0], "durationsMs": [300, 150], "loop": False},
}
ANIM_ACOES = {
    "escada": {"frames": [0, 1, 2, 3], "durationsMs": [120, 120, 120, 120], "loop": True},
    "saida": {"frames": [4, 5], "durationsMs": [120, 120], "loop": False},
    "agachado": {"frames": [6], "durationsMs": [400], "loop": True},
    "agachado-ataque": {"frames": [7, 6], "durationsMs": [200, 150], "loop": False},
}


def celulas(arquivo, n=8):
    im = limpar(Image.open(PASTA / "source" / arquivo).convert("RGBA"))
    w = im.width / n
    base = max(im.crop((round(i * w), 0, round((i + 1) * w), im.height)).getbbox()[3] for i in range(n))
    out = []
    for i in range(n):
        c = im.crop((round(i * w), 0, round((i + 1) * w), base))
        x0, y0, x1, _ = c.getbbox()
        out.append(c.crop((x0, y0, x1, base)))   # pés na base comum da faixa
    return out


def montar(quadros, esc, destino):
    red = [limpar(q.resize((max(1, round(q.width * esc)), max(1, round(q.height * esc))), Image.LANCZOS)) for q in quadros]
    fw = max(r.width for r in red) + 4
    fh = max(r.height for r in red) + 4
    oy = fh - 2
    atlas = Image.new("RGBA", (fw * len(red), fh), (0, 0, 0, 0))
    for i, r in enumerate(red):
        atlas.alpha_composite(r, (i * fw + (fw - r.width) // 2, oy - r.height))
    atlas.save(PASTA / "atlas" / destino, optimize=True)
    return fw, fh, oy, red


def main():
    man = json.loads(MANIFESTO.read_text(encoding="utf-8"))
    novos = []
    for hid, nome in HEROIS:
        poses = celulas(f"{hid}.png")
        esc = HEROI_PX / poses[0].height
        fw, fh, oy, red = montar(poses, esc, f"{hid}.png")
        novos.append({
            "id": hid, "name": f"{nome}, herói", "referenceHeroPx": HEROI_PX, "frameWidth": fw, "frameHeight": fh,
            "origin": {"x": fw // 2, "y": oy}, "facing": "left", "frames": POSES, "animations": ANIM_POSES,
            "note": "ARTE-018. Mesmos nomes e escala do Abramelin (repouso com 64 px); pés na linha da origem.",
            "atlas": f"atlas/{hid}.png", "sourceSheet": f"source/{hid}.png",
        })
        acoes = celulas(f"{hid}-acoes.png")
        fw2, fh2, oy2, red2 = montar(acoes, esc, f"{hid}-acoes.png")
        novos.append({
            "id": f"{hid}-acoes", "name": f"{nome}: escada, saída e agachado", "referenceHeroPx": HEROI_PX,
            "frameWidth": fw2, "frameHeight": fh2, "origin": {"x": fw2 // 2, "y": oy2}, "facing": "left",
            "frames": ACOES, "animations": ANIM_ACOES,
            "note": "ARTE-018. Mesma escala das poses do herói; escada de costas, tocada ao contrário para descer.",
            "atlas": f"atlas/{hid}-acoes.png", "sourceSheet": f"source/{hid}-acoes.png",
        })
        print(f"{nome:18s} escala {esc:.4f}  poses {fw}×{fh}  ações {fw2}×{fh2}  "
              f"alturas {[r.height for r in red]} / {[r.height for r in red2]}")
    ids = {i["id"] for i in novos}
    man["items"] = [i for i in man["items"] if i.get("id") not in ids] + novos
    MANIFESTO.write_text(json.dumps(man, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    main()
