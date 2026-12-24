"""Monta a chave e a porta trancada (ARTE-020) a partir da prancha do ChatGPT.

Uso, na pasta do repositório:
    python tools/atlas-laboratorio/montar_chave_porta.py

Lê source/chave-porta.png, que não é alterado. Corte entre as linhas em y = 450, como o ChatGPT indicou:
  - em cima, a chave parada e com reflexo, na mesma escala, com 24 px de comprimento na referência (12 no jogo);
  - embaixo, a porta trancada, destrancando (chave girando) e aberta, de y = 576 a 927 nos três quadros. Vai a
    20 × 96 px na referência (10 × 48 no jogo, o tamanho da porta no código): a altura dá a escala e a largura
    é apertada um pouco, porque a fonte tem cerca de 12 px de largura na proporção.
Grava atlas/chave.png e atlas/porta.png e os itens "chave" e "porta" no manifest.json, com a origem na base.
"""
import json
import sys
from pathlib import Path
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from montar_astarot import PASTA, MANIFESTO, HEROI_PX, limpar  # noqa: E402
from montar_acoes_heroi import colunas  # noqa: E402

CORTE = 450
CHAVE_PX = 24
PORTA_TOPO, PORTA_BASE, PORTA_W, PORTA_H = 576, 927, 20, 96


def gravar(id_, nome, quadros, nomes, nota, animacoes):
    fw = max(q.width for q in quadros) + 2
    fh = max(q.height for q in quadros) + 2
    oy = fh - 1
    atlas = Image.new("RGBA", (fw * len(quadros), fh), (0, 0, 0, 0))
    for i, q in enumerate(quadros):
        atlas.alpha_composite(q, (i * fw + (fw - q.width) // 2, oy - q.height))
    atlas.save(PASTA / "atlas" / f"{id_}.png", optimize=True)
    print(f"{id_}: {len(quadros)} quadros de {fw} × {fh}")
    return {
        "id": id_, "name": nome, "referenceHeroPx": HEROI_PX,
        "frameWidth": fw, "frameHeight": fh, "origin": {"x": fw // 2, "y": oy}, "facing": "left",
        "frames": nomes, "animations": animacoes, "note": nota,
        "atlas": f"atlas/{id_}.png", "sourceSheet": "source/chave-porta.png",
    }


def main():
    fonte = limpar(Image.open(PASTA / "source" / "chave-porta.png").convert("RGBA"))

    cima = fonte.crop((0, 0, fonte.width, CORTE))
    cols = colunas(cima)
    if len(cols) != 2:
        raise SystemExit(f"chave: esperava 2 quadros e achei {len(cols)}: {cols}")
    pecas = [cima.crop((a, 0, b, cima.height)) for a, b in cols]
    pecas = [p.crop(p.getbbox()) for p in pecas]
    esc = CHAVE_PX / max(p.width for p in pecas)
    chaves = [limpar(p.resize((max(1, round(p.width * esc)), max(1, round(p.height * esc))), Image.LANCZOS)) for p in pecas]
    chave = gravar("chave", "Chave de ferro", chaves, ["repouso", "reflexo"],
                   "ARTE-020. Chave com 24 px de comprimento na referência (12 no jogo), os dois quadros na mesma escala, base comum.",
                   {"brilha": {"frames": [0, 1], "durationsMs": [900, 150], "loop": True}})

    baixo = fonte.crop((0, CORTE, fonte.width, fonte.height))
    cols = colunas(baixo)
    if len(cols) != 3:
        raise SystemExit(f"porta: esperava 3 quadros e achei {len(cols)}: {cols}")
    portas = []
    for a, b in cols:
        q = fonte.crop((a, PORTA_TOPO, b, PORTA_BASE + 1))
        bb = q.getbbox()
        q = q.crop((bb[0], 0, bb[2], q.height))
        portas.append(limpar(q.resize((PORTA_W, PORTA_H), Image.LANCZOS)))
    porta = gravar("porta", "Porta de madeira com fechadura", portas, ["trancada", "girando", "aberta"],
                   "ARTE-020. Altura de y = 576 a 927 vai a 96 px (48 no jogo); largura apertada a 20 px (10 no jogo).",
                   {"destranca": {"frames": [0, 1, 2], "durationsMs": [150, 250, 400], "loop": False}})

    man = json.loads(MANIFESTO.read_text(encoding="utf-8"))
    ids = {chave["id"], porta["id"]}
    man["items"] = [i for i in man["items"] if i.get("id") not in ids] + [chave, porta]
    MANIFESTO.write_text(json.dumps(man, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    main()
