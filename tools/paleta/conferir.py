"""Confere as cópias de --aplicar e a aproximação RGB de 15 bits do jogo."""
import json
import sys
from pathlib import Path

from PIL import Image, ImageColor

from gerar_paleta import ATLAS, DADOS, FIXAS


def cor_jogo(rgb, cores):
    # Mesmo arredondamento e pesos de criarPaleta em principal.js.
    r, g, b = [(v >> 3) * 8.226 for v in rgb]
    return min(cores[1:], key=lambda c: 3 * (c[0] - r)**2 + 4 * (c[1] - g)**2 + 2 * (c[2] - b)**2)


def conferir(pasta):
    cores = list(map(ImageColor.getrgb, json.loads(DADOS.read_text(encoding="utf-8"))["cores"]))
    assert len(cores) == 256 and len(set(cores[1:])) == 255
    assert cores[:len(FIXAS)] == list(map(ImageColor.getrgb, FIXAS))
    tabela = [v for rgb in cores for v in rgb]
    arquivos = sorted(ATLAS.rglob("*.png"))
    for arq in arquivos:
        copia = (pasta / arq.relative_to(ATLAS)).with_name(arq.stem + "-p256.png")
        with Image.open(arq) as original, Image.open(copia) as saida:
            assert original.size == saida.size and saida.getpalette() == tabela, arq
            assert saida.info.get("transparency") == 0
            rgba = original.convert("RGBA")
            alfa = rgba.getchannel("A").point(lambda a: 255 if a >= 128 else 0)
            assert saida.convert("RGBA").getchannel("A").tobytes() == alfa.tobytes(), arq
            if arq.stem == "acido":
                def quente(c):
                    r, g, b = c
                    return r >= g and r > b + 20

                pixels = rgba.getcolors(rgba.width * rgba.height)
                jogo = sum(n for n, (*rgb, a) in pixels if a >= 128 and quente(cor_jogo(rgb, cores)))
                amostra = sum(n for n, i in saida.getcolors() if i and quente(cores[i]))
                print(f"Ácido com tons quentes em --aplicar: {amostra} px. Na tabela do jogo: {jogo} px.")
                assert not jogo and not amostra
    print(f"{len(arquivos)} atlas conferidos.")


if __name__ == "__main__":
    conferir(Path(sys.argv[1]))
