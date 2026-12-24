"""Monta os atlas de Bael e do rastro de patas (ARTE-002) a partir das pranchas do ChatGPT.

Uso, na pasta do repositório:
    python tools/atlas-laboratorio/montar_bael.py

Lê  assets/animations/laboratorio/source/bael.png e bael-rastro.png (não são alteradas)
Grava atlas/bael.png, atlas/bael-rastro.png, preview/bael.gif
e atualiza os itens "bael" e "bael-rastro" em manifest.json.
"""
import json
import sys
from pathlib import Path
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from montar_astarot import limpar, segmentos, ancora_manto, PASTA, MANIFESTO, HEROI_PX, POSES, MARGEM  # noqa: E402

FONTE = PASTA / "source" / "bael.png"
FONTE_RASTRO = PASTA / "source" / "bael-rastro.png"
ATLAS = PASTA / "atlas" / "bael.png"
ATLAS_RASTRO = PASTA / "atlas" / "bael-rastro.png"
PREVIA = PASTA / "preview" / "bael.gif"
ALTURA_REPOUSO = 112          # 175% do herói, como no pedido e no sprite antigo
ALTURA_RASTRO = 8             # altura pedida para o rastro
POSE_NO_AR = 4                # o salto mantém a elevação da prancha


def montar_bael():
    fonte = limpar(Image.open(FONTE).convert("RGBA"))
    cortes = []
    for x0, x1 in segmentos(fonte, len(POSES)):
        faixa = fonte.crop((x0, 0, x1, fonte.height))
        bx0, by0, bx1, by1 = faixa.getbbox()
        cortes.append((faixa.crop((bx0, by0, bx1, by1)), by1))   # by1 = base na prancha
    chao = max(base for i, (_, base) in enumerate(cortes) if i != POSE_NO_AR)
    escala = ALTURA_REPOUSO / cortes[0][0].height

    reduzidas = []
    for p, base in cortes:
        tam = (max(1, round(p.width * escala)), max(1, round(p.height * escala)))
        q = limpar(p.resize(tam, Image.LANCZOS))
        q = q.crop(q.getbbox())
        elev = round((chao - base) * escala)                     # 0 no chão; >0 no ar
        reduzidas.append((q, ancora_manto(q), elev))

    esq = max(round(ax) for q, ax, _ in reduzidas)
    dir_ = max(q.width - round(ax) for q, ax, _ in reduzidas)
    alt = max(q.height + e for q, _, e in reduzidas)
    fw, fh = esq + dir_ + 2 * MARGEM, alt + 2 * MARGEM
    ox, oy = MARGEM + esq, fh - MARGEM

    atlas = Image.new("RGBA", (fw * len(POSES), fh), (0, 0, 0, 0))
    medidas = []
    for i, (q, ax, elev) in enumerate(reduzidas):
        atlas.alpha_composite(q, (i * fw + ox - round(ax), oy - elev - q.height))
        medidas.append({"pose": POSES[i], "w": q.width, "h": q.height, "elevacaoPx": elev})
    atlas.save(ATLAS, optimize=True)

    quadros, tempos = [], []
    for idx, ms in [(0, 600), (1, 150), (2, 150), (1, 150), (2, 150), (3, 400), (4, 300), (0, 500)]:
        c = Image.new("RGBA", (fw, fh), (241, 235, 221, 255))
        c.alpha_composite(atlas.crop((idx * fw, 0, (idx + 1) * fw, fh)))
        quadros.append(c.convert("RGB").resize((fw * 2, fh * 2), Image.NEAREST))
        tempos.append(ms)
    PREVIA.parent.mkdir(parents=True, exist_ok=True)
    quadros[0].save(PREVIA, save_all=True, append_images=quadros[1:], duration=tempos, loop=0, optimize=True)

    item = {
        "id": "bael",
        "name": "Bael de três cabeças",
        "referenceHeroPx": HEROI_PX,
        "proposedIdleHeightPx": ALTURA_REPOUSO,
        "frameWidth": fw,
        "frameHeight": fh,
        "origin": {"x": ox, "y": oy},
        "facing": "left",
        "frames": POSES,
        "animations": {
            "idle": {"frames": [0], "durationsMs": [400], "loop": True},
            "movement": {"frames": [1, 2], "durationsMs": [150, 150], "loop": True},
            "attack": {"frames": [3, 4, 0], "durationsMs": [400, 300, 200], "loop": False},
        },
        "poseSizesPx": medidas,
        "note": ("ARTE-002. Escala única pelo repouso (112 px = 175%). Pés na linha da origem, exceto o salto, "
                 "que mantém a elevação da prancha. No salto o gato passa à frente (esquerda) e o sapo para trás. "
                 "Invisibilidade por opacidade no motor; o rastro é o item bael-rastro. Sem hitboxes; não testado em motor."),
        "atlas": "atlas/bael.png",
        "preview": "preview/bael.gif",
        "sourceSheet": "source/bael.png",
    }
    return item, escala, fw, fh, medidas


def montar_rastro():
    fonte = limpar(Image.open(FONTE_RASTRO).convert("RGBA"))
    trilha = fonte.crop(fonte.getbbox())
    escala = ALTURA_RASTRO / trilha.height
    tam = (round(trilha.width * escala), ALTURA_RASTRO)
    q = limpar(trilha.resize(tam, Image.LANCZOS))
    q.save(ATLAS_RASTRO, optimize=True)
    item = {
        "id": "bael-rastro",
        "name": "Rastro de patas de Bael",
        "referenceHeroPx": HEROI_PX,
        "frameWidth": q.width,
        "frameHeight": q.height,
        "origin": {"x": 0, "y": q.height},
        "frames": ["trilha"],
        "note": ("ARTE-002. Trilha inteira de oito marcas alternadas, reduzida para 8 px de altura; ficou mais "
                 "larga que os 60 px do pedido porque a prancha é mais comprida. Para trilhas mais curtas, recortar; "
                 "para mais longas, repetir. Decalque no piso, sem colisão; aparece com o vapor."),
        "atlas": "atlas/bael-rastro.png",
        "sourceSheet": "source/bael-rastro.png",
    }
    return item, escala, q.size


def main():
    bael, escala, fw, fh, medidas = montar_bael()
    rastro, escala_r, tam_r = montar_rastro()
    man = json.loads(MANIFESTO.read_text(encoding="utf-8"))
    ids = {bael["id"], rastro["id"]}
    man["items"] = [i for i in man["items"] if i.get("id") not in ids] + [bael, rastro]
    MANIFESTO.write_text(json.dumps(man, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
    print(f"Bael: escala {escala:.4f}; célula {fw} × {fh}.")
    for m in medidas:
        print(f"  {m['pose']:13s} {m['w']} × {m['h']}  elevação {m['elevacaoPx']}")
    print(f"Rastro: escala {escala_r:.4f}; {tam_r[0]} × {tam_r[1]}.")


if __name__ == "__main__":
    main()
