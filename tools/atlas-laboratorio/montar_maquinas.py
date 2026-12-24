"""Monta os atlas das máquinas do laboratório a partir das pranchas do ChatGPT (ARTE-011 e ARTE-012):
alambique, atanor, prensa, caldeirão, fole, cadinho e tanque de larvas.

Uso, na pasta do repositório:
    python tools/atlas-laboratorio/montar_maquinas.py

As pranchas em assets/animations/laboratorio/source/ não são alteradas.
Grava atlas/<id>.png e preview/<id>.gif e atualiza os itens no manifest.json.
As alturas seguem a referência de 64 px do herói; o protótipo de 320 × 240 reduz tudo à metade.
"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from montar_astarot import MANIFESTO  # noqa: E402
from montar_pequenos import montar  # noqa: E402

ITENS = [
    {
        "id": "alambique", "pedido": "ARTE-011", "nome": "Alambique de cobre (gás tóxico)", "fonte": "alambique.png",
        "altura": 80, "poses": ["repouso", "aviso-a", "aviso-b", "efeito", "recarga"],
        "animacoes": {"repouso": ([0], [400], True), "aviso": ([1, 2], [120, 120], True),
                      "efeito": ([3], [400], True), "recarga": ([4], [400], True)},
        "nota": "Altura de 80 px no repouso. O gás é efeito do motor, fora do quadro.",
    },
    {
        "id": "atanor", "pedido": "ARTE-011", "nome": "Atanor (forno que lança fogo)", "fonte": "atanor.png",
        "altura": 96, "poses": ["repouso", "aviso-a", "aviso-b", "efeito", "recarga"],
        "animacoes": {"repouso": ([0], [400], True), "aviso": ([1, 2], [120, 120], True),
                      "efeito": ([3], [400], True), "recarga": ([4], [400], True)},
        "nota": "Altura de 96 px no repouso. A porta da fornalha abre no aviso; a labareda é efeito do motor.",
    },
    {
        "id": "prensa", "pedido": "ARTE-011", "nome": "Prensa de rosca (desce do teto)", "fonte": "prensa.png",
        "altura": 64, "descartar": 1, "sem_elevacao": True, "poses": ["alto", "aviso", "embaixo", "sobe"],
        "animacoes": {"alto": ([0], [400], True), "aviso": ([1, 0], [120, 120], True),
                      "embaixo": ([2], [400], True), "sobe": ([3], [400], True)},
        "nota": ("Altura de 64 px na pose alta, com a rosca. As poses ficam alinhadas pela base da cabeça: a descida é "
                 "movimento no motor. O eixo de rosca separado, à direita da prancha, ficou de fora deste atlas."),
    },
    {
        "id": "caldeirao", "pedido": "ARTE-012", "nome": "Caldeirão que transborda", "fonte": "caldeirao.png",
        "altura": 64, "poses": ["repouso", "aviso", "efeito", "recarga"],
        "animacoes": {"repouso": ([0], [400], True), "aviso": ([1, 0], [140, 140], True),
                      "efeito": ([2], [400], True), "recarga": ([3], [400], True)},
        "nota": "Altura de 64 px no repouso. A espuma do aviso e o transbordo ficam no quadro.",
    },
    {
        "id": "fole", "pedido": "ARTE-012", "nome": "Fole que sopra o herói", "fonte": "fole.png",
        "altura": 26, "poses": ["repouso", "aviso-a", "aviso-b", "efeito"],
        "animacoes": {"repouso": ([0], [400], True), "aviso": ([1, 2], [140, 140], True), "efeito": ([3], [400], True)},
        "nota": "Altura de 26 px no repouso (cerca de 96 px de comprimento). O bico aponta para a esquerda; o sopro é efeito do motor.",
    },
    {
        "id": "cadinho", "pedido": "ARTE-012", "nome": "Cadinho suspenso que derrama metal", "fonte": "cadinho.png",
        "altura": 80, "sem_elevacao": True, "poses": ["repouso", "aviso", "efeito"],
        "animacoes": {"repouso": ([0], [400], True), "aviso": ([1, 0], [140, 140], True), "efeito": ([2], [400], True)},
        "nota": ("Altura de 80 px no repouso, com a corrente (cerca de 40 px só o cadinho). No efeito o cadinho tomba e "
                 "o fio de metal fica no quadro; as poses ficam alinhadas pela base."),
    },
    {
        "id": "tanque-larvas", "pedido": "ARTE-012", "nome": "Tanque de larvas", "fonte": "tanque-larvas.png",
        "altura": 72, "poses": ["repouso", "aviso", "efeito", "quebrado"],
        "animacoes": {"repouso": ([0], [400], True), "aviso": ([1, 0], [140, 140], True),
                      "efeito": ([2], [400], True), "quebrado": ([3], [400], True)},
        "nota": "Altura de 72 px no repouso. A tampa aberta do efeito sobe acima da célula de repouso.",
    },
]


def main():
    man = json.loads(MANIFESTO.read_text(encoding="utf-8"))
    novos = []
    for cfg in ITENS:
        item, escala = montar(cfg)
        novos.append(item)
        print(f"{item['id']}: escala {escala:.4f}; {len(item['frames'])} células de {item['frameWidth']} × {item['frameHeight']}")
        for m in item["poseSizesPx"]:
            print(f"   {m['pose']:10s} {m['w']} × {m['h']}  elevação {m['elevacaoPx']}")
    ids = {i["id"] for i in novos}
    man["items"] = [i for i in man["items"] if i.get("id") not in ids] + novos
    MANIFESTO.write_text(json.dumps(man, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    main()
