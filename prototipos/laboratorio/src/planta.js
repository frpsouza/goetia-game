// Leitura da planta 7 × 5 (docs/levels/laboratorio-layout-v1.json) e geometria de cada tela.
// Sem DOM: roda no navegador e em Node.

export const W = 640, H = 360;
export const ESPESSURA = 8, PAREDE = 8;
const COLS = "ABCDEFG";

// Posição (em % da largura) das passagens verticais; a planta não as traz.
export const VX = { "A3|A4": 20, "A4|A5": 55, "G4|G5": 90, "B3|B4": 52, "G2|G3": 90, "D1|D2": 90 };

// Arenas: as duas telas da arena, o chefe e a passagem que fica trancada durante a luta.
export const ARENAS = {
  sapo:    { telas: ["F5", "G5"], portao: "E5|F5", saida: "G4|G5" },
  bael:    { telas: ["F3", "G3"], portao: "E3|F3", saida: "G2|G3" },
  astarot: { telas: ["F1", "G1"], portao: "E1|F1", saida: null },
};

// Plataformas de vapor que a máquina liga no albedo (a planta as cita, mas não traz a posição):
// D4 "TV1 liga as plataformas de vapor" e B4 "L02 elevador de vapor, sobe a B3 depois de Albedo". [x0, x1, y] em %.
export const VAPOR = { D4: [[42, 58, 62]], B4: [[44, 60, 66]] };

export const chave = (a, b) => [a, b].sort().join("|");

export function criarPlanta(dados) {
  const salas = {};
  for (const s of dados.rooms) salas[s.id] = s;
  const ligacoes = new Set();
  dados.route.forEach((id, i) => { if (i) ligacoes.add(chave(dados.route[i - 1], id)); });
  for (const [a, b] of dados.optionalEdges || []) ligacoes.add(chave(a, b));
  return { dados, salas, ligacoes, rota: dados.route };
}

export function vizinha(planta, id, lado) {
  let c = COLS.indexOf(id[0]), r = +id.slice(1);
  if (lado === "L") c--; if (lado === "R") c++; if (lado === "U") r--; if (lado === "D") r++;
  if (c < 0 || c > 6 || r < 1 || r > 5) return null;
  const v = COLS[c] + r;
  return planta.salas[v] ? v : null;
}

export const ligada = (planta, a, b) => !!b && planta.ligacoes.has(chave(a, b));

// Uma passagem pode estar ligada na planta e ainda fechada pelo progresso.
// Devolve null se aberta, ou a chave do texto que explica por que está fechada.
export function motivoFechada(planta, estado, a, b) {
  if (!ligada(planta, a, b)) return "parede";
  const k = chave(a, b), f = estado.flags;
  if (k === "C4|D4" && !f.albedo) return "porta.D4-C4";
  if (k === "G4|G5" && !f.sapo) return "porta.G5-G4";
  if (k === "G2|G3" && !f.bael) return "porta.G3-G2";
  if (k === "D1|D2" && !f.anel) return "porta.D2-D1";
  for (const [chefe, a2] of Object.entries(ARENAS))
    if (k === a2.portao && !f[chefe] && a2.telas.includes(estado.sala)) return "porta.arena";
  return null;
}

export const aberta = (planta, estado, a, b) => motivoFechada(planta, estado, a, b) === null;

function bordas(planta, id, lado) {
  return planta.salas[id].platforms.filter(([x0, x1]) => lado === "L" ? x0 <= 3 : x1 >= 97).map(p => p[2]);
}

// Altura (px) do piso da passagem lateral: o par de plataformas das duas telas mais próximo em altura.
export function alturaVao(planta, id, v, lado) {
  if (!v) return 0.91 * H;
  const a = bordas(planta, id, lado), b = bordas(planta, v, lado === "L" ? "R" : "L");
  let melhor = null;
  for (const p of a) for (const q of b) if (!melhor || Math.abs(p - q) < Math.abs(melhor[0] - melhor[1])) melhor = [p, q];
  return (melhor ? melhor[0] : (a.length ? Math.max(...a) : 91)) / 100 * H;
}

// Geometria da tela: sólidos (piso, paredes) e plataformas finas atravessáveis por baixo.
// `grades` lista as passagens laterais ligadas mas fechadas, para desenhar a grade.
export function geometria(planta, estado, id) {
  const s = planta.salas[id], sol = [], plat = [], grades = [];
  for (const [x0, x1, y] of s.platforms) {
    const r = { x: x0 / 100 * W, w: (x1 - x0) / 100 * W, y: y / 100 * H };
    if (y >= 88 || (x0 <= 0 && x1 >= 100)) sol.push({ x: r.x, y: r.y, w: r.w, h: H - r.y + 40, piso: true });
    else plat.push({ x: r.x, y: r.y, w: r.w, h: ESPESSURA });
  }
  if (estado.flags.albedo)
    for (const [x0, x1, y] of VAPOR[id] || []) plat.push({ x: x0 / 100 * W, y: y / 100 * H, w: (x1 - x0) / 100 * W, h: ESPESSURA, vapor: true });
  for (const lado of ["L", "R"]) {
    const v = vizinha(planta, id, lado);
    const x = lado === "L" ? -PAREDE : W;
    const saidaFinal = id === "G1" && lado === "R";
    const livre = saidaFinal ? !!estado.flags.astarot : (ligada(planta, id, v) && aberta(planta, estado, id, v));
    const oy = saidaFinal ? 0.91 * H : alturaVao(planta, id, v, lado);
    if (!livre) {
      sol.push({ x, y: -200, w: PAREDE, h: H + 400, parede: true });
      if (saidaFinal || ligada(planta, id, v)) grades.push({ x: lado === "L" ? 0 : W - 10, y: oy - 72, h: 72, lado });
      continue;
    }
    const topo = Math.max(0, oy - Math.max(0.2 * H, 64 + 12));
    sol.push({ x, y: -200, w: PAREDE, h: topo + 200, parede: true });
    if (oy < H - 2) sol.push({ x, y: oy, w: PAREDE, h: H - oy + 40, parede: true });
  }
  return { sol, plat, grades };
}

// Altura do topo da superfície mais alta sob x (px), abaixo de yMin; null se não houver.
export function superficieSob(geo, x, yMin = -Infinity) {
  let melhor = null;
  for (const r of [...geo.sol, ...geo.plat]) {
    if (r.parede || x < r.x || x > r.x + r.w || r.y < yMin) continue;
    if (melhor === null || r.y < melhor) melhor = r.y;
  }
  return melhor;
}

export function inicioDaSala(planta, estado, id) {
  const s = planta.salas[id];
  const ent = s.markers.find(m => m.kind === "entrada" || m.kind === "checkpoint");
  const pisoInteiro = s.platforms.find(p => p[2] >= 88 || (p[0] <= 0 && p[1] >= 100));
  const xPct = ent ? ent.x : (pisoInteiro ? pisoInteiro[0] : 0) + 6;
  const geo = geometria(planta, estado, id);
  const x = Math.min(W - 40, Math.max(16, xPct / 100 * W));
  const y = ent ? superficieSob(geo, x + 12, ent.y / 100 * H - 2) : superficieSob(geo, x + 12);
  return { x, y: (y ?? H * 0.5) };
}
