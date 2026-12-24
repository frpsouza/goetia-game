// Caixotes: blocos vizinhos viram uma pilha de peças de tamanhos variados, com remendos de tábuas pregadas tortas, em pixel art.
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

export const MARGEM = 3;   // folga dos lados, para as pontas das tábuas pregadas

// Junta os blocos vizinhos em retângulos e divide cada um em caixotes de tamanhos diferentes, em pixels.
// Por fora a pilha segue os blocos de 16 px (é neles que se pisa e se esbarra); por dentro, as divisões são livres.
export function arrumarCaixotes(ehCaixote, colunas, linhas) {
  const dono = new Set(), pecas = [], livre = (k, l) => k >= 0 && l >= 0 && ehCaixote(k, l) && !dono.has(k + "," + l);
  for (let l = linhas - 1; l >= 0; l--) for (let k = 0; k < colunas; k++) {
    if (!livre(k, l)) continue;
    let w = 1, h = 1;
    while (w < 4 && livre(k + w, l)) w++;
    const linhaLivre = y => { for (let i = 0; i < w; i++) if (!livre(k + i, y)) return false; return true; };
    while (h < 4 && linhaLivre(l - h)) h++;
    for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) dono.add((k + i) + "," + (l - j));
    dividir(sorteio(k, l, 32), k * T, (l - h + 1) * T, w * T, h * T, pecas);
  }
  return pecas;
}
const entre = (r, a, b) => a + Math.floor(r() * (b - a + 1));
function dividir(r, x, y, w, h, pecas) {
  if (h > 34) { const b = entre(r, 25, Math.min(31, h - 13)); dividir(r, x, y, w, h - b, pecas); dividir(r, x, y + h - b, w, b, pecas); return; }   // embaixo, o maior
  if (w > 36 || (w > 26 && h < 24 && r() < 0.7)) { const a = Math.round(w * (r() < 0.5 ? 0.36 + r() * 0.08 : 0.56 + r() * 0.08)); dividir(r, x, y, a, h, pecas); dividir(r, x + a, y, w - a, h, pecas); return; }
  if (h > 26 && w > 26 && r() < 0.25) { const b = entre(r, 15, 19); dividir(r, x, y, w, h - b, pecas); dividir(r, x, y + h - b, w, b, pecas); return; }
  const folga = w <= 16 && r() < 0.5 ? 1 : 0;   // um pouco mais estreito que o vão
  pecas.push({ x: x + folga, y, w: w - folga, h });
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

// Tábua pregada por cima, levemente torta: cai `queda` px de uma ponta à outra; as pontas podem ser lascadas e passar da borda.
function tabuaTorta(cx, r, m, x, y, w, g, queda) {
  const [o, , s, , l, b] = m, lasca = [r() < 0.5, r() < 0.5];
  for (let i = 0; i < w; i++) {
    const yy = y + Math.round((i / (w - 1) - 0.5) * queda);
    let a = 0, z = g;
    if (lasca[0] && i < 2) { a = i === 0 ? 2 : 1; } if (lasca[1] && i > w - 3) { z = i === w - 1 ? g - 2 : g - 1; }
    p(cx, "rgba(8,3,6,.5)", x + i, yy + z, 1, 2);   // sombra que solta a tábua do caixote
    p(cx, o, x + i, yy + a - 1, 1, z - a + 2); p(cx, l, x + i, yy + a, 1, z - a); p(cx, b, x + i, yy + a); p(cx, s, x + i, yy + z - 1);
  }
  p(cx, o, x - 1, y + Math.round(-0.5 * queda) + (lasca[0] ? 2 : 0), 1, g - (lasca[0] ? 2 : 0)); p(cx, o, x + w, y + Math.round(0.5 * queda), 1, g - (lasca[1] ? 2 : 0));
  p(cx, s, x + Math.round(w * 0.35), y + 1, Math.round(w * 0.2), 1);   // veio
  const alt = f => y + Math.round((f - 0.5) * queda) + (g >> 1) - 1;
  prego(cx, x + 3, alt(3 / w)); prego(cx, x + w - 4, alt((w - 4) / w));
  if (w > 24) { prego(cx, x + 5, alt(5 / w) + (g > 4 ? 1 : 0)); if (r() < 0.6) prego(cx, x + w - 7, alt((w - 7) / w)); }
}

// W × H em pixels; desenha a partir de x = MARGEM.
export function pintarCaixote(ctx, chaveX, chaveY, W, H) {
  const r = sorteio(chaveX, chaveY, 58), m = MADEIRAS[Math.floor(r() * MADEIRAS.length)], outra = MADEIRAS[Math.floor(r() * MADEIRAS.length)], o = m[0];
  const cx = { set fillStyle(v) { ctx.fillStyle = v; }, fillRect: (x, y, w, h) => { if (w > 0 && h > 0) ctx.fillRect(x + MARGEM, y, w, h); } };
  p(cx, o, 0, 0, W, H);
  const meio = W >> 1;
  if (W >= 24 && H >= 22) {
    const tipo = Math.floor(r() * 4), g = 5;
    tabuas(cx, r, m, 1, 1, W - 2, H - 2, tipo !== 1);
    if (tipo === 0) diagonal(cx, m, g, g, W - 2 * g, H - 2 * g, r() < 0.5, 2);
    if (tipo === 2) { diagonal(cx, m, g, g, W - 2 * g, H - 2 * g, true, 1); diagonal(cx, m, g, g, W - 2 * g, H - 2 * g, false, 1); }
    p(cx, "rgba(10,4,4,.5)", g, g, W - 2 * g, 1); p(cx, "rgba(10,4,4,.5)", g, g, 1, H - 2 * g);
    regua(cx, m, 1, 1, W - 2, 4); regua(cx, m, 1, H - 5, W - 2, 4); regua(cx, m, 1, 5, 4, H - 10); regua(cx, m, W - 5, 5, 4, H - 10);
    p(cx, o, 1, 5, 4, 1); p(cx, o, W - 5, 5, 4, 1); p(cx, o, 1, H - 6, 4, 1); p(cx, o, W - 5, H - 6, 4, 1);
    if (tipo === 1) { const a = meio - 8, b = (H >> 1) - 8; p(cx, o, a, b, 16, 16); p(cx, m[4], a + 1, b + 1, 14, 14); p(cx, m[5], a + 1, b + 1, 14, 1); p(cx, m[2], a + 1, b + 14, 14, 1); marca(cx, r, a + 4, b + 4); }
    for (const [x, y, a, b] of [[0, 0, 1, 1], [W - 1, 0, -1, 1], [0, H - 1, 1, -1], [W - 1, H - 1, -1, -1]]) cantoneira(cx, x, y, 6 + Math.floor(r() * 2), a, b);
    prego(cx, meio - 1, 2); prego(cx, meio - 1, H - 4);
    if (tipo !== 1) {   // remendos: uma ou duas tábuas tortas, uma para cada lado
      const n = tipo === 3 ? 2 : 1, vira = r() < 0.5 ? 1 : -1;
      for (let i = 0; i < n; i++) tabuaTorta(cx, r, outra, entre(r, -2, 1), n === 2 ? 7 + i * (H - 21) + entre(r, 0, 1) : entre(r, 8, H - 14), W + entre(r, -2, 2), entre(r, 4, 5), (i ? -vira : vira) * entre(r, 2, 4));
    }
  } else if (W >= 24) {   // comprido: baú com cintas de ferro, ou engradado com garrafas na palha
    if (r() < 0.55) {
      const t = Math.round(H * 0.4);
      tabuas(cx, r, m, 1, 1, W - 2, H - 2, true);
      p(cx, m[5], 1, 1, W - 2, 1); p(cx, o, 1, t, W - 2, 1); p(cx, m[4], 1, t + 1, W - 2, 1);
      for (const x of [4, W - 8]) { p(cx, FERRO[0], x, 0, 4, H); p(cx, FERRO[2], x + 1, 0, 2, H - 1); p(cx, FERRO[3], x + 1, 2); p(cx, FERRO[3], x + 1, H - 5); }
      p(cx, FERRO[0], meio - 3, t - 2, 6, 7); p(cx, "#c8943c", meio - 2, t - 1, 4, 5); p(cx, "#f0cc78", meio - 2, t - 1, 4, 1); p(cx, "#2a1408", meio - 1, t + 1, 2, 2);
    } else {
      p(cx, "#140c0a", 1, 1, W - 2, H - 2);
      for (let x = 2; x < W - 2; x++) { const h = 2 + Math.floor(r() * 4); p(cx, r() < 0.5 ? "#b8923c" : "#8a6a28", x, H - 3 - h, 1, h); }
      for (const [f, c1, c2] of [[0.2, "#2e6a5a", "#7ab8a0"], [0.42, "#7a2a24", "#c8604a"], [0.64, "#2e4a6c", "#7a9cc8"]]) { const x = Math.round(W * f), y = H - 10; p(cx, c1, x, y, 5, 6); p(cx, c1, x + 1, y - 2, 3, 2); p(cx, "#c89858", x + 1, y - 3, 3, 1); p(cx, c2, x + 1, y, 1, 4); }
      regua(cx, m, 1, 0, W - 2, 3); regua(cx, m, 1, H - 4, W - 2, 3); regua(cx, m, 1, 0, 4, H - 1); regua(cx, m, W - 5, 0, 4, H - 1);
      for (const x of [2, W - 4]) { prego(cx, x, 1); prego(cx, x, H - 4); }
      tabuaTorta(cx, r, outra, -1, H - 9, W + 2, 3, (r() < 0.5 ? 1 : -1) * 2);   // a ripa da frente está torta
    }
  } else {   // pequeno, de 11 a 21 px
    const tipo = Math.floor(r() * 3);
    tabuas(cx, r, m, 1, 1, W - 2, H - 2, tipo === 1);
    regua(cx, m, 1, 1, W - 2, 3); regua(cx, m, 1, H - 4, W - 2, 3); p(cx, o, 1, 4, W - 2, 1); p(cx, o, 1, H - 5, W - 2, 1);
    if (tipo === 1) { regua(cx, m, 1, 1, 3, H - 2); regua(cx, m, W - 4, 1, 3, H - 2); }
    if (tipo === 2) { const a = meio - 1, b = (H >> 1) - 1; p(cx, "#c8a868", a, 0, 2, H); p(cx, "#8a6a38", a + 1, 0, 1, H); p(cx, "#c8a868", 0, b, W, 2); p(cx, "#8a6a38", 0, b + 1, W, 1); p(cx, "#8a1e1e", a - 1, b - 1, 4, 4); p(cx, "#d04a3a", a, b - 1, 2, 2); }
    else tabuaTorta(cx, r, outra, entre(r, -1, 1), (H >> 1) - 2 + entre(r, -1, 1), W + entre(r, -1, 1), 3, (r() < 0.5 ? 1 : -1) * entre(r, 2, 3));
    for (const [x, y] of [[2, 2], [W - 3, 2], [2, H - 3], [W - 3, H - 3]]) prego(cx, x, y);
  }
  p(cx, m[5], 1, 0, W - 2, 1); p(cx, "rgba(8,3,6,.45)", 0, H - 2, W, 2); p(cx, "rgba(8,3,6,.35)", W - 1, 0, 1, H);
}
