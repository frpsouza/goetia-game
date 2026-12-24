// Poço de ácido, pintado por poça inteira: líquido que ferve em camadas, bolhas que sobem, incham e estouram na superfície,
// espuma nas bordas, luz nas pedras e vapor. Só desenho: o contato, a bolha solta e a coluna de vapor ficam em jogo.js e entidades.js.

const T = 16;
export const SOBRA = 12;          // px acima do bloco, para as bolhas que incham
const SUPERFICIE = 4, QPS = 15;   // linha média do líquido dentro do bloco; quadros por segundo da animação
const cor = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const RAMPA = ["#0c1a06", "#1d3208", "#2b4e03", "#417006", "#5d9d01", "#75b704"].map(cor);   // fundo → topo
const CLARO = cor("#d0ea2d"), CREME = cor("#e8ffb0"), CONTORNO = cor("#2b4e03"), MEIO = cor("#75b704");
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);
const azar = (a, b) => { let v = (Math.imul(a + 17, 374761393) ^ Math.imul(b + 5, 668265263)) >>> 0; v = Math.imul(v ^ (v >>> 13), 1274126177) >>> 0; return ((v ^ (v >>> 16)) >>> 0) / 4294967296; };

// Altura da superfície, em px a partir do topo do bloco, na coluna x do mundo.
export const onda = (x, t) => SUPERFICIE + Math.round(Math.sin(x * 0.21 - t * 2.1) * 0.9 + Math.sin(x * 0.083 + t * 1.3) * 0.9);

// Bolhas da poça no instante t. Cada uma nasce no fundo, sobe crescendo, incha na superfície e estoura.
export function bolhasDaPoca(x0, w, d, t) {
  const lista = [], n = Math.max(3, Math.round(w / 6));
  for (let i = 0; i < n; i++) {
    const ciclo = 1.5 + azar(i, x0) * 1.9, total = t / ciclo + azar(x0, i) * 7, volta = Math.floor(total), f = total - volta;
    const s = azar(volta * 31 + i, x0), raio = s < 0.5 ? 1 + s * 2 : s < 0.85 ? 2.4 + s : 4 + s;   // muitas miúdas, poucas grandes
    const x = 3 + azar(volta, i * 13 + x0) * (w - 6);
    if (f < 0.6) lista.push({ x: x + Math.sin(t * 5 + i) * 1.2, y: d - 2 - (f / 0.6) * (d - 6 - SUPERFICIE), r: raio * (0.45 + 0.55 * f / 0.6), fase: "sobe" });
    else if (f < 0.88) lista.push({ x, y: SUPERFICIE + 1, r: raio * (0.8 + 0.7 * (f - 0.6) / 0.28), fase: "incha" });
    else lista.push({ x, y: SUPERFICIE, r: raio * 1.5, fase: "estoura", f: (f - 0.88) / 0.12 });
  }
  return lista;
}

// Pinta em `dados` (ImageData de w × (d + SOBRA)). x0 = posição da poça no mundo.
export function pintarPoca(dados, x0, w, d, t) {
  const px = dados.data, H = d + SOBRA; px.fill(0);
  const pinta = (x, y, c, a = 255) => { x |= 0; if (x < 0 || x >= w || y < 0 || y >= H) return; const i = ((y | 0) * w + x) * 4; px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2]; px[i + 3] = a; };
  for (let x = 0; x < w; x++) {
    const xw = x0 + x, s = onda(xw, t);
    const beira = Math.max(0, 5 - Math.min(x, w - 1 - x));   // espuma se junta na borda da pedra
    for (let y = s; y < d; y++) {
      const u = (y - s) / (d - s);
      const giro = Math.sin(xw * 0.13 + t * 0.8 + 2.2 * Math.sin(y * 0.2 - t * 1.1)) * Math.sin(y * 0.27 + t * 1.5 + xw * 0.06);   // correntes quentes que sobem
      const v = (1 - u) * 4.4 + giro * 1.5 + BAYER[(y & 3) * 4 + (xw & 3)] * 0.9;
      pinta(x, y + SOBRA, RAMPA[Math.max(0, Math.min(5, Math.round(v)))]);
    }
    // película clara, com espuma que anda
    const espuma = Math.sin(xw * 0.55 + t * 1.7) + Math.sin(xw * 0.23 - t * 1.1) + azar(xw, 3) * 0.8;
    pinta(x, s + SOBRA, espuma > 0.9 ? CREME : CLARO); pinta(x, s + 1 + SOBRA, espuma > 1.3 ? CLARO : MEIO);
    if (espuma > 1.5 || beira > 3) pinta(x, s - 1 + SOBRA, espuma > 1.9 ? CREME : CLARO);
    for (let j = 1; j < beira - 2; j++) pinta(x, s - 1 - j + SOBRA, azar(xw + Math.floor(t * 5), j) > 0.45 ? CLARO : MEIO);
  }
  for (const b of bolhasDaPoca(x0, w, d, t)) {
    const cy = b.y + SOBRA + (b.fase === "sobe" ? 0 : onda(x0 + b.x, t) - SUPERFICIE);
    if (b.fase === "estoura") {   // coroa de gotas e anel na película
      const abre = b.r * (0.8 + b.f), sobe = Math.sin(Math.PI * (0.25 + 0.75 * b.f)) * (b.r + 3);
      for (const q of [-1, -0.5, 0.5, 1]) pinta(b.x + q * abre, cy - sobe * (1.2 - Math.abs(q) * 0.5), q === 1 || q === -1 ? CLARO : CREME);
      for (let i = -Math.round(abre); i <= abre; i++) if (Math.abs(i) > abre - 2) pinta(b.x + i, cy + 1, CREME);
      continue;
    }
    const R = Math.ceil(b.r);
    if (b.r < 1.3) { pinta(b.x, cy, CLARO); if (b.r > 0.9) pinta(b.x + 1, cy, MEIO); continue; }
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      const q = Math.hypot(i, j); if (q > b.r + 0.3) continue;
      if (b.fase === "incha" && j > 1) continue;   // só a cúpula sai do líquido
      if (q > b.r - 0.8) pinta(b.x + i, cy + j, j < 0 || i < 0 ? CLARO : MEIO);
      else pinta(b.x + i, cy + j, b.fase === "incha" ? (j < -b.r * 0.2 ? MEIO : RAMPA[4]) : RAMPA[3], b.fase === "incha" ? 235 : 255);
    }
    if (b.fase === "incha") for (let i = -R; i <= R; i++) if (Math.abs(i) <= b.r) pinta(b.x + i, cy + 2, CONTORNO);
    pinta(b.x - b.r * 0.4, cy - b.r * 0.45, CREME); if (b.r > 3) { pinta(b.x - b.r * 0.4 + 1, cy - b.r * 0.45, CREME); pinta(b.x - b.r * 0.4, cy - b.r * 0.45 + 1, CREME); }
  }
}
export const quadroDaPoca = t => Math.floor(t * QPS) / QPS;

// Bolha solta, 14 × 14: contorno claro, corpo translúcido, reflexo e uma caveira. Letal ao toque.
export const BOLHA_SOLTA = [
  "....OOOOOO....",
  "..OOggggggOO..",
  ".OgHHgggggggO.",
  ".OgHgggggggdO.",
  "OggggwwwwwggdO",
  "OgggwwwwwwwgdO",
  "OgggwkkwkkwgdO",
  "OgggwkkwkkwgdO",
  "OggggwwkwwggdO",
  "OggggwwwwwgddO",
  ".OgggwkwkwgdO.",
  ".OgggggggggdO.",
  "..OOddddddOO..",
  "....OOOOOO....",
];
