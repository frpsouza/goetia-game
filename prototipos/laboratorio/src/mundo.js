// O mundo contínuo do Laboratório: a planta 7 × 5 (docs/levels/laboratorio-layout-v1.json) com os mapas
// de dados/telas.json, em blocos de 16 px. Cada tela da planta tem 640 × 240 px (duas telas de largura).
// Sem DOM: roda no navegador e em Node.
//
// Legenda dos mapas (40 × 15 blocos por tela):
//   .  vazio            #  pedra (sólido)      b  caixote (sólido)     %  bloco que desmorona
//   =  tábua            -  viga de ferro       s  prateleira           t  tubo de cobre      (atravessáveis por baixo)
//   v  plataforma de vapor (só depois do albedo)  H  escada   ~  ácido (fere e devolve ao último chão firme)
//   E  estante alta (sobe-se como escada; prateleiras com livros e frascos)   k  pilha de livros (sólida)
//   [ ]  pontas do trilho de uma plataforma que anda para os lados   ^ _  topo e fundo de uma que sobe e desce
//   Máquinas: A alambique  F atanor  P prensa (no teto)  K caldeirão  B fole  C cadinho (no teto)  T tanque de larvas
//   Mão: L alavanca (desliga as máquinas da tela por um tempo)  D porta (abre com a mão; trancada se a tela tiver uma chave)  * chave (abre a porta da tela)
//   Inimigos extras: c corvo  l larva  g garrafa com sensor  x frasco volátil
//   Frascos de poder: i fogo de enxofre (tiro em parábola)  q quintessência (arcos de energia)
//   Máquinas grandes (src/grandes.js): W roda de livros  O pelicano  M cabeça de vapor  m pilão  N parafuso d'água  V forno dos quatro ventos
//   Criaturas: R retorta-mãe  Z golem
// O motor refaz a linha 0 (teto), as colunas 0 e 39 (bordas, com vão onde a planta liga as telas) e as escadas entre andares.

export const MAQUINAS_CONTROLAVEIS = new Set(["alambique", "atanor", "prensa", "caldeirao", "fole", "cadinho", "tanque"]);
export const T = 16, COLS = 40, LINHAS = 15, SALA_W = COLS * T, SALA_H = LINHAS * T;
export const TELA_W = 320, TELA_H = 240;
export const LETRAS = "ABCDEFG";
export const MUNDO_COLS = 7 * COLS, MUNDO_LINHAS = 5 * LINHAS;

// Blocos
export const B = { VAZIO: 0, PEDRA: 1, CAIXOTE: 2, TABUA: 3, VIGA: 4, PRATELEIRA: 5, TUBO: 6, ESCADA: 7, ACIDO: 8, VAPOR: 9, ESTANTE: 10, LIVROS: 11 };
const CODIGO = { "#": 1, b: 2, "=": 3, "-": 4, s: 5, t: 6, H: 7, "~": 8, v: 9, E: 10, k: 11 };
export const solidoB = b => b === 1 || b === 2 || b === 11;
export const escadaB = b => b === 7 || b === 10;
export const finoB = b => b >= 3 && b <= 6;

// Coluna (em % da largura da tela) das escadas entre andares; a planta não as traz.
export const VX = { "A3|A4": 20, "A4|A5": 55, "G4|G5": 90, "B3|B4": 52, "G2|G3": 90, "D1|D2": 90 };
export const VAO = [9, 12];   // linhas abertas nas passagens laterais (piso na linha 13)

export const ARENAS = {
  sapo:    { telas: ["F5", "G5"], portao: "E5|F5" },
  bael:    { telas: ["F3", "G3"], portao: "E3|F3" },
  astarot: { telas: ["F1", "G1"], portao: "E1|F1" },
};

export const chave = (a, b) => [a, b].sort().join("|");
export const origem = id => ({ x: LETRAS.indexOf(id[0]) * SALA_W, y: (+id.slice(1) - 1) * SALA_H });

export function vizinha(id, lado) {
  let c = LETRAS.indexOf(id[0]), r = +id.slice(1);
  if (lado === "L") c--; if (lado === "R") c++; if (lado === "U") r--; if (lado === "D") r++;
  if (c < 0 || c > 6 || r < 1 || r > 5) return null;
  return LETRAS[c] + r;
}

export function salaEm(x, y) {
  const c = Math.floor(x / SALA_W), r = Math.floor(y / SALA_H);
  if (c < 0 || c > 6 || r < 0 || r > 4) return null;
  return LETRAS[c] + (r + 1);
}

// Portões: passagens que a planta liga mas o progresso fecha. Devolve a chave do texto, ou null se aberto.
export function motivoFechado(k, est) {
  const f = est.flags;
  if (k === "C4|D4" && !f.albedo) return "porta.D4-C4";
  if (k === "G4|G5" && !f.sapo) return "porta.G5-G4";
  if (k === "G2|G3" && !f.bael) return "porta.G3-G2";
  if (k === "D1|D2" && !f.anel) return "porta.D2-D1";
  if (k === "saida" && !f.astarot) return "porta.saida";
  // a arena só se fecha depois que o herói passou inteiro pelo portão (senão fecharia em cima dele)
  for (const [chefe, a] of Object.entries(ARENAS)) {
    if (k !== a.portao || f[chefe] || !a.telas.includes(est.sala)) continue;
    const p = est.mundo?.portoes.find(q => q.k === k), h = est.heroi;
    if (!p || !h || h.x >= p.x + p.w) return "porta.arena";
  }
  return null;
}

export function criarMundo(dadosPlanta, dadosTelas) {
  const salas = {};
  for (const s of dadosPlanta.rooms) salas[s.id] = s;
  const ligacoes = new Set();
  dadosPlanta.route.forEach((id, i) => { if (i) ligacoes.add(chave(dadosPlanta.route[i - 1], id)); });
  for (const [a, b] of dadosPlanta.optionalEdges || []) ligacoes.add(chave(a, b));
  const ligada = (a, b) => !!a && !!b && ligacoes.has(chave(a, b));

  const grade = new Uint8Array(MUNDO_COLS * MUNDO_LINHAS).fill(B.PEDRA);
  const letras = [];   // { ch, sala, col, lin } em blocos do mundo
  const pos = (cx, cy) => cy * MUNDO_COLS + cx;
  const telas = dadosTelas?.telas || {};

  for (const id of Object.keys(salas)) {
    const o = origem(id), c0 = o.x / T, l0 = o.y / T;
    const mapa = telas[id] || Array.from({ length: LINHAS }, (_, l) => (l >= 13 ? "#" : ".").repeat(COLS));
    for (let l = 0; l < LINHAS; l++) for (let c = 0; c < COLS; c++) {
      const ch = mapa[l]?.[c] ?? ".";
      let b = CODIGO[ch] ?? B.VAZIO;
      if (!(ch in CODIGO) && ch !== ".") letras.push({ ch, sala: id, col: c0 + c, lin: l0 + l });
      if (l === 0) b = B.PEDRA;
      grade[pos(c0 + c, l0 + l)] = b;
    }
    // porta (D, 3 blocos de altura) fica sempre numa parede: do teto até o topo da porta, pedra (pedido do autor)
    for (let l = 0; l < LINHAS; l++) for (let c = 0; c < COLS; c++) if (mapa[l]?.[c] === "D")
      for (let lp = 1; lp <= l - 3; lp++) if (!escadaB(grade[pos(c0 + c, l0 + lp)])) grade[pos(c0 + c, l0 + lp)] = B.PEDRA;
    // bordas: parede inteira, ou vão nas linhas VAO quando a planta liga as telas (G1 tem a saída à direita)
    for (const [lado, c] of [["L", 0], ["R", COLS - 1]]) {
      const v = vizinha(id, lado);
      const aberta = ligada(id, v) || (id === "G1" && lado === "R");
      for (let l = 0; l < 13; l++) grade[pos(c0 + c, l0 + l)] = aberta && l >= VAO[0] && l <= VAO[1] ? B.VAZIO : B.PEDRA;
      if (aberta) for (const l of [13, 14]) if (grade[pos(c0 + c, l0 + l)] === B.ACIDO || grade[pos(c0 + c, l0 + l)] === B.VAZIO) grade[pos(c0 + c, l0 + l)] = B.PEDRA;
    }
  }

  // escadas entre andares: atravessam o piso da tela de cima e descem na de baixo até o primeiro apoio
  const escadas = {};
  for (const k of ligacoes) {
    const [a, b] = k.split("|");
    if (a[0] !== b[0]) continue;
    const cima = +a.slice(1) < +b.slice(1) ? a : b, baixo = cima === a ? b : a;
    const col = Math.max(2, Math.min(COLS - 3, Math.round((VX[k] ?? 50) / 100 * COLS)));
    const oc = origem(cima), ob = origem(baixo), cx = oc.x / T + col;
    for (const l of [13, 14]) grade[pos(cx, oc.y / T + l)] = B.ESCADA;
    let l = 0;
    for (; l < 13; l++) { const g = grade[pos(cx, ob.y / T + l)]; if (l > 0 && g !== B.VAZIO && g !== B.ESCADA) break; grade[pos(cx, ob.y / T + l)] = B.ESCADA; }
    escadas[k] = { col: cx, cima, baixo, topo: oc.y + 13 * T, fundo: ob.y + l * T };
  }

  // portões: retângulos sólidos enquanto fechados
  const portoes = [];
  for (const k of ligacoes) {
    const [a, b] = k.split("|");
    const fechavel = ["C4|D4", "G4|G5", "G2|G3", "D1|D2"].includes(k) || Object.values(ARENAS).some(x => x.portao === k);
    if (!fechavel) continue;
    if (a[0] === b[0]) { const e = escadas[k]; portoes.push({ k, x: e.col * T, y: e.topo, w: T, h: 2 * T, vertical: true }); }
    else { const xa = Math.max(origem(a).x, origem(b).x), y = origem(a).y; portoes.push({ k, x: xa - 6, y: y + VAO[0] * T, w: 12, h: (VAO[1] - VAO[0] + 1) * T }); }
  }
  const og = origem("G1");
  portoes.push({ k: "saida", x: og.x + SALA_W - 14, y: og.y + VAO[0] * T, w: 14, h: (VAO[1] - VAO[0] + 1) * T });

  // faixas de câmera: as telas ligadas lado a lado formam um corredor que rola sem cortes
  const faixa = {};
  for (const id of Object.keys(salas)) {
    let e = id, d = id;
    while (ligada(e, vizinha(e, "L"))) e = vizinha(e, "L");
    while (ligada(d, vizinha(d, "R"))) d = vizinha(d, "R");
    faixa[id] = { x0: origem(e).x, x1: origem(d).x + SALA_W };
  }

  const m = { planta: dadosPlanta, salas, ligacoes, ligada, rota: dadosPlanta.route, grade, letras, escadas, portoes, faixa,
              w: MUNDO_COLS * T, h: MUNDO_LINHAS * T };
  m.bloco = (cx, cy) => (cx < 0 || cy < 0 || cx >= MUNDO_COLS || cy >= MUNDO_LINHAS) ? B.PEDRA : grade[pos(cx, cy)];
  m.mudar = (cx, cy, b) => { if (cx >= 0 && cy >= 0 && cx < MUNDO_COLS && cy < MUNDO_LINHAS) grade[pos(cx, cy)] = b; };
  return m;
}

// Topo da primeira superfície (sólida, fina ou ácido) em x, a partir de y para baixo; null se não houver.
export function superficie(m, x, y, est) {
  const cx = Math.floor(x / T);
  for (let cy = Math.max(0, Math.floor(y / T)); cy < MUNDO_LINHAS; cy++) {
    const b = m.bloco(cx, cy);
    if (solidoB(b) || finoB(b) || b === B.ACIDO || (b === B.VAPOR && est?.flags.albedo)) return cy * T;
    if (escadaB(b) && !escadaB(m.bloco(cx, cy - 1))) return cy * T;
  }
  return null;
}

// Onde o herói começa numa tela: retorno ou entrada da planta; senão, o lado por onde a rota chega.
export function inicioDaSala(m, est, id, de) {
  const s = m.salas[id], o = origem(id);
  const marca = s.markers.find(k => k.kind === "entrada" || k.kind === "checkpoint");
  let x, y0 = o.y + T;
  if (marca && !de) x = o.x + marca.x / 100 * SALA_W;
  else {
    const i = m.rota.indexOf(id), ant = de || (i > 0 ? m.rota[i - 1] : null);
    const e = ant && m.escadas[chave(ant, id)];
    if (e) x = e.col * T + T / 2 + (ant === vizinha(id, "U") ? 0 : 24);
    else { x = ant === vizinha(id, "R") ? o.x + SALA_W - 40 : o.x + 40; y0 = o.y + VAO[0] * T; }   // pela porta lateral
  }
  const y = superficie(m, x, y0, est) ?? o.y + 13 * T;
  return { x, y };
}
