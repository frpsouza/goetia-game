"""Monta a bolha de ácido solta (ARTE-021) a partir da prancha do ChatGPT.

Uso, na pasta do repositório:
    python tools/atlas-laboratorio/montar_bolha.py

Lê source/bolha-acido.png, que não é alterado. Cortes horizontais em y = 384 e 640, como o ChatGPT indicou:
  - flutuação: quatro células de 384 px, cada uma reduzida inteira a 42 px na referência (21 no jogo; a bolha
    tem cerca de 14 px), com a origem no centro;
  - aviso: três células de 512 px, base comum em y = 596, largura visível de 32 px (16 no jogo), origem na base;
  - estouro: três grupos de gotas centrados em (250, 832), (742, 832) e (1246, 832), na escala da flutuação,
    origem no centro.
Grava atlas/bolha-acido.png (uma faixa por peça) e o item "bolha-acido" (kind effects) no manifest.json.
"""
import json
import sys
from pathlib import Path
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from montar_astarot import PASTA, MANIFESTO, HEROI_PX, limpar  # noqa: E402

CORTES = (0, 384, 640, 1024)
FLUTUA_PX = 42          # célula inteira de 384 px, na referência
AVISO_BASE, AVISO_LARGURA = 596, 32
ESTOURO_CENTROS = (250, 742, 1246)
ESTOURO_Y, ESTOURO_MEIA_L, ESTOURO_MEIA_A = 832, 256, 192


def reduzir(q, esc):
    return limpar(q.resize((max(1, round(q.width * esc)), max(1, round(q.height * esc))), Image.LANCZOS))


def faixa(quadros, origem_base):
    fw = max(q.width for q in quadros) + 2
    fh = max(q.height for q in quadros) + 2
    im = Image.new("RGBA", (fw * len(quadros), fh), (0, 0, 0, 0))
    for i, q in enumerate(quadros):
        y = fh - 1 - q.height if origem_base else (fh - q.height) // 2
        im.alpha_composite(q, (i * fw + (fw - q.width) // 2, y))
    origem = {"x": fw // 2, "y": fh - 1 if origem_base else fh // 2}
    return im, {"frames": len(quadros), "frameWidth": fw, "frameHeight": fh, "origin": origem}


def main():
    fonte = limpar(Image.open(PASTA / "source" / "bolha-acido.png").convert("RGBA"))
    esc = FLUTUA_PX / 384
    saidas, itens = [], {}

    flutua = [reduzir(fonte.crop((i * 384, CORTES[0], (i + 1) * 384, CORTES[1])), esc) for i in range(4)]
    im, d = faixa(flutua, False); saidas.append(("bolha-flutua", im)); itens["bolha-flutua"] = d

    celulas = [fonte.crop((i * 512, CORTES[1], (i + 1) * 512, AVISO_BASE)) for i in range(3)]
    caixas = [c.getbbox() for c in celulas]
    if any(c is None for c in caixas):
        raise SystemExit("aviso: célula vazia")
    topo = min(c[1] for c in caixas)
    pecas = [c.crop((b[0], topo, b[2], c.height)) for c, b in zip(celulas, caixas)]
    esc_aviso = AVISO_LARGURA / max(p.width for p in pecas)
    im, d = faixa([reduzir(p, esc_aviso) for p in pecas], True); saidas.append(("bolha-aviso", im)); itens["bolha-aviso"] = d

    estouro = [reduzir(fonte.crop((cx - ESTOURO_MEIA_L, ESTOURO_Y - ESTOURO_MEIA_A, cx + ESTOURO_MEIA_L, ESTOURO_Y + ESTOURO_MEIA_A)), esc)
               for cx in ESTOURO_CENTROS]
    im, d = faixa(estouro, False); saidas.append(("bolha-estouro", im)); itens["bolha-estouro"] = d

    atlas = Image.new("RGBA", (max(f.width for _, f in saidas), sum(f.height for _, f in saidas)), (0, 0, 0, 0))
    y = 0
    for nome, f in saidas:
        atlas.alpha_composite(f, (0, y)); itens[nome]["y"] = y; y += f.height
    atlas.save(PASTA / "atlas" / "bolha-acido.png", optimize=True)

    item = {
        "id": "bolha-acido",
        "name": "Bolha de ácido solta, com caveira",
        "referenceHeroPx": HEROI_PX,
        "kind": "effects",
        "effects": itens,
        "note": ("ARTE-021. Flutuação: célula inteira de 384 px reduzida a 42 px (21 no jogo, bolha de cerca de 14), origem "
                 "no centro. Aviso: base comum em y = 596 e 32 px de largura visível, origem na base. Estouro na escala da "
                 "flutuação, centrado nos pontos indicados pelo ChatGPT."),
        "atlas": "atlas/bolha-acido.png",
        "sourceSheet": "source/bolha-acido.png",
    }
    man = json.loads(MANIFESTO.read_text(encoding="utf-8"))
    man["items"] = [i for i in man["items"] if i.get("id") != item["id"]] + [item]
    MANIFESTO.write_text(json.dumps(man, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
    for nome, d in itens.items():
        print(f"{nome:14s} {d['frames']} x {d['frameWidth']} x {d['frameHeight']}  y={d['y']}")


if __name__ == "__main__":
    main()
