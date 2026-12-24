// Caixotes: blocos vizinhos viram peças inteiras (grande 32 × 32, comprida 32 × 16, pequena 16 × 16), em pixel art.
// Só desenho; a colisão continua nos blocos de mundo.js. O topo é sempre plano, na altura em que se pisa.

import { sorteio } from "./estantes.js";
const T = 16;
const MADEIRAS = [   // contorno, fresta, sombra, tábua, luz, brilho
  ["#1c100a", "#2c1a10", "#54341c", "#7a5230", "#9c7044", "#c49a64"],
  ["#1a0e0a", "#2a160e", "#4c2a1a", "#6e4028", "#905a3a", "#b88258"],
  ["#1a140e", "#2a2018", "#50402c", "#746048", "#968064", "#bcaa88"],
];
const FERRO = ["#15131a", "#34323e", "#5c5a68", "#9a98a4"];
const p = (cx, cor, x, y, w = 1, h = 1) => { cx.fillStyle = cor; cx.fillRect(x, y, w, h); };

// Divide todos os caixotes do mundo em peças, de baixo para cima, sempre do mesmo jeito.
export function arrumarCaixotes(ehCaixote, colunas, linhas) {
  const dono = new Set(), pecas = [], livre = (k, l) => k >= 0 && l >= 0 && ehCaixote(k, l) && !dono.has(k + "," + l);
  for (let l = linhas - 1; l >= 0; l--) for (let k = 0; k < colunas; k++) {
    if (!livre(k, l)) continue;
    const r = sorteio(k, l, 31)();
    let w = 1, h = 1;
    if (livre(k + 1, l) && livre(k, l - 1) && livre(k + 1, l - 1) && r < 0.8) w = h = 2;
    else if (livre(k + 1, l) && r < 0.6) w = 2;
    for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) dono.add((k + i) + "," + (l - j));
    pecas.push({ k, l: l - h + 1, w, h });
  }
  return pecas;
}

function tabuas(cx, r, m, x, y, w, h, deitadas) {
  const [, fresta, s, c, l] = m, passo = 5;
  p(cx, c, x, y, w, h);
  for (let i = 0; i < (deitadas ? h : w); i += passo) {
    const tom = r(), n = Math.min(passo, (deitadas ? h : w) - i);
    if (deitadas) { p(cx, tom < 0.3 ? s : c, x, y + i, w, n); p(cx, l, x, y + i, w, 1); if (n === passo) p(cx, fresta, x, y + i + n - 1, w, 1); }
    else { p(cx, tom < 0.3 ? s : c, x + i, y, n, h); p(cx, l, x + i, y, 1, h); if (n === passo) p(cx, fresta, x + i + n - 1, y, 1, h); }
    for (let q = 0; q < 2; q++) {   // veios e nós
      const a = Math.floor(r() * ((deitadas ? w : h) - 5)), t = 2 + Math.floor(r() * 4);
      if (deitadas) p(cx, s, x + a, y + i + 2, t, 1); else p(cx, s, x + i + 2, y + a, 1, t);
    }
  }
}
function regua(cx, m, x, y, w, h) {   // sarrafo da moldura, com luz em cima e sombra embaixo
  const [o, , s, , l, b] = m; p(cx, o, x, y, w, h); p(cx, l, x, y, w, h);
  p(cx, b, x, y, w, 1); if (h > w) p(cx, b, x, y, 1, h);
  p(cx, s, x, y + h - 1, w, 1); if (h > w) p(cx, s, x + w - 1, y, 1, h);
}
function diagonal(cx, m, x, y, w, h, desce, g) {   // ripa cruzada; g = grossura
  const [o, , s, , l, b] = m;
  for (let i = 0; i < w; i++) {
    const j = Math.round(i * (h - 1) / (w - 1)), yy = y + (desce ? j : h - 1 - j), a = Math.max(y, yy - g), z = Math.min(y + h, yy + g + 1);
    p(cx, o, x + i, Math.max(y, a - 1), 1, Math.min(y + h, z + 1) - Math.max(y, a - 1));
    p(cx, l, x + i, a, 1, z - a); p(cx, b, x + i, a); p(cx, s, x + i, z - 1);
  }
}
function cantoneira(cx, x, y, n, dx, dy) {   // chapa de ferro em L, com rebite
  const px = dx > 0 ? x : x - n + 1, py = dy > 0 ? y : y - n + 1;
  p(cx, FERRO[0], px, dy > 0 ? y : y - 2, n, 3); p(cx, FERRO[0], dx > 0 ? x : x - 2, py, 3, n);
  p(cx, FERRO[2], dx > 0 ? x : x - n + 2, dy > 0 ? y : y - 1, n - 1, 2); p(cx, FERRO[2], dx > 0 ? x : x - 1, dy > 0 ? y : y - n + 2, 2, n - 1);
  p(cx, FERRO[3], dx > 0 ? x + 1 : x - 1, dy > 0 ? y : y - 1);
}
function prego(cx, x, y) { p(cx, FERRO[0], x, y + 1); p(cx, FERRO[3], x, y); }

// Marcas a fogo dos alquimistas, 9 × 9: enxofre, mercúrio, sal e fogo
const MARCAS = [
  ["....#....", "...#.#...", "..#...#..", ".#.....#.", "#########", "....#....", "..#####..", "....#....", "....#...."],
  [".#.....#.", "..#####..", ".#.....#.", ".#.....#.", "..#####..", "....#....", "..#####..", "....#....", "....#...."],
  ["..#####..", ".#.....#.", "#.......#", "#.......#", "#########", "#.......#", "#.......#", ".#.....#.", "..#####.."],
  ["....#....", "....#....", "...#.#...", "...#.#...", "..#...#..", "..#...#..", ".#.....#.", ".#.....#.", "#########"],
];
function marca(cx, r, x, y) {
  const m = MARCAS[Math.floor(r() * MARCAS.length)];
  m.forEach((t, j) => [...t].forEach((q, i) => { if (q === "#") p(cx, "#1a0c08", x + i, y + j); }));
}

export function pintarCaixote(cx, k, l, bw, bh) {
  const r = sorteio(k, l, 50), m = MADEIRAS[Math.floor(r() * MADEIRAS.length)], W = bw * T, H = bh * T, o = m[0];
  p(cx, o, 0, 0, W, H);
  if (bw === 2 && bh === 2) {
    const tipo = Math.floor(r() * 3), g = 5;
    tabuas(cx, r, m, 1, 1, W - 2, H - 2, tipo !== 1);
    if (tipo === 0) diagonal(cx, m, g, g, W - 2 * g, H - 2 * g, r() < 0.5, 2);
    if (tipo === 2) { diagonal(cx, m, g, g, W - 2 * g, H - 2 * g, true, 1); diagonal(cx, m, g, g, W - 2 * g, H - 2 * g, false, 1); }
    // sombra da moldura sobre as tábuas
    p(cx, "rgba(10,4,4,.5)", g, g, W - 2 * g, 1); p(cx, "rgba(10,4,4,.5)", g, g, 1, H - 2 * g);
    regua(cx, m, 1, 1, W - 2, 4); regua(cx, m, 1, H - 5, W - 2, 4); regua(cx, m, 1, 5, 4, H - 10); regua(cx, m, W - 5, 5, 4, H - 10);
    p(cx, o, 1, 5, 4, 1); p(cx, o, W - 5, 5, 4, 1); p(cx, o, 1, H - 6, 4, 1); p(cx, o, W - 5, H - 6, 4, 1);
    if (tipo === 1) { p(cx, o, 8, 8, 16, 16); p(cx, m[4], 9, 9, 14, 14); p(cx, m[5], 9, 9, 14, 1); p(cx, m[2], 9, 22, 14, 1); marca(cx, r, 12, 12); prego(cx, 9, 10); prego(cx, 22, 10); }
    for (const [x, y, a, b] of [[0, 0, 1, 1], [W - 1, 0, -1, 1], [0, H - 1, 1, -1], [W - 1, H - 1, -1, -1]]) cantoneira(cx, x, y, 7, a, b);
    prego(cx, 15, 2); prego(cx, 15, H - 4);
  } else if (bw === 2) {   // comprida: baú de viagem com cintas de ferro e fecho, ou engradado com palha e garrafas
    if (r() < 0.55) {
      tabuas(cx, r, m, 1, 1, W - 2, H - 2, true);
      p(cx, m[5], 1, 1, W - 2, 1); p(cx, o, 1, 6, W - 2, 1); p(cx, m[4], 1, 7, W - 2, 1);   // tampa
      for (const x of [4, W - 8]) { p(cx, FERRO[0], x, 0, 4, H); p(cx, FERRO[2], x + 1, 0, 2, H - 1); p(cx, FERRO[3], x + 1, 2); p(cx, FERRO[3], x + 1, 11); }
      p(cx, FERRO[0], 13, 4, 6, 7); p(cx, "#c8943c", 14, 5, 4, 5); p(cx, "#f0cc78", 14, 5, 4, 1); p(cx, "#2a1408", 15, 7, 2, 2);
    } else {
      p(cx, "#140c0a", 1, 1, W - 2, H - 2);
      for (let x = 2; x < W - 2; x++) { const h = 2 + Math.floor(r() * 4); p(cx, r() < 0.5 ? "#b8923c" : "#8a6a28", x, H - 3 - h, 1, h); }   // palha
      for (const [x, c1, c2] of [[6, "#2e6a5a", "#7ab8a0"], [13, "#7a2a24", "#c8604a"], [20, "#2e4a6c", "#7a9cc8"]]) { p(cx, c1, x, 6, 5, 6); p(cx, c1, x + 1, 4, 3, 2); p(cx, "#c89858", x + 1, 3, 3, 1); p(cx, c2, x + 1, 6, 1, 4); }
      regua(cx, m, 1, 0, W - 2, 3); regua(cx, m, 1, 7, W - 2, 3); regua(cx, m, 1, H - 4, W - 2, 3); regua(cx, m, 1, 0, 4, H - 1); regua(cx, m, W - 5, 0, 4, H - 1);
      for (const x of [2, W - 4]) { prego(cx, x, 1); prego(cx, x, 7); prego(cx, x, H - 4); }
    }
  } else {   // pequena
    const tipo = Math.floor(r() * 3);
    tabuas(cx, r, m, 1, 1, 14, 14, tipo === 1);
    if (tipo === 0) diagonal(cx, m, 3, 3, 10, 10, r() < 0.5, 1);
    regua(cx, m, 1, 1, 14, 3); regua(cx, m, 1, 12, 14, 3); p(cx, o, 1, 4, 14, 1); p(cx, o, 1, 11, 14, 1);
    if (tipo === 1) { regua(cx, m, 1, 1, 3, 14); regua(cx, m, 12, 1, 3, 14); }
    if (tipo === 2) { p(cx, "#c8a868", 7, 0, 2, 16); p(cx, "#8a6a38", 8, 0, 1, 16); p(cx, "#c8a868", 0, 7, 16, 2); p(cx, "#8a6a38", 0, 8, 16, 1); p(cx, "#8a1e1e", 6, 6, 4, 4); p(cx, "#d04a3a", 7, 6, 2, 2); }   // corda e lacre
    for (const [x, y] of [[2, 2], [13, 2], [2, 13], [13, 13]]) prego(cx, x, y);
  }
  // luz de cima e sombra na base, para as peças se separarem na pilha
  p(cx, m[5], 1, 0, W - 2, 1); p(cx, "rgba(8,3,6,.45)", 0, H - 2, W, 2); p(cx, "rgba(8,3,6,.35)", W - 1, 0, 1, H);
}
