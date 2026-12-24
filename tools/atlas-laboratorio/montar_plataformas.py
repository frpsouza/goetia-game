"""Monta as peças de plataforma do Laboratório (ARTE-014) a partir da prancha do ChatGPT.

Uso, na pasta do repositório:
    python tools/atlas-laboratorio/montar_plataformas.py

Lê source/plataformas.png, que não é alterado: dez linhas de 432 px, quatro colunas de 640 px, 29 peças.
Grava atlas/plataformas.png (peças lado a lado) e o item "plataformas" no manifest.json, com o retângulo
de cada peça e "topo": a linha onde se pisa, medida a partir do alto da peça.
Medidas na referência de 64 px (o dobro do jogo, que reduz à metade).
"""
import json
import sys
from pathlib import Path
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from montar_astarot import PASTA, MANIFESTO, HEROI_PX, limpar  # noqa: E402

LINHA, COLUNA = 432, 640
# Cada grupo: peças (nome, linha, coluna), a peça que dá a escala, o eixo e a medida dela (px na referência).
GRUPOS = [
    ([("prateleira-esq", 0, 0), ("prateleira-meio", 0, 1), ("prateleira-dir", 0, 2)], "prateleira-meio", "largura", 64),
    ([("viga-esq", 1, 0), ("viga-meio", 1, 1), ("viga-dir", 1, 2)], "viga-meio", "altura", 16),
    ([("tampo-suspenso", 2, 0), ("corrente-a", 2, 1), ("corrente-b", 2, 2)], "tampo-suspenso", "largura", 96),
    ([("tampo-engrenagem", 3, 0)], "tampo-engrenagem", "largura", 96),
    ([("engrenagem-0", 3, 1), ("engrenagem-1", 3, 2), ("engrenagem-2", 3, 3)], "engrenagem-0", "largura", 48),
    ([("balanca-braco", 4, 0)], "balanca-braco", "largura", 192),
    ([("balanca-prato-a", 4, 1), ("balanca-prato-b", 4, 2)], "balanca-prato-a", "largura", 64),
    ([("desmorona-inteiro", 5, 0), ("desmorona-rachando", 5, 1), ("desmorona-caindo", 5, 2)], "desmorona-inteiro", "largura", 32),
    ([("caixote-16", 6, 0)], "caixote-16", "largura", 32),
    ([("caixote-32", 6, 1)], "caixote-32", "largura", 64),
    ([("tubo-reto", 7, 0), ("tubo-curva-cima", 7, 1), ("tubo-curva-baixo", 7, 2), ("tubo-valvula", 7, 3)], "tubo-reto", "altura", 32),
    ([("escada-meio", 8, 0), ("escada-topo", 8, 1)], "escada-meio", "largura", 32),
    ([("borda-esq", 9, 0), ("borda-dir", 9, 1)], "borda-esq", "largura", 32),
]
# Na prateleira, o ChatGPT indicou a faixa clara da tábua em y ≈ 244 da célula: livros e frascos ficam acima, fora da colisão.
TOPO_PRATELEIRA = 244


def topo_automatico(im):
    """Primeira linha com pelo menos metade da largura coberta: o tampo onde se pisa."""
    a = im.getchannel("A").load()
    for y in range(im.height):
        if sum(1 for x in range(im.width) if a[x, y]) >= im.width / 2:
            return y
    return 0


def main():
    fonte = limpar(Image.open(PASTA / "source" / "plataformas.png").convert("RGBA"))
    if fonte.size != (4 * COLUNA, 10 * LINHA):
        raise SystemExit(f"a prancha mudou de tamanho: {fonte.size}")
    pecas = {}
    for lista, chave, eixo, medida in GRUPOS:
        cortes = {}
        for nome, l, c in lista:
            cel = fonte.crop((c * COLUNA, l * LINHA, (c + 1) * COLUNA, (l + 1) * LINHA))
            caixa = cel.getbbox()
            if not caixa:
                raise SystemExit(f"{nome}: célula vazia")
            cortes[nome] = (cel.crop(caixa), caixa[1])
        ref = cortes[chave][0]
        esc = medida / (ref.width if eixo == "largura" else ref.height)
        for nome, (im, y_cel) in cortes.items():
            r = limpar(im.resize((max(1, round(im.width * esc)), max(1, round(im.height * esc))), Image.LANCZOS))
            topo = round((TOPO_PRATELEIRA - y_cel) * esc) if nome.startswith("prateleira") else topo_automatico(r)
            pecas[nome] = (r, max(0, topo))

    # empacota em linhas de até 512 px
    pos, x, y, alt_linha, largura = {}, 0, 0, 0, 512
    for nome, (im, _) in pecas.items():
        if x + im.width > largura:
            x, y, alt_linha = 0, y + alt_linha + 2, 0
        pos[nome] = (x, y); x += im.width + 2; alt_linha = max(alt_linha, im.height)
    atlas = Image.new("RGBA", (largura, y + alt_linha), (0, 0, 0, 0))
    for nome, (im, _) in pecas.items():
        atlas.alpha_composite(im, pos[nome])
    atlas.save(PASTA / "atlas" / "plataformas.png", optimize=True)

    item = {
        "id": "plataformas",
        "name": "Peças de plataforma do Laboratório",
        "referenceHeroPx": HEROI_PX,
        "kind": "pieces",
        "pieces": {n: {"x": pos[n][0], "y": pos[n][1], "w": im.width, "h": im.height, "topo": t} for n, (im, t) in pecas.items()},
        "note": ("ARTE-014. Medidas na referência de 64 px (o jogo reduz à metade): prateleira de 32 px de altura com o meio de 64 de largura; "
                 "viga de 16 de altura; tampos de 96 de largura; engrenagem de 48; braço da balança de 192 e pratos de 64; piso que desmorona "
                 "e caixote pequeno de 32; caixote grande de 64; tubo de 32 de altura; escada de 32 de largura; bordas de 32 de largura. "
                 "'topo' é a linha onde se pisa, contada do alto da peça; na prateleira vem da tábua (y ≈ 244 na prancha), com livros e frascos acima."),
        "atlas": "atlas/plataformas.png",
        "sourceSheet": "source/plataformas.png",
    }
    man = json.loads(MANIFESTO.read_text(encoding="utf-8"))
    man["items"] = [i for i in man["items"] if i.get("id") != item["id"]] + [item]
    MANIFESTO.write_text(json.dumps(man, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
    for n, p in item["pieces"].items():
        print(f"{n:20s} {p['w']:3d} × {p['h']:3d}  topo {p['topo']}")


if __name__ == "__main__":
    main()
