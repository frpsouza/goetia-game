"""Gera assets/posters/laboratorio-telas.html, o esboço de cada tela do Laboratório,
a partir de docs/levels/laboratorio-layout-v1.json.

Uso, na pasta do repositório:
    python tools/telas-laboratorio/gerar.py            # grava a página
    python tools/telas-laboratorio/gerar.py --checar   # só diz se a página está em dia
"""
import json, sys, html
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
SRC = RAIZ / "docs" / "levels" / "laboratorio-layout-v1.json"
OUT = RAIZ / "assets" / "posters" / "laboratorio-telas.html"
CHECAR = "--checar" in sys.argv[1:]
data = json.loads(SRC.read_text(encoding="utf-8"))
rooms = {r["id"]: r for r in data["rooms"]}
route = data["route"]
COLS = "ABCDEFG"
INK = "#2A2119"
PAPER = "#F1EBDD"

# ---------- conexões ----------
edges = {}  # frozenset -> tipo
for a, b in zip(route, route[1:]):
    edges[frozenset((a, b))] = "rota"
for a, b in data["optionalEdges"]:
    edges[frozenset((a, b))] = "opcional"
gates = {}
for k, v in data["gates"].items():
    a, b = k.split(":")
    gates[frozenset((a, b))] = v
ARENA = {frozenset(("F5", "G5")), frozenset(("F3", "G3")), frozenset(("F1", "G1"))}
VX = {frozenset(("A3", "A4")): 20, frozenset(("A4", "A5")): 55, frozenset(("G5", "G4")): 90,
      frozenset(("B4", "B3")): 52, frozenset(("G3", "G2")): 90, frozenset(("D2", "D1")): 90}
SHORT_GATE = {"M1 ativada": "abre com Albedo", "Sapo vencido": "abre após o Sapo",
              "Bael vencido": "abre após Bael", "M2 e anel": "exige o anel",
              "arena Sapo": "portão da arena", "arena Bael": "portão da arena",
              "arena Astarot": "portão da arena", "Astarot vencido": "saída após Astarot"}

def neighbor(rid, side):
    c, r = COLS.index(rid[0]), int(rid[1:])
    dc, dr = {"L": (-1, 0), "R": (1, 0), "U": (0, -1), "D": (0, 1)}[side]
    c, r = c + dc, r + dr
    if 0 <= c < 7 and 1 <= r <= 5:
        return f"{COLS[c]}{r}"
    return None

def edge_ys(rid, side):
    ys = []
    for x0, x1, y in rooms[rid]["platforms"]:
        if (side == "L" and x0 <= 3) or (side == "R" and x1 >= 97):
            ys.append(y)
    return ys

def opening_y(rid, nid, side):
    mine = edge_ys(rid, side)
    theirs = edge_ys(nid, "R" if side == "L" else "L")
    best = None
    for a in mine:
        for b in theirs:
            if best is None or abs(a - b) < abs(best[0] - best[1]):
                best = (a, b)
    if best:
        return best[0]
    return max(mine) if mine else 91

# ---------- desenho ----------
W, H = 160, 90
sx = lambda x: round(x * W / 100, 2)
sy = lambda y: round(y * H / 100, 2)
STAGE_BG = {"n": "#DCD4C7", "a": "#F8F5EE", "r": "#F2E1D6"}
STAGE_NAME = {"n": "Nigredo", "a": "Albedo", "r": "Rubedo"}
KIND = {
    "diabo": ("#8E2A2A", "circle"), "fogo": ("#C8641E", "circle"), "vento": ("#2F7F86", "circle"),
    "fumaca": ("#6E6A66", "circle"), "tigela": ("#5B3C8C", "circle"), "homunculo": ("#9A4E7A", "circle"),
    "veneno": ("#3F7D2C", "drop"), "volatil": ("#3F7D2C", "cloud"), "boss": ("#5B3C8C", "boss"),
    "item": ("#B08410", "diamond"), "lift": ("#2D5C9A", "square"), "checkpoint": ("#2F7F86", "flag"),
    "maquina": ("#7A4A22", "machine"), "arena": ("#5B3C8C", "none"), "entrada": (INK, "door"),
}
LEG = {
    "diabo": "garrafa de diabo", "fogo": "djinn do fogo", "vento": "djinn do vento", "fumaca": "djinn da fumaça",
    "tigela": "espírito da tigela", "homunculo": "homúnculo", "veneno": "poça tóxica", "volatil": "nuvem tóxica",
    "boss": "chefe", "item": "recompensa", "lift": "escada, elevador ou válvula", "checkpoint": "ponto de retorno",
    "maquina": "máquina de destilação", "entrada": "entrada",
}

def shape(kind, x, y, size=1.0):
    col, sh = KIND[kind]
    s = 2.6 * size
    if sh == "circle":
        return f'<circle cx="{x}" cy="{y}" r="{s}" fill="{col}" stroke="{INK}" stroke-width="0.5"></circle>'
    if sh == "boss":
        return (f'<circle cx="{x}" cy="{y-4*size}" r="{7*size}" fill="{col}" fill-opacity="0.25" stroke="{col}" stroke-width="0.8" stroke-dasharray="1.5 1"></circle>'
                f'<circle cx="{x}" cy="{y-4*size}" r="{3.4*size}" fill="{col}" stroke="{INK}" stroke-width="0.5"></circle>')
    if sh == "diamond":
        return f'<path d="M{x} {y-s} L{x+s} {y} L{x} {y+s} L{x-s} {y} Z" fill="{col}" stroke="{INK}" stroke-width="0.5"></path>'
    if sh == "square":
        return f'<rect x="{x-s*0.9}" y="{y-s*0.9}" width="{s*1.8}" height="{s*1.8}" fill="{col}" stroke="{INK}" stroke-width="0.5"></rect>'
    if sh == "flag":
        return (f'<line x1="{x-s*0.6}" y1="{y+s}" x2="{x-s*0.6}" y2="{y-s*1.2}" stroke="{INK}" stroke-width="0.6"></line>'
                f'<path d="M{x-s*0.6} {y-s*1.2} L{x+s*1.1} {y-s*0.6} L{x-s*0.6} {y} Z" fill="{col}" stroke="{INK}" stroke-width="0.4"></path>')
    if sh == "drop":
        return f'<path d="M{x} {y-s*1.2} C{x+s*1.2} {y} {x+s} {y+s} {x} {y+s} C{x-s} {y+s} {x-s*1.2} {y} {x} {y-s*1.2} Z" fill="{col}" stroke="{INK}" stroke-width="0.5"></path>'
    if sh == "cloud":
        return (f'<ellipse cx="{x}" cy="{y}" rx="{s*1.7}" ry="{s*0.9}" fill="{col}" fill-opacity="0.45" stroke="{col}" stroke-width="0.6" stroke-dasharray="1 0.8"></ellipse>')
    if sh == "machine":
        return (f'<rect x="{x-s*1.3}" y="{y-s*2.4}" width="{s*2.6}" height="{s*2.4}" rx="0.8" fill="{col}" stroke="{INK}" stroke-width="0.5"></rect>'
                f'<circle cx="{x}" cy="{y-s*3.1}" r="{s*0.8}" fill="none" stroke="{col}" stroke-width="0.7"></circle>')
    if sh == "door":
        return f'<path d="M{x-s} {y+s} L{x-s} {y-s*1.4} Q{x} {y-s*2.6} {x+s} {y-s*1.4} L{x+s} {y+s}" fill="none" stroke="{INK}" stroke-width="0.8"></path>'
    return ""

def room_svg(rid):
    r = rooms[rid]
    out = [f'<svg viewBox="0 0 {W} {H}" role="img" aria-label="Esboço da tela {rid}, {html.escape(r["title"])}" style="display: block">',
           f'<rect x="0" y="0" width="{W}" height="{H}" fill="{STAGE_BG[r["stage"]]}"></rect>']
    # torre (coluna D): pilares de fundo
    if rid.startswith("D"):
        out.append(f'<rect x="{sx(42)}" y="0" width="{sx(16)}" height="{H}" fill="{INK}" fill-opacity="0.06"></rect>')
        out.append(f'<line x1="{sx(42)}" y1="0" x2="{sx(42)}" y2="{H}" stroke="{INK}" stroke-opacity="0.25" stroke-width="0.4" stroke-dasharray="2 1.5"></line>')
        out.append(f'<line x1="{sx(58)}" y1="0" x2="{sx(58)}" y2="{H}" stroke="{INK}" stroke-opacity="0.25" stroke-width="0.4" stroke-dasharray="2 1.5"></line>')
    # mezanino do 1º andar sobre o térreo
    if rid in ("E3", "F3", "G3"):
        out.append(f'<rect x="0" y="{sy(55)+2.4}" width="{W}" height="{H-sy(55)-2.4}" fill="{INK}" fill-opacity="0.08"></rect>')
        out.append(f'<text x="{W/2}" y="{sy(80)}" text-anchor="middle" font-size="3.6" fill="{INK}" fill-opacity="0.55" font-style="italic">térreo (sem acesso daqui)</text>')
    # piso inferior: poço onde não há chão
    floor = [p for p in r["platforms"] if p[2] >= 88]
    if floor:
        out.append(f'<rect x="0" y="{sy(91)}" width="{W}" height="{H-sy(91)}" fill="{INK}" fill-opacity="0.55"></rect>')
    for x0, x1, y in r["platforms"]:
        if y >= 88:
            out.append(f'<rect x="{sx(x0)}" y="{sy(y)}" width="{sx(x1)-sx(x0)}" height="{H-sy(y)}" fill="#9C8A70" stroke="{INK}" stroke-width="0.6"></rect>')
            # juntas de pedra
            for gx in range(int(x0) + 6, int(x1), 9):
                out.append(f'<line x1="{sx(gx)}" y1="{sy(y)}" x2="{sx(gx)}" y2="{H}" stroke="{INK}" stroke-opacity="0.35" stroke-width="0.35"></line>')
        else:
            out.append(f'<rect x="{sx(x0)}" y="{sy(y)}" width="{sx(x1)-sx(x0)}" height="2.4" fill="#B7A07A" stroke="{INK}" stroke-width="0.6"></rect>')
            for px in (x0 + 2, x1 - 2):
                out.append(f'<line x1="{sx(px)}" y1="{sy(y)+2.4}" x2="{sx(px)-1.2}" y2="{sy(y)+6}" stroke="{INK}" stroke-width="0.5"></line>')
    # paredes com aberturas
    wall = []
    labels = []
    for side in "LRUD":
        nid = neighbor(rid, side)
        key = frozenset((rid, nid)) if nid else None
        kind = edges.get(key) if key else None
        if rid == "A3" and side == "L":
            kind = "entrada"
        if rid == "G1" and side == "R":
            kind = "saida"
        if side in "LR":
            xw = 0.6 if side == "L" else W - 0.6
            if kind and key in ARENA:
                out.append(f'<line x1="{xw}" y1="0" x2="{xw}" y2="{H}" stroke="#5B3C8C" stroke-width="0.8" stroke-dasharray="2.5 1.8"></line>')
                labels.append((xw, 6, side, "arena contínua", "#5B3C8C"))
                continue
            if kind:
                if kind == "entrada":
                    oy = 91
                elif kind == "saida":
                    oy = 91
                else:
                    oy = opening_y(rid, nid, side)
                top = max(0, sy(oy) - 20)
                wall.append(f'<line x1="{xw}" y1="0" x2="{xw}" y2="{top}" stroke="{INK}" stroke-width="1.6"></line>')
                if sy(oy) < H - 1:
                    wall.append(f'<line x1="{xw}" y1="{sy(oy)}" x2="{xw}" y2="{H}" stroke="{INK}" stroke-width="1.6"></line>')
                g = gates.get(key) if key else None
                if kind == "saida":
                    g = data["gates"]["G1:EXIT"]
                arrow_x = 4 if side == "L" else W - 4
                tip = -1 if side == "L" else 1
                out.append(f'<path d="M{arrow_x-2.2*tip} {sy(oy)-8} L{arrow_x+1.8*tip} {sy(oy)-8}" stroke="{INK}" stroke-width="0.7" marker-end="url(#seta)"></path>')
                if g:
                    wall.append(f'<line x1="{xw}" y1="{top}" x2="{xw}" y2="{sy(oy)}" stroke="#B4532A" stroke-width="1.1" stroke-dasharray="1.2 1"></line>')
                    labels.append((xw, top + 3.5, side, SHORT_GATE.get(g, g), "#B4532A"))
                if kind == "entrada":
                    labels.append((xw, top + 3.5, side, "entrada externa", INK))
                if kind == "opcional":
                    labels.append((xw, top + 3.5, side, "desvio opcional", "#2D5C9A"))
            else:
                wall.append(f'<line x1="{xw}" y1="0" x2="{xw}" y2="{H}" stroke="{INK}" stroke-width="1.6"></line>')
        else:
            yw = 0.6 if side == "U" else H - 0.6
            if kind:
                cx = sx(VX.get(key, 50))
                wall.append(f'<line x1="0" y1="{yw}" x2="{cx-9}" y2="{yw}" stroke="{INK}" stroke-width="1.6"></line>')
                wall.append(f'<line x1="{cx+9}" y1="{yw}" x2="{W}" y2="{yw}" stroke="{INK}" stroke-width="1.6"></line>')
                ay = 5 if side == "U" else H - 5
                tip = -1 if side == "U" else 1
                out.append(f'<path d="M{cx} {ay-2.4*tip} L{cx} {ay+1.6*tip}" stroke="{INK}" stroke-width="0.7" marker-end="url(#seta)"></path>')
                g = gates.get(key)
                if g:
                    wall.append(f'<line x1="{cx-9}" y1="{yw}" x2="{cx+9}" y2="{yw}" stroke="#B4532A" stroke-width="1.1" stroke-dasharray="1.2 1"></line>')
                    tx = cx - 11 if cx > W / 2 else cx + 11
                    anchor = "end" if cx > W / 2 else "start"
                    ty = 4.2 if side == "U" else H - 2.2
                    labels.append((tx, ty, anchor, SHORT_GATE.get(g, g), "#B4532A"))
            else:
                wall.append(f'<line x1="0" y1="{yw}" x2="{W}" y2="{yw}" stroke="{INK}" stroke-width="1.6"></line>')
    out.extend(wall)
    # marcadores
    for m in r["markers"]:
        k = m["kind"]
        if k == "arena":
            continue
        x, y = sx(m["x"]), sy(m["y"])
        size = 1.0
        yy = y - 3.2
        if k == "boss":
            yy = y - 4
            size = 1.4
        if k in ("veneno",):
            yy = y - 2.4
        out.append(shape(k, x, yy, size))
        ty = yy - (16 if k == "boss" else 4.6) if k != "maquina" else yy - 10.5
        out.append(f'<text x="{x}" y="{ty}" text-anchor="middle" font-size="4.6" font-weight="700" fill="{INK}" paint-order="stroke" stroke="{PAPER}" stroke-width="1.2">{m["id"]}</text>')
    for x, y, side, text, col in labels:
        if side in ("L", "R"):
            anchor = "start" if side == "L" else "end"
            x = x + 2.4 if side == "L" else x - 2.4
        else:
            anchor = side
        out.append(f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-size="4.3" font-weight="600" fill="{col}" paint-order="stroke" stroke="{PAPER}" stroke-width="1.2">{html.escape(text)}</text>')
    out.append('</svg>')
    return "".join(out)

DEFS = (f'<svg width="0" height="0" aria-hidden="true" style="position: absolute"><defs>'
        f'<marker id="seta" viewBox="0 0 6 6" refX="3" refY="3" markerWidth="4" markerHeight="4" orient="auto">'
        f'<path d="M0 0 L6 3 L0 6 Z" fill="{INK}"></path></marker></defs></svg>')


FLOOR_OF_ROW = {1: "3º andar", 2: "2º andar", 3: "Térreo e 1º andar", 4: "Subsolo 1", 5: "Subsolo 2"}
ROW_INTRO = {
    1: "Câmara de invocação. Chega-se pelo elevador da torre (D2 → D1, só com o anel). Astarot ocupa F1 e G1 como uma arena só.",
    2: "Metalurgia e Rubedo. Sobe-se de G3 depois de Bael e anda-se para oeste até a máquina em D2; C2 é desvio opcional.",
    3: "Faixa dupla: térreo a oeste (A3–D3) e mezanino do 1º andar a leste (E3–G3). A entrada A3 não se liga a B3; o retorno chega por B3.",
    4: "Condensação e Albedo. Percorrido de leste para oeste, de G4 a B4, depois do Sapo. A3 → A4 → A5 é só a descida inicial.",
    5: "Depósito e Nigredo. Primeira travessia, de oeste para leste, até a arena do Sapo em F5–G5.",
}
E = html.escape


def card(rid):
    if rid not in rooms:
        return (f'<article class="tela vazia"><h3>{rid} · sem tela</h3>'
                f'<div class="vazio">Exterior ou recorte da fachada</div></article>')
    r = rooms[rid]
    step = route.index(rid) + 1 if rid in route else None
    badge = f"passo {step} de {len(route)}" if step else "desvio opcional"
    floor = r.get("floor") or FLOOR_OF_ROW[int(rid[1:])]
    items = "".join(f'<li><b>{m["id"]}</b> {E(m["name"])}: {E(m["behavior"])}</li>' for m in r["markers"])
    return (f'<article class="tela" id="{rid}"><header><h3>{rid} · {E(r["title"])}</h3><span class="passo">{badge}</span></header>'
            f'<p class="desc">{E(r["desc"])} · {E(floor)} · {STAGE_NAME[r["stage"]]}</p>'
            f'<div class="quadro">{room_svg(rid)}</div><ul>{items}</ul></article>')


def legend_item(kind):
    big = kind in ("boss", "maquina")
    return (f'<li><svg viewBox="0 0 16 16" width="26" height="26" aria-hidden="true">'
            f'{shape(kind, 8, 12 if big else 9, 0.85 if kind == "boss" else 1.4)}</svg>{LEG[kind]}</li>')


def minimap():
    out = []
    for row in range(1, 6):
        for c in COLS:
            rid = f"{c}{row}"
            if rid in rooms:
                r = rooms[rid]
                step = route.index(rid) + 1 if rid in route else "opc."
                out.append(f'<a class="mini" href="#{rid}" style="background:{STAGE_BG[r["stage"]]}">'
                           f'<span><b>{rid}</b><i>{step}</i></span>{E(r["title"])}</a>')
            else:
                out.append('<span class="mini fora" aria-hidden="true"></span>')
    return "".join(out)


CSS = f"""
@font-face{{font-family:Alegreya;font-weight:400;src:url(fonts/alegreya-latin-400-normal.woff2)}}
@font-face{{font-family:Alegreya;font-weight:700;src:url(fonts/alegreya-latin-700-normal.woff2)}}
@font-face{{font-family:"Alegreya SC";font-weight:800;src:url(fonts/alegreya-sc-latin-800-normal.woff2)}}
*{{box-sizing:border-box}}
body{{margin:0;background:{PAPER};color:{INK};font:400 17px/1.5 Alegreya,Georgia,serif}}
main{{max-width:1680px;margin:0 auto;padding:32px 20px 64px}}
h1,h2{{font-family:"Alegreya SC",Georgia,serif;font-weight:800;line-height:1.05;margin:0}}
h1{{font-size:clamp(32px,5vw,56px)}}
h2{{font-size:clamp(26px,3.4vw,38px)}}
a{{color:#7A4A22}}a:hover{{color:{INK}}}
.intro{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,560px),1fr));gap:32px;margin:20px 0 48px}}
.intro p{{margin:0 0 14px;color:#4A3E31}}
.legenda{{list-style:none;padding:0;margin:8px 0 18px;display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px 18px}}
.legenda li{{display:flex;align-items:center;gap:8px}}
.linhas{{display:flex;flex-direction:column;gap:6px;font-size:16px}}
.linhas div{{display:flex;align-items:center;gap:10px}}
.planta{{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}}
.mini{{display:flex;flex-direction:column;gap:2px;min-height:72px;padding:8px;border:1.5px solid {INK};color:{INK};text-decoration:none;font-size:14px;line-height:1.25}}
.mini span{{display:flex;justify-content:space-between}}
.mini i{{font-style:normal;color:#6B4A1E;font-weight:700}}
.mini:hover,.mini:focus-visible{{outline:3px solid #7A4A22;outline-offset:1px}}
.fora{{border-style:dashed;border-color:#A89880;background:repeating-linear-gradient(45deg,transparent 0 8px,rgba(42,33,25,.07) 8px 9px)}}
.rotulo{{font-size:13px;text-transform:uppercase;letter-spacing:.08em;color:#6B4A1E;font-weight:700;margin:0 0 8px}}
section.linha{{margin-top:56px}}
section.linha > p{{margin:8px 0 22px;color:#4A3E31;max-width:900px}}
.telas{{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,360px),1fr));gap:28px}}
.tela header{{display:flex;justify-content:space-between;align-items:baseline;gap:12px}}
.tela h3{{margin:0;font-size:24px;line-height:1.15}}
.passo{{font-size:13px;font-weight:700;color:#6B4A1E;text-transform:uppercase;letter-spacing:.05em;white-space:nowrap}}
.desc{{margin:4px 0 10px;color:#5A4D3E;font-size:15px}}
.quadro{{border:1px solid {INK};box-shadow:3px 3px 0 rgba(42,33,25,.18)}}
.quadro svg{{display:block;width:100%;height:auto}}
.tela ul{{margin:10px 0 0;padding-left:18px;font-size:15px;line-height:1.45;color:#4A3E31}}
.tela li+li{{margin-top:5px}}
.tela li b{{color:{INK}}}
.vazia{{display:none}}
.vazio{{aspect-ratio:16/9;margin-top:10px;border:1.5px dashed #A89880;display:flex;align-items:center;justify-content:center;font-style:italic;color:#6B5E4E;background:repeating-linear-gradient(45deg,transparent 0 10px,rgba(42,33,25,.07) 10px 11px)}}
@media (max-width:700px){{.planta{{gap:3px}}.mini{{min-height:44px;padding:4px;font-size:0}}.mini b,.mini i{{font-size:11px}}}}
"""


def pagina():
    kinds = ["boss", "diabo", "fogo", "vento", "fumaca", "tigela", "homunculo", "veneno", "volatil",
             "item", "lift", "checkpoint", "maquina", "entrada"]
    estagios = "".join(f'<div><span style="width:22px;height:16px;background:{STAGE_BG[s]};border:1px solid {INK}"></span>{STAGE_NAME[s]}</div>' for s in "nar")
    linhas = []
    for row in range(1, 6):
        linhas.append(f'<section class="linha" aria-labelledby="linha{row}"><h2 id="linha{row}">Linha {row} · {FLOOR_OF_ROW[row]}</h2>'
                      f'<p>{ROW_INTRO[row]}</p><div class="telas">{"".join(card(f"{c}{row}") for c in COLS)}</div></section>')
    return f"""<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<!-- Página gerada por tools/telas-laboratorio/gerar.py a partir de docs/levels/{SRC.name}. Não edite à mão. -->
<title>Laboratório dos Espíritos Aprisionados: esboço das telas</title>
<style>{CSS}</style>
</head>
<body>
{DEFS}
<main>
<p class="rotulo"><a href="index.html">Infográfico</a> · <a href="laboratorio.html">Mapa navegável</a> · Esboço das telas</p>
<h1>Laboratório dos Espíritos Aprisionados: esboço das telas</h1>
<div class="intro">
<div>
<p>Cada tela da planta 7 × 5 (v{E(data["version"])}), desenhada a partir de <a href="../../docs/levels/{SRC.name}">{SRC.name}</a>: plataformas, passagens, portões, inimigos e itens nas posições dadas em porcentagem. É um esboço de level design: alturas de salto, escala dos chefes e colisões ainda não estão definidas.</p>
<p>Rota: desce pela ala oeste (A3 → A5), atravessa o subsolo 2 até o Sapo, volta pelo subsolo 1 ativando o Albedo, sobe por B3 ao mezanino e a Bael, segue pelo 2º andar até o Rubedo e termina com Astarot no 3º andar.</p>
<p>A planta não diz em que altura ficam as passagens. Aqui, as laterais estão na altura das plataformas que tocam a borda nas duas telas; as do piso e do teto, junto da escada ou do elevador.</p>
<ul class="legenda">{"".join(legend_item(k) for k in kinds)}</ul>
<div class="linhas">
<div><svg width="40" height="12" aria-hidden="true"><line x1="0" y1="6" x2="40" y2="6" stroke="{INK}" stroke-width="4"></line></svg>parede, sem passagem</div>
<div><svg width="40" height="12" aria-hidden="true"><line x1="0" y1="6" x2="40" y2="6" stroke="#B4532A" stroke-width="3" stroke-dasharray="4 3"></line></svg>portão ou lacre, com a condição escrita ao lado</div>
<div><svg width="40" height="12" aria-hidden="true"><line x1="0" y1="6" x2="40" y2="6" stroke="#5B3C8C" stroke-width="2" stroke-dasharray="6 4"></line></svg>arena contínua de duas telas, sem parede</div>
<div><svg width="40" height="12" aria-hidden="true"><rect x="0" y="0" width="40" height="12" fill="{INK}" fill-opacity="0.55"></rect></svg>vão ou poço, sem chão</div>
<div style="gap:16px;margin-top:4px">{estagios}</div>
</div>
</div>
<div>
<p class="rotulo">Planta e ordem da rota</p>
<nav class="planta" aria-label="Planta do laboratório">{minimap()}</nav>
<p style="margin-top:12px;font-size:15px">O número em cada célula é a posição na rota principal ({len(route)} telas); toque numa célula para ir à tela. C2 é o único desvio opcional. A coluna D é a torre da destilação: a mesma máquina em três estados (fria, Albedo, Rubedo).</p>
</div>
</div>
{"".join(linhas)}
</main>
</body>
</html>
"""


if __name__ == "__main__":
    texto = pagina()
    if CHECAR:
        atual = OUT.read_text(encoding="utf-8") if OUT.exists() else ""
        if atual == texto:
            print(f"{OUT} está em dia.")
            sys.exit(0)
        print(f"{OUT} está desatualizada: rode sem --checar.")
        sys.exit(1)
    OUT.write_text(texto, encoding="utf-8", newline="\n")
    print(f"Gravado {OUT} ({len(texto.encode('utf-8')) // 1024} KB, {len(rooms)} telas).")
