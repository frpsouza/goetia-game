"""Monta os atlas das criaturas pequenas do laboratório a partir das pranchas do ChatGPT:
garrafa que cai e diabo solto (ARTE-004), corvo e larva do Sapo (ARTE-003) e Abramelin (ARTE-006), candil e djinn do fogo (ARTE-008), receptáculos e espíritos (ARTE-010).

Uso, na pasta do repositório:
    python tools/atlas-laboratorio/montar_pequenos.py

As pranchas em assets/animations/laboratorio/source/ não são alteradas.
Grava atlas/<id>.png e preview/<id>.gif e atualiza os itens no manifest.json.
"""
import json
import sys
from collections import deque
from pathlib import Path
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from montar_astarot import limpar, PASTA, MANIFESTO, HEROI_PX, MARGEM  # noqa: E402

JUNTAR = 30          # trechos a menos disto na prancha pertencem à mesma pose; a garrafa usa 80 por causa dos cacos
PAPEL = (241, 235, 221, 255)

ITENS = [
    {
        "id": "garrafa", "pedido": "ARTE-004", "nome": "Garrafa com diabo, que cai", "fonte": "garrafa.png",
        "altura": 29, "juntar": 80, "poses": ["idle", "selo-aceso", "ruptura-a", "ruptura-b"],
        "girar": [("oscila-esq", 1, 12), ("oscila-dir", 1, -12), ("tombada", 1, 90)],
        "animacoes": {
            "idle": ([0], [400], True),
            "aviso": ([1, 4, 1, 5], [140, 140, 140, 140], True),
            "queda": ([6], [100], True),
            "ruptura": ([2, 3], [120, 400], False),
        },
        "nota": ("Altura de 29 px (45%) no repouso. oscila-esq, oscila-dir e tombada são o quadro do selo aceso girado "
                 "12°, −12° e 90° pelo Claude, como pedia o pedido; a queda em si é movimento no motor. ruptura-a ainda "
                 "mostra o diabo, que sai em ruptura-b: o diabo solto é o item diabo-solto. Cacos e respingos soltos "
                 "foram mantidos no quadro."),
    },
    {
        "id": "diabo-solto", "pedido": "ARTE-004", "nome": "Diabo solto da garrafa", "fonte": "diabo-solto.png",
        "altura": 29, "poses": ["idle", "motion-a", "motion-b", "anticipation", "attack"],
        "animacoes": {
            "idle": ([0], [400], True),
            "movement": ([1, 2], [120, 120], True),
            "attack": ([3, 4, 0], [350, 250, 200], False),
        },
        "nota": ("Altura de 29 px no repouso: proposta do Claude pelo bestiário (diabo 45%); o pedido não fixava. "
                 "Fica maior que o diabo desenhado dentro da garrafa. Voo com a altura da prancha. Ataque sem a fumaça."),
    },
    {
        "id": "corvo", "pedido": "ARTE-003", "nome": "Corvo parasita do Sapo", "fonte": "corvo.png",
        "altura": 32, "poses": ["idle", "motion-a", "motion-b", "anticipation", "attack"],
        "animacoes": {
            "idle": ([0], [400], True),
            "movement": ([1, 2], [110, 110], True),
            "attack": ([3, 4], [350, 300], False),
        },
        "nota": ("Altura de 32 px (50%) no repouso, proposta do pedido. As asas de motion-b descem abaixo da linha dos pés, "
                 "e o mergulho fica com a altura da prancha; por isso a célula tem espaço abaixo da origem."),
    },
    {
        "id": "larva", "pedido": "ARTE-003", "nome": "Larva parasita do Sapo", "fonte": "larva.png",
        "altura": 19, "poses": ["idle", "motion-a", "motion-b", "anticipation", "attack"],
        "animacoes": {
            "idle": ([0], [400], True),
            "movement": ([1, 2], [160, 160], True),
            "attack": ([3, 4, 0], [350, 250, 200], False),
        },
        "nota": "Altura de 19 px (30%) no repouso, proposta do pedido. O salto mantém a elevação da prancha.",
    },
    {
        "id": "candil", "pedido": "ARTE-008", "nome": "Candil de bronze", "fonte": "candil.png",
        "altura": 20, "juntar": 60, "poses": ["selado", "aviso", "aberto"],
        "animacoes": {"selado": ([0], [400], True), "aviso": ([1, 0], [120, 120], True), "aberto": ([2], [400], True)},
        "nota": ("Altura de 20 px (30%) medida no candil selado, sem a fumaça. A fumaça ígnea do estado aberto fica no quadro, "
                 "por isso a célula é mais alta. O metal não se quebra."),
    },
    {
        "id": "djinn-fogo", "pedido": "ARTE-008", "nome": "Djinn do fogo", "fonte": "djinn-fogo.png",
        "altura": 54, "referencia": 1, "juntar": 40, "poses": ["surgindo", "idle", "anticipation", "attack", "dissipando"],
        "animacoes": {"surgindo": ([0], [300], False), "idle": ([1], [400], True), "attack": ([2, 3, 1], [300, 250, 200], False),
                      "dissipando": ([4], [300], False)},
        "nota": ("Altura de 54 px (85%) medida no repouso, não no primeiro quadro (surgindo). Flutua: a base de cada pose é a "
                 "ponta da chama, alinhada à do repouso. Ataque sem a brasa (efeito da ARTE-009)."),
    },
    {
        "id": "jarro", "pedido": "ARTE-010", "nome": "Jarro lacrado de cobre", "fonte": "jarro.png",
        "altura": 22, "juntar": 40, "poses": ["selado", "aviso", "aberto"],
        "animacoes": {"selado": ([0], [400], True), "aviso": ([1, 0], [120, 120], True), "aberto": ([2], [400], True)},
        "nota": "Altura de 22 px no jarro selado. No aberto, o lacre cede e a tampa fica solta ao lado; o metal não se quebra.",
    },
    {
        "id": "incensario", "pedido": "ARTE-010", "nome": "Incensário em forma de ave", "fonte": "incensario.png",
        "altura": 22, "juntar": 40, "poses": ["selado", "aviso", "aberto"],
        "animacoes": {"selado": ([0], [400], True), "aviso": ([1, 0], [120, 120], True), "aberto": ([2], [400], True)},
        "nota": "Altura de 22 px no selado. O aberto tem um fio curto de fumaça violeta, que fica no quadro.",
    },
    {
        "id": "tigela", "pedido": "ARTE-010", "nome": "Tigela de encantamento", "fonte": "tigela.png",
        "altura": 16, "juntar": 40, "poses": ["selado", "aviso", "partida"],
        "animacoes": {"selado": ([0], [400], True), "aviso": ([1, 0], [120, 120], True), "partida": ([2], [400], True)},
        "nota": "Altura de 16 px na tigela intacta (de boca para baixo). Na partida, os três cacos ficam no mesmo quadro.",
    },
    {
        "id": "djinn-vento", "pedido": "ARTE-010", "nome": "Djinn do vento", "fonte": "djinn-vento.png",
        "altura": 64, "referencia": 1, "juntar": 40, "poses": ["surgindo", "idle", "anticipation", "attack", "dissipando"],
        "animacoes": {"surgindo": ([0], [300], False), "idle": ([1], [400], True), "attack": ([2, 3, 1], [300, 250, 200], False),
                      "dissipando": ([4], [300], False)},
        "nota": "Altura de 64 px (100%) no repouso. Flutua: as pontas do vento ficam alinhadas como na prancha.",
    },
    {
        "id": "djinn-fumaca", "pedido": "ARTE-010", "nome": "Djinn da fumaça", "fonte": "djinn-fumaca.png",
        "altura": 48, "referencia": 1, "juntar": 40, "poses": ["surgindo", "idle", "anticipation", "attack", "dissipando"],
        "animacoes": {"surgindo": ([0], [300], False), "idle": ([1], [400], True), "attack": ([2, 3, 1], [300, 250, 200], False),
                      "dissipando": ([4], [300], False)},
        "nota": "Altura de 48 px (75%) no repouso. A cauda de fumaça muda de altura entre as poses (cerca de 7 px), como avisou o ChatGPT; o alinhamento segue a prancha.",
    },
    {
        "id": "espirito-tigela", "pedido": "ARTE-010", "nome": "Espírito da tigela", "fonte": "espirito-tigela.png",
        "altura": 42, "referencia": 1, "juntar": 40, "poses": ["surgindo", "idle", "anticipation", "attack", "dissipando"],
        "animacoes": {"surgindo": ([0], [300], False), "idle": ([1], [400], True), "attack": ([2, 3, 1], [300, 250, 200], False),
                      "dissipando": ([4], [300], False)},
        "nota": "Altura de 42 px (65%) no repouso. Surgindo e dissipando são fumaça solta, juntada ao quadro da pose.",
    },
    {
        "id": "abramelin", "pedido": "ARTE-006", "nome": "Abramelin, herói", "fonte": "abramelin.png",
        "altura": 64, "contorno": True,
        "poses": ["idle", "run-a", "run-b", "run-c", "jump", "fall", "attack", "hurt"],
        "animacoes": {
            "idle": ([0], [400], True),
            "run": ([1, 2, 3, 2], [100, 100, 100, 100], True),
            "jump": ([4], [200], True),
            "fall": ([5], [200], True),
            "attack": ([6, 0], [200, 150], False),
            "hurt": ([7, 0], [300, 150], False),
        },
        "nota": ("Altura de 64 px no repouso: é a referência de todas as escalas. Poses separadas pelo contorno, não por colunas, "
                 "porque queda e ataque se sobrepõem na prancha. Salto e queda mantêm a elevação da prancha. Ataque sem o selo "
                 "(efeito da ARTE-009)."),
    },
]


def poses_por_contorno(im, n):
    """Separa as poses por regiões ligadas do alfa; pedaços pequenos vão para a pose mais próxima."""
    w, h = im.size
    a = im.getchannel("A").load()
    rotulo = [[0] * w for _ in range(h)]
    regioes = []
    for y0 in range(h):
        for x0 in range(w):
            if not a[x0, y0] or rotulo[y0][x0]:
                continue
            idx = len(regioes) + 1
            rotulo[y0][x0] = idx
            fila, px = deque([(x0, y0)]), []
            while fila:
                x, y = fila.popleft(); px.append((x, y))
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < w and 0 <= ny < h and a[nx, ny] and not rotulo[ny][nx]:
                        rotulo[ny][nx] = idx; fila.append((nx, ny))
            xs = [p[0] for p in px]; ys = [p[1] for p in px]
            regioes.append({"px": px, "bbox": (min(xs), min(ys), max(xs) + 1, max(ys) + 1), "n": len(px)})
    grandes = sorted([r for r in regioes if r["n"] > 3000], key=lambda r: r["bbox"][0])
    if len(grandes) != n:
        raise SystemExit(f"Esperava {n} poses e achei {len(grandes)} regiões grandes")
    grupos = [[g] for g in grandes]
    for r in regioes:
        if r["n"] > 3000:
            continue
        cx = (r["bbox"][0] + r["bbox"][2]) / 2
        i = min(range(n), key=lambda k: abs(cx - (grandes[k]["bbox"][0] + grandes[k]["bbox"][2]) / 2))
        grupos[i].append(r)
    cortes = []
    for g in grupos:
        x0 = min(r["bbox"][0] for r in g); y0 = min(r["bbox"][1] for r in g)
        x1 = max(r["bbox"][2] for r in g); y1 = max(r["bbox"][3] for r in g)
        pose = Image.new("RGBA", (x1 - x0, y1 - y0), (0, 0, 0, 0))
        src, dst = im.load(), pose.load()
        for r in g:
            for x, y in r["px"]:
                dst[x - x0, y - y0] = src[x, y]
        cortes.append((pose, y1))
    return cortes


def poses_da_prancha(im, n, juntar=JUNTAR):
    a = im.getchannel("A").load()
    w, h = im.size
    cheia = [any(a[x, y] for y in range(0, h, 2)) for x in range(w)]
    trechos, ini = [], None
    for x, c in enumerate(cheia + [False]):
        if c and ini is None:
            ini = x
        elif not c and ini is not None:
            trechos.append([ini, x]); ini = None
    juntos = []
    for t in trechos:
        if juntos and t[0] - juntos[-1][1] < juntar:
            juntos[-1][1] = t[1]
        else:
            juntos.append(t)
    juntos = [t for t in juntos if t[1] - t[0] > 20]
    if len(juntos) != n:
        raise SystemExit(f"Esperava {n} poses e achei {len(juntos)}: {juntos}")
    return juntos


def montar(cfg):
    fonte = limpar(Image.open(PASTA / "source" / cfg["fonte"]).convert("RGBA"))
    cortes = []
    if cfg.get("contorno"):
        cortes = poses_por_contorno(fonte, len(cfg["poses"]))
    else:
        n = len(cfg["poses"])
        trechos = poses_da_prancha(fonte, n + cfg.get("descartar", 0), cfg.get("juntar", JUNTAR))[:n]
        for x0, x1 in trechos:
            faixa = fonte.crop((x0, 0, x1, fonte.height))
            bx0, by0, bx1, by1 = faixa.getbbox()
            cortes.append((faixa.crop((bx0, by0, bx1, by1)), by1))
    ref = cfg.get("referencia", 0)                      # pose que dá a altura e o chão (o repouso)
    chao = cortes[ref][1]
    escala = cfg["altura"] / cortes[ref][0].height
    nomes = list(cfg["poses"])
    for nome, base_idx, graus in cfg.get("girar", []):
        p, _ = cortes[base_idx]
        g = p.rotate(graus, resample=Image.BICUBIC, expand=True)
        g = limpar(g); g = g.crop(g.getbbox())
        cortes.append((g, chao)); nomes.append(nome)

    reduzidas = []
    for p, base in cortes:
        tam = (max(1, round(p.width * escala)), max(1, round(p.height * escala)))
        q = limpar(p.resize(tam, Image.LANCZOS))
        q = q.crop(q.getbbox())
        elev = 0 if cfg.get("sem_elevacao") else round((chao - base) * escala)  # >0 no ar; <0 abaixo dos pés
        reduzidas.append((q, q.width / 2, elev))

    esq = max(round(ax) for q, ax, _ in reduzidas)
    dir_ = max(q.width - round(ax) for q, ax, _ in reduzidas)
    acima = max(q.height + e for q, _, e in reduzidas)
    abaixo = max(0, max(-e for _, _, e in reduzidas))
    fw, fh = esq + dir_ + 2 * MARGEM, acima + abaixo + 2 * MARGEM
    ox, oy = MARGEM + esq, MARGEM + acima

    atlas = Image.new("RGBA", (fw * len(reduzidas), fh), (0, 0, 0, 0))
    medidas = []
    for i, (q, ax, elev) in enumerate(reduzidas):
        atlas.alpha_composite(q, (i * fw + ox - round(ax), oy - elev - q.height))
        medidas.append({"pose": nomes[i], "w": q.width, "h": q.height, "elevacaoPx": elev})
    (PASTA / "atlas").mkdir(exist_ok=True)
    atlas.save(PASTA / "atlas" / f"{cfg['id']}.png", optimize=True)

    zoom = 4
    quadros, tempos = [], []
    for nome, (fr, ms, _) in cfg["animacoes"].items():
        repete = 3 if (len(fr) <= 2 and nome in ("movement", "aviso")) or nome == "run" else 1
        for _ in range(repete):
            for f, d in zip(fr, ms):
                c = Image.new("RGBA", (fw, fh), PAPEL)
                c.alpha_composite(atlas.crop((f * fw, 0, (f + 1) * fw, fh)))
                quadros.append(c.convert("RGB").resize((fw * zoom, fh * zoom), Image.NEAREST))
                tempos.append(max(d, 60) if len(fr) > 1 else 500)
    (PASTA / "preview").mkdir(exist_ok=True)
    quadros[0].save(PASTA / "preview" / f"{cfg['id']}.gif", save_all=True, append_images=quadros[1:],
                    duration=tempos, loop=0, optimize=True)

    return {
        "id": cfg["id"],
        "name": cfg["nome"],
        "referenceHeroPx": HEROI_PX,
        "proposedIdleHeightPx": cfg["altura"],
        "frameWidth": fw,
        "frameHeight": fh,
        "origin": {"x": ox, "y": oy},
        "facing": "left",
        "frames": nomes,
        "animations": {k: {"frames": f, "durationsMs": d, "loop": l} for k, (f, d, l) in cfg["animacoes"].items()},
        "poseSizesPx": medidas,
        "note": f"{cfg['pedido']}. {cfg['nota']} Eixo horizontal no centro de cada pose. Sem hitboxes; não testado em motor.",
        "atlas": f"atlas/{cfg['id']}.png",
        "preview": f"preview/{cfg['id']}.gif",
        "sourceSheet": f"source/{cfg['fonte']}",
    }, escala


def main():
    man = json.loads(MANIFESTO.read_text(encoding="utf-8"))
    novos = []
    for cfg in ITENS:
        item, escala = montar(cfg)
        novos.append(item)
        print(f"{item['id']}: escala {escala:.4f}; {len(item['frames'])} células de {item['frameWidth']} × {item['frameHeight']}; "
              f"origem ({item['origin']['x']}, {item['origin']['y']})")
        for m in item["poseSizesPx"]:
            print(f"   {m['pose']:13s} {m['w']} × {m['h']}  elevação {m['elevacaoPx']}")
    ids = {i["id"] for i in novos}
    man["items"] = [i for i in man["items"] if i.get("id") not in ids] + novos
    MANIFESTO.write_text(json.dumps(man, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    main()
