// Potes de veneno: rolha grande e rótulo de caveira, em pixel art. Pedido do autor (24/12/2026), no lugar da ARTE-019,
// que em 12 px não deixava ler a caveira. 22 × 25 px, base na última linha; a caveira ocupa 9 × 9 px.
// Verde: bojudo. Volátil: reto, com arame na rolha. Silhueta e cor distinguem os dois sem ler o rótulo.

export const VENENO_W = 22, VENENO_H = 25;
const CORES = {   // contorno, escuro, vidro, claro, brilho
  verde: ["#0c1c08", "#1f5a14", "#3f9a24", "#7fd83c", "#e4ffb0"],
  volatil: ["#160c26", "#43257a", "#6f48b4", "#a98ae6", "#f0e6ff"],
};
const CORPO = {   // meia largura de cada linha do bojo, de cima para baixo
  verde: [7, 9, 10, 11, 11, 11, 11, 11, 11, 11, 11, 11, 10, 10, 9],
  volatil: [8, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 8],
};
const CAVEIRA = [
  "..wwwww..",
  ".wwwwwww.",
  "wwwwwwwww",
  "wkkwwwkkw",
  "wkkkwkkkw",
  "wwkwkwkww",
  ".wwwkwww.",
  "..wwwww..",
  "..wkwkw..",
];
const p = (cx, cor, x, y, w = 1, h = 1) => { cx.fillStyle = cor; cx.fillRect(x, y, w, h); };

// quadro: "repouso", "aviso" (ferve, a rolha salta), "racha" ou "cacos"
export function pintarVeneno(cx, sub, quadro = "repouso") {
  const s = sub === "volatil" ? "volatil" : "verde", [o, d, m, l, b] = CORES[s], c = 11, aviso = quadro === "aviso";
  if (quadro === "cacos") {
    for (const [x, y, w] of [[2, 23, 18], [4, 22, 13], [7, 21, 6]]) p(cx, y === 23 ? d : m, x, y, w, 1);
    p(cx, l, 5, 22, 4); p(cx, l, 13, 23, 3);
    for (const [x, y] of [[1, 20], [5, 18], [15, 19], [18, 21], [10, 16]]) { p(cx, o, x, y, 3, 3); p(cx, l, x + 1, y, 1, 2); p(cx, b, x + 1, y); }
    p(cx, "#f4ead0", 8, 19, 5, 3); p(cx, "#181014", 9, 20); p(cx, "#181014", 11, 20);   // pedaço do rótulo
    p(cx, "#4a2a12", 16, 15, 5, 4); p(cx, "#c08a4a", 17, 15, 3, 3); p(cx, "#e6b878", 17, 15, 3, 1);   // a rolha
    return;
  }
  const larg = CORPO[s], y0 = 10;
  larg.forEach((w, i) => {
    const y = y0 + i, fim = i === larg.length - 1;
    p(cx, o, c - w, y, w * 2, 1);
    if (fim) return;
    p(cx, m, c - w + 1, y, w * 2 - 2, 1); p(cx, d, c + w - 3, y, 2, 1); if (i > 11) p(cx, d, c - w + 1, y, w * 2 - 2, 1);
    p(cx, l, c - w + 1, y, i > 11 ? 1 : 2, 1);
  });
  p(cx, b, c - larg[2] + 2, y0 + 1, 3, 1); p(cx, b, c - larg[3] + 1, y0 + 2, 1, 5);
  // gargalo e lábio de vidro
  p(cx, o, c - 7, 7, 14, 3); p(cx, m, c - 6, 7, 12, 3); p(cx, l, c - 6, 7, 12, 1); p(cx, b, c - 5, 7, 3, 1); p(cx, d, c + 4, 8, 2, 2);
  // rolha: larga, mais alta que o gargalo
  const r = aviso ? -1 : 0;
  p(cx, "#3a1e0c", c - 6, 1 + r, 12, 6); p(cx, "#b87c3c", c - 5, 1 + r, 10, 5); p(cx, "#e8b874", c - 5, 1 + r, 10, 2); p(cx, "#f8dca4", c - 4, 1 + r, 5, 1); p(cx, "#7e4e20", c + 3, 3 + r, 2, 3);
  for (const [x, y] of [[-3, 4], [0, 3], [2, 5], [-1, 5]]) p(cx, "#7e4e20", c + x, y + r);
  if (aviso) p(cx, b, c - 5, 6, 10, 1);
  if (s === "volatil") { p(cx, "#e8dcc0", c - 7, 6, 1, 3); p(cx, "#e8dcc0", c + 6, 6, 1, 3); p(cx, "#c8b890", c - 1, 0 + (aviso ? 0 : 0), 2, 1); }
  else p(cx, "#a83428", c - 7, 9, 14, 1);   // fita vermelha
  // rótulo: moldura de papel e fundo preto, para a caveira saltar aos olhos
  p(cx, "#e8d29a", c - 7, 11, 14, 13); p(cx, "#a88848", c - 7, 23, 14, 1); p(cx, "#120a0e", c - 6, 12, 12, 11);
  CAVEIRA.forEach((t, y) => [...t].forEach((q, x) => { if (q === "w") p(cx, y > 6 ? "#dccca4" : "#fff8e4", c - 4 + x - 0, 13 + y); }));
  if (aviso) { for (const [x, y] of [[-6, 10], [3, 10], [-1, 10]]) p(cx, b, c + x, y, 2, 1); p(cx, "#ff5a3a", c - 3, 16, 2, 1); p(cx, "#ff5a3a", c + 2, 16, 2, 1); }   // os olhos acendem
  if (quadro === "racha") for (const [x, y] of [[-2, 10], [-1, 11], [0, 12], [-1, 13], [1, 13], [2, 14], [3, 15], [-2, 14], [-3, 15], [-4, 16], [4, 16], [5, 17], [-5, 17], [-6, 18]]) p(cx, "#ffffff", c + x, y);
}

// Frascos de poder, 14 × 19: redondos, sem caveira, com lacre dourado e o efeito desenhado no líquido.
export const PODER_W = 14, PODER_H = 19;
const PODERES = {
  enxofre: { cores: ["#2a0e08", "#8a2a10", "#e76624", "#ffb040", "#fff4c0"], sinal: ["...x...", "..xx...", "..xxx..", ".xx.xx.", ".x...x.", ".xx.xx.", "..xxx.."] },        // chama
  quintessencia: { cores: ["#160c26", "#43257a", "#6f48b4", "#a98ae6", "#f0e6ff"], sinal: ["xx.....", "..xx...", "x..xx..", ".x..xx.", "x..xx..", "..xx...", "xx....."] },   // arcos
};
export function pintarPoder(cx, nome) {
  const { cores: [o, d, m, l, b], sinal } = PODERES[nome];
  p(cx, "#3a1e0c", 4, 0, 6, 4); p(cx, "#d8a850", 5, 0, 4, 3); p(cx, "#fbe588", 5, 0, 4, 1);   // rolha dourada
  p(cx, o, 4, 4, 6, 2); p(cx, l, 5, 4, 4, 2); p(cx, b, 5, 4, 1, 2);
  [4, 6, 7, 7, 7, 7, 7, 7, 7, 6, 6, 5, 4].forEach((w, i) => {
    const y = 6 + i; p(cx, o, 7 - w, y, w * 2, 1); if (i === 12) return;
    p(cx, i < 2 ? l : m, 8 - w, y, w * 2 - 2, 1); if (i > 8) p(cx, d, 8 - w, y, w * 2 - 2, 1);
    p(cx, d, 5 + w, y, 1, 1); p(cx, l, 8 - w, y, 1, 1);
  });
  sinal.forEach((t, y) => [...t].forEach((q, x) => { if (q === "x") p(cx, b, 4 + x, 9 + y); }));
  p(cx, "#ffffff", 3, 8, 1, 2);
}
