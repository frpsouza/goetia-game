"""Gera a paleta comum do Laboratório sem modificar os atlas."""
import argparse
import json
from collections import Counter
from pathlib import Path

from PIL import Image, ImageColor

AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parents[1]
ATLAS = RAIZ / "assets/animations/laboratorio/atlas"
DADOS = RAIZ / "prototipos/laboratorio/dados/paleta.json"
FIXAS = ["#000000", "#ffffff", "#000000", "#d44217", "#ffb040",
         "#58d040", "#191522", "#dfe6ea", "#da3030"]


def calcular(arquivos):
    frequencia = Counter()
    for arquivo in arquivos:
        with Image.open(arquivo) as img:
            rgba = img.convert("RGBA")
            for n, (r, g, b, a) in rgba.getcolors(rgba.width * rgba.height):
                if a:
                    frequencia[r, g, b] += n
    if not frequencia:
        raise ValueError("Nenhum pixel visível nos atlas")
    amostra = Image.new("RGB", (sum(frequencia.values()), 1))
    amostra.putdata(list(frequencia.elements()))
    reduzida = amostra.quantize(256 - len(FIXAS), Image.Quantize.MEDIANCUT)
    cores = list(map(ImageColor.getrgb, FIXAS))
    for _, cor in sorted(reduzida.convert("RGB").getcolors(), reverse=True):
        if cor not in cores:
            cores.append(cor)
    # Completa eventuais médias repetidas com cores frequentes dos originais.
    for cor, _ in frequencia.most_common():
        if len(cores) == 256:
            break
        if cor not in cores:
            cores.append(cor)
    if len(cores) != 256:
        raise ValueError("Os atlas não têm cores suficientes")
    return cores


def aplicar(arquivos, cores, destino):
    destino = destino.resolve()
    if destino == ATLAS.resolve() or ATLAS.resolve() in destino.parents:
        raise ValueError("Escolha uma pasta fora dos atlas")
    tabela = Image.new("P", (1, 1))
    tabela.putpalette(bytes(v for rgb in cores for v in rgb))
    # O preto opaco pode ser associado ao índice 0 pelo quantizador.
    remapear = [2] + list(range(1, 256))
    for arquivo in arquivos:
        saida = destino / arquivo.relative_to(ATLAS)
        saida = saida.with_name(saida.stem + "-p256.png")
        saida.parent.mkdir(parents=True, exist_ok=True)
        with Image.open(arquivo) as img:
            rgba = img.convert("RGBA")
            q = rgba.convert("RGB").quantize(palette=tabela, dither=Image.Dither.NONE)

            q = Image.frombytes("P", q.size, q.tobytes().translate(bytes(remapear)))
            q.putpalette(tabela.getpalette())
            q.paste(0, mask=rgba.getchannel("A").point(lambda a: 255 if a < 128 else 0))
            q.save(saida, transparency=0)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--aplicar", type=Path, metavar="PASTA")
    args = parser.parse_args()
    arquivos = sorted(ATLAS.rglob("*.png"))
    cores = calcular(arquivos)
    if args.aplicar:
        aplicar(arquivos, cores, args.aplicar)
    dados = {
        "_fontes": f"{len(arquivos)} PNG de assets/animations/laboratorio/atlas, corte pela mediana com Pillow. Índice 0 transparente, 1 e 2 texto, 3 selo, 4 aviso, 5 veneno, 6 a 8 luzes propostas de Nigredo, Albedo e Rubedo.",
        "cores": ["#%02x%02x%02x" % cor for cor in cores],
    }
    DADOS.write_text(json.dumps(dados, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    grade = Image.new("RGBA", (16, 16))
    grade.putdata([(*cor, 255 if i else 0) for i, cor in enumerate(cores)])
    grade.resize((512, 512), Image.Resampling.NEAREST).save(AQUI / "paleta.png")
    print(f"{len(arquivos)} atlas, {len(cores)} entradas")


if __name__ == "__main__":
    main()
