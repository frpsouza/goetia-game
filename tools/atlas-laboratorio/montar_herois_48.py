"""Monta os nove heróis de 48 px (ARTE-030) e a larva queimando (ARTE-031).

Uso, na pasta do repositório:
    python tools/atlas-laboratorio/montar_herois_48.py

As pranchas do ChatGPT são pixel art em blocos exatos de 4 × 4: cada bloco vira um pixel, sem filtro nem perda.
Os originais não são alterados. Grava atlas/<id>-48.png e atlas/larva-queimada.png e os itens no manifest.json,
com "gameScale": 1 (o jogo os usa sem reduzir; os atlas antigos são reduzidos à metade).
"""
import json
import sys
from pathlib import Path
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from montar_astarot import PASTA, MANIFESTO  # noqa: E402

NOMES = {"anselmo": "Anselmo de Pádua", "abramelin": "Abramelin", "maria": "Maria a Judia", "al-razi": "Al-Razi", "dee": "John Dee",
         "paracelso": "Paracelso", "agripa": "Agripa", "flamel": "Nicolas Flamel", "llull": "Ramon Llull"}
E = 4


def reduzir(fonte, destino, nome):
    im = Image.open(PASTA / "source" / fonte).convert("RGBA")
    p = im.resize((im.width // E, im.height // E), Image.NEAREST)
    if p.resize(im.size, Image.NEAREST).tobytes() != im.tobytes():
        raise SystemExit(f"{nome}: a prancha não é feita de blocos de {E} × {E}")
    p.save(PASTA / "atlas" / destino, optimize=True)
    return p


def anim(quadros, ms, laco=True):
    return {"frames": quadros, "durationsMs": [ms] * len(quadros), "loop": laco}


def main():
    rec = json.loads((PASTA / "source" / "recortes-030.json").read_text(encoding="utf-8"))
    nomes, (ox, oy) = rec["ordemQuadros"], rec["pivoNoJogo"]
    n = {q: i for i, q in enumerate(nomes)}
    novos = []
    for hid, nome in NOMES.items():
        p = reduzir(f"{hid}-48.png", f"{hid}-48.png", hid)
        w = p.width // len(nomes)
        x = p.crop((0, 0, w, p.height)).getbbox()
        print(f"{nome:18s} célula {w}×{p.height}  repouso {x[3] - x[1]} px, base em y={x[3]} (origem {oy})")
        novos.append({
            "id": f"{hid}-48", "name": f"{nome}, herói de 48 px", "gameScale": 1, "heroPx": 48, "frameWidth": w, "frameHeight": p.height,
            "origin": {"x": ox, "y": oy}, "facing": "left", "frames": nomes,
            "animations": {
                "idle": anim([0], 400), "run": anim([1, 2, 3, 2], 100), "jump": anim([n["jump"]], 200), "fall": anim([n["fall"]], 200),
                "attack": anim([n["attack"], 0], 200, False), "hurt": anim([n["hurt"], 0], 300, False), "mao": anim([n["mao"], 0], 250, False),
                "morte": anim([n["hurt"], n["morte"]], 300, False), "escada": anim([n["escada-" + k] for k in "abcd"], 120),
                "saida": anim([n["saida-a"], n["saida-b"]], 120, False), "agachado": anim([n["agachado"]], 400),
                "agachado-ataque": anim([n["agachado-ataque"], n["agachado"]], 200, False),
            },
            "note": "ARTE-030. Um pixel do atlas é um pixel do jogo; pés na linha da origem.",
            "atlas": f"atlas/{hid}-48.png", "sourceSheet": f"source/{hid}-48.png",
        })
    p = reduzir("larva-queimada.png", "larva-queimada.png", "larva")
    novos.append({
        "id": "larva-queimada", "name": "Larva queimando no ácido", "gameScale": 1, "frameWidth": p.width // 5, "frameHeight": p.height,
        "origin": {"x": 24, "y": 24}, "facing": "right", "frames": ["contorce", "chamusca", "enegrece", "encolhe", "restos"],
        "animations": {"queima": anim([0, 1, 2, 3, 4], 180, False)}, "note": "ARTE-031. Um pixel do atlas é um pixel do jogo.",
        "atlas": "atlas/larva-queimada.png", "sourceSheet": "source/larva-queimada.png",
    })
    man = json.loads(MANIFESTO.read_text(encoding="utf-8"))
    ids = {i["id"] for i in novos}
    man["items"] = [i for i in man["items"] if i.get("id") not in ids] + novos
    MANIFESTO.write_text(json.dumps(man, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    main()
