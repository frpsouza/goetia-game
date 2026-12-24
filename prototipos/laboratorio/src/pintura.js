// Desenho provisório, feito em código, das máquinas grandes, do golem, dos homúnculos soltos e da decoração de manuscritos.
// As pranchas ARTE-022 a ARTE-029 (montar_grandes.py) são desenhadas por cima destas funções quando os atlas carregam;
// o desenho em código fica de reserva. Tudo o que não se mexe é pintado uma vez e guardado.

import { origem } from "./mundo.js";
import { RODA, PELICANO, PILAO, PARAFUSO, VENTOS, GOLEM, anguloDaRoda } from "./grandes.js";

const PI = Math.PI, { sin, cos, round: rnd, sqrt, max, min, floor } = Math;
const tela = (w, h) => { const q = document.createElement("canvas"); q.width = w; q.height = h; return q; };
const LAT = ["#2a1608", "#6a3c14", "#a8692a", "#e0a24a", "#ffe0a0"], FER = ["#14121a", "#33303c", "#5a5866", "#8c8a98", "#c8c8d4"];
const MAD = ["#1c100a", "#4a2c16", "#7a5028", "#a87440", "#d0a060"], VID = ["#16323a", "#2f6a74", "#6ab0b4", "#c0ecec"], TIJ = ["#1c1420", "#6e3a30", "#8a4a38", "#b0644a"];
const BAR = ["#24160e", "#5a3a26", "#7e563a", "#a87a54", "#cca078"];

// efeito() do desenho.js: false quando o atlas da peça não carregou
let arte = () => false, tem = () => false;
export function usarArte(f, t) { arte = f; tem = t; }

// ---------- pincéis de pixel ----------
let c;
const R = (k, x, y, w = 1, h = 1) => { c.fillStyle = k; c.fillRect(rnd(x), rnd(y), rnd(w), rnd(h)); };
const discos = new Map();
function disco(k, r) {
  r = rnd(r * 4) / 4;   // poucos tamanhos, para o cache não crescer sem fim
  const id = k + r; let d = discos.get(id);
  if (!d) {
    const n = Math.ceil(r) * 2 + 1, o = n >> 1; d = tela(n, n); const x = d.getContext("2d"); x.fillStyle = k;
    for (let j = -o; j <= o; j++) { const q = r * r - j * j; if (q < 0) continue; const w = floor(sqrt(q) + 0.3); x.fillRect(o - w, o + j, 2 * w + 1, 1); }
    discos.set(id, d);
  }
  return d;
}
const D = (k, x, y, r) => { const d = disco(k, r); c.drawImage(d, rnd(x) - (d.width >> 1), rnd(y) - (d.height >> 1)); };
const L = (k, x0, y0, x1, y1, e = 1) => { const n = max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))); for (let i = 0; i <= n; i++) R(k, x0 + (x1 - x0) * i / n - e / 2, y0 + (y1 - y0) * i / n - e / 2, e, e); };
const A = (k, x, y, r, a0, a1, e = 1) => { const n = Math.ceil(Math.abs(a1 - a0) * r); for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; R(k, x + cos(a) * r - e / 2, y + sin(a) * r - e / 2, e, e); } };
const az = (a, b = 0) => { let v = (Math.imul(a + 17 | 0, 374761393) ^ Math.imul(b + 5 | 0, 668265263)) >>> 0; v = Math.imul(v ^ v >>> 13, 1274126177) >>> 0; return ((v ^ v >>> 16) >>> 0) / 4294967296; };
const alfa = (a, f) => { const g = c.globalAlpha; c.globalAlpha = g * a; f(); c.globalAlpha = g; };
const tab = (x, y, w) => { R(MAD[0], x - 1, y - 1, w + 2, 7); R(MAD[3], x, y, w, 2); R(MAD[2], x, y + 2, w, 2); R(MAD[1], x, y + 4, w, 1); R(FER[2], x, y, 3, 5); R(FER[2], x + w - 3, y, 3, 5); };
const chama = (x, y, t, h, n) => { for (let i = 0; i < n; i++) { const a = h * (0.5 + 0.5 * Math.abs(sin(t * 9 + i * 1.9))); R("#c8401c", x + i * 3 - n * 1.5, y - a, 3, a); R("#ffa030", x + i * 3 - n * 1.5, y - a * 0.6, 3, a * 0.6); R("#fff0a0", x + i * 3 - n * 1.5 + 1, y - a * 0.3, 1, a * 0.3); } };
const vapor = (x, y, t, h, n, k = "#c8d4d8") => { for (let i = 0; i < n; i++) { const u = (i / n + t * 0.6) % 1; alfa(0.5 * (1 - u), () => D(k, x + sin(u * 7 + i) * 6 * u, y - u * h, 2 + u * 6)); } };
function curva(ps, r) {
  const o = [ps[0]];
  for (let i = 1; i < ps.length - 1; i++) {
    const [p, q, s] = [ps[i - 1], ps[i], ps[i + 1]], u = Math.hypot(p[0] - q[0], p[1] - q[1]), v = Math.hypot(s[0] - q[0], s[1] - q[1]), k = min(r, u / 2, v / 2);
    const a = [q[0] + (p[0] - q[0]) * k / u, q[1] + (p[1] - q[1]) * k / u], b = [q[0] + (s[0] - q[0]) * k / v, q[1] + (s[1] - q[1]) * k / v];
    for (let j = 0; j <= 6; j++) { const t = j / 6; o.push([(1 - t) ** 2 * a[0] + 2 * t * (1 - t) * q[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * q[1] + t * t * b[1]]); }
  }
  o.push(ps[ps.length - 1]);
  const f = []; for (let i = 0; i < o.length - 1; i++) { const [a, b] = [o[i], o[i + 1]], n = max(1, rnd(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2)); for (let j = 0; j < n; j++) f.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]); }
  return f;
}
const tubo = (P, r) => { for (const [k, q] of [["#0c1c22", r + 1], [VID[0], r], [VID[1], r - 1], [VID[0], r - 2.2]]) for (const p of P) D(k, p[0], p[1], q); P.forEach((p, i) => { if (i % 9 < 6) R(VID[3], p[0] - r * 0.4, p[1] - r * 0.6); }); };
function engr(x, y, r, dentes, a, k = LAT) {
  for (const [q, e, l] of [[k[0], 2.6, 4], [k[2], 1.5, 3]]) for (let i = 0; i < dentes; i++) { const g = a + i * 2 * PI / dentes; for (let j = 0; j < l; j++) D(q, x + cos(g) * (r + j - 1), y + sin(g) * (r + j - 1), e); }
  D(k[0], x, y, r + 1); D(k[2], x, y, r); D(k[1], x, y, r - 3);
  for (let i = 0; i < 4; i++) { const q = a + i * PI / 2; L(k[2], x, y, x + cos(q) * (r - 3), y + sin(q) * (r - 3), 3); }
  A(k[3], x, y, r - 1, PI, PI * 1.7); D(k[3], x, y, 3); D(k[0], x, y, 1);
}
const sol = (x, y, r) => {
  for (let i = 0; i < 12; i++) { const a = i * PI / 6; L(i % 2 ? LAT[2] : LAT[3], x + cos(a) * r, y + sin(a) * r, x + cos(a) * (r + (i % 2 ? 3 : 5)), y + sin(a) * (r + (i % 2 ? 3 : 5)), 2); }
  D(LAT[1], x, y, r + 1); D(LAT[3], x, y, r); D(LAT[4], x - 1, y - 1, r - 3); R(LAT[1], x - r * 0.45, y - 2, 3, 2); R(LAT[1], x + r * 0.25, y - 2, 3, 2); R(LAT[1], x - 2, y + r * 0.4, 5, 1); R(LAT[2], x, y - 1, 1, 4);
};
const lua = (x, y, r) => { D(FER[1], x, y, r + 1); D(FER[4], x, y, r); D(FER[1], x + r * 0.55, y - 1, r * 0.8); R(FER[1], x - r * 0.6, y - 2, 2, 2); };

// Peça parada: pintada uma vez num quadro w × h com a origem em (ox, oy).
const pecas = new Map();
function peca(id, w, h, ox, oy, f) {
  let q = pecas.get(id);
  if (!q) { q = tela(w, h); const antes = c; c = q.getContext("2d"); c.translate(ox, oy); f(); c = antes; pecas.set(id, q); }
  return (x, y) => c.drawImage(q, rnd(x) - ox, rnd(y) - oy);
}
const vista = (id, w, h, ox, oy, f, x, y) => peca(id, w, h, ox, oy, f)(x, y);

// ---------- corpo de homúnculo (s = escala; 1 = 13 px) ----------
function figura(x, y, s, t, { olhar = -1, corre = false, terra = true } = {}) {
  const p = terra ? ["#3a2010", "#8a5a34", "#b88858", "#dcb080"] : ["#5a3a30", "#b88068", "#dca890", "#f4d0b8"], b = corre ? Math.abs(sin(t * 14)) * -s : sin(t * 2) * s * 0.5, pe = corre ? sin(t * 14) * s * 2 : 0;
  for (const q of [-1, 1]) L(p[0], x + q * s, y - s * 2 + b, x + q * s * 1.4 + pe * q, y - s * 0.6, s * 1.5);
  L(p[0], x, y - s * 5 + b, x, y - s * 2 + b, s * 3.4 + 2); L(p[1], x, y - s * 5 + b, x, y - s * 2 + b, s * 3.4);
  for (const q of [-1, 1]) L(p[1], x + q * s * 1.8, y - s * 4.6 + b, x + q * s * 3.4 + olhar * s, y - s * (corre ? 4.6 : 2.8) + b, max(1, s * 1.2));
  D(p[0], x, y - s * 8 + b, s * 3.6 + 1); D(p[2], x, y - s * 8 + b, s * 3.6); D(p[3], x - s, y - s * 9.2 + b, s * 1.5);
  for (const q of [-1, 1]) { const e = max(2, s * 1.8); R("#fff", x + olhar * s + q * s * 1.6 - e / 2, y - s * 8.6 + b, e, e); R("#181014", x + olhar * s * 1.4 + q * s * 1.6 - e / 4, y - s * 8.3 + b, max(1, e / 2), max(1, e / 2)); }
  R(p[0], x + olhar * s - s, y - s * 6 + b, s * 2.4, max(1, s * 0.6));
  for (let i = -1; i < 2; i++) L(i ? "#417006" : "#75b704", x + i * s * 0.6, y - s * 11.2 + b, x + i * s * 2.4, y - s * (13.6 - Math.abs(i)) + b, max(1, s * 0.8));
}

// ---------- golem ----------
const LETRAS = [["####", ".#.#", ".#.#", ".#.#", "##.#"], ["#.##", ".#.#", "##.#", "#..#", "#.##"], ["#..#", "##.#", ".##.", "#.##", "#..#"]];   // tav, mem, álef (lê-se da direita para a esquerda)
function bloco(x, y, w, h, s) {
  R(BAR[0], x - 1, y - 1, w + 2, h + 2); R(BAR[2], x, y, w, h); R(BAR[3], x, y, w, 2); R(BAR[3], x, y, 2, h); R(BAR[1], x, y + h - 2, w, 2); R(BAR[1], x + w - 2, y + 2, 2, h - 2);
  for (let i = 0; i < w * h / 80; i++) R(az(i, s + 3) < 0.5 ? BAR[1] : BAR[4], x + 3 + az(i, s) * (w - 8), y + 3 + az(s, i) * (h - 7), 2 + az(i, 9) * 3, 1);
}
function golem(e, t) {
  const x = rnd(e.x), y = e.y, j = rnd(e.joelho * 46), ativo = !["apagado", "desfeito", "dorme"].includes(e.fase), resp = ativo ? rnd(sin(t * 2.2)) : 0, o = e.olhar;
  const ART = tem("golem-tronco");
  // peça pelo canto de cima à esquerda; esp espelha (a peça continua ocupando X..X+w)
  const pc = (id, w, h, s, X, Y, esp = false) => {
    const n = ART && { punho: "golem-punho", braco: "golem-braco", mao: "golem-mao", quadril: "golem-quadril", tronco: "golem-tronco", ombro: "golem-ombro", ombro2: "golem-ombro" }[id];
    if (n) arte(n, 0, esp ? X + w : X, Y, { espelho: esp }); else vista("gol-" + id, w + 2, h + 2, 1, 1, () => bloco(0, 0, w, h, s), X, Y);
  };
  const braco = (lado, sobe) => {   // sobe: 1 erguido, 0 caído ao lado, −1 punho no chão
    const ox = x + lado * 27, oy = y - 80 + j + resp;
    if (sobe < 0) { const px = x + lado * GOLEM.braco * -sobe + lado * 27 * (1 + sobe); if (ART) { const ax = ox, ay = oy + 6, rot = Math.atan2(y - 22 - ay, px - ax) - PI / 2; arte("golem-braco", 0, ax - 7.5 * cos(rot), ay - 7.5 * sin(rot), { rot, escalaY: Math.hypot(px - ax, y - 22 - ay) / 34 }); }
      else { L(BAR[0], ox, oy + 6, px, y - 22, 17); L(BAR[2], ox, oy + 6, px, y - 22, 15); L(BAR[3], ox - 5, oy + 6, px - 5, y - 24, 2); }
      pc("punho", 30, 26, 6, px - 15, y - 26, lado > 0); }
    else { const py = oy + 16 - sobe * 52; pc("braco", 15, 34, 5, ox - 7, min(oy, py), lado > 0); pc("mao", 24, 22, 7, ox - 12, min(y - 22, sobe > 0.5 ? py - 14 : max(oy + 28, py) + 4), lado > 0); }
  };
  braco(-o, 0);
  for (const s of [-1, 1]) {
    const alt = 40 - min(j, 28), X = x + s * 13 - 9;
    if (!ART) { pc("perna" + alt, 18, alt, 4 + s, X, y - alt); continue; }
    if (alt <= 20) { arte("golem-perna-dobrada", 0, s > 0 ? X + 18 : X, y - 14, { espelho: s > 0 }); continue; }
    c.save(); c.beginPath(); c.rect(X - 2, y - alt, 22, alt); c.clip(); arte("golem-perna", 0, s > 0 ? X + 18 : X, y - 40, { espelho: s > 0 }); c.restore();   // a perna entra no quadril
  }
  pc("quadril", 38, 14, 8, x - 19, y - 52 + min(j, 28) + resp); pc("tronco", 52, 44, 1, x - 26, y - 90 + j + resp);
  const fy = y - 68 + j + resp;
  if (ART) {
    if (ativo) arte("golem-fogo", floor(t * 8) % 3, x, y - 90 + j + resp + 35);
    const hy = y - GOLEM.h + j + resp + (j > 40 ? 6 : 0); arte("golem-cabeca", ativo ? 0 : 1, x - 15, hy);
    letras(e, x, hy, ativo, t);
    pc("ombro", 24, 18, 9, x - o * 28 - 12, y - 94 + j + resp, o < 0); braco(o, e.braco); pc("ombro2", 24, 18, 10, x + o * 28 - 12, y - 94 + j + resp, o > 0);
    return;
  }
  D(BAR[0], x, fy, 12); D(ativo ? "#4a1408" : "#1a0a06", x, fy, 10); if (ativo) chama(x, fy + 8, t, 14, 5); A(BAR[4], x, fy, 11, PI, PI * 1.8);
  if (ativo) { L("#ff9a40", x - 20, fy - 16, x - 13, fy - 6); L("#ff9a40", x + 14, fy + 8, x + 20, fy + 16); }
  const hy = y - GOLEM.h + j + resp + (j > 40 ? 6 : 0); pc("cabeca", 30, 28, 2, x - 15, hy);
  const ol = ativo ? "#ffd070" : "#3a2416"; for (const q of [-7, 4]) { R("#1a0a06", x + q + o, hy + 15, 5, 4); R(ol, x + q + o + 1, hy + 16, 3, 2); } R(BAR[0], x - 6 + o, hy + 23, 12, 1);
  letras(e, x, hy, ativo, t);
  pc("ombro", 24, 18, 9, x - o * 28 - 12, y - 94 + j + resp); braco(o, e.braco); pc("ombro2", 24, 18, 10, x + o * 28 - 12, y - 94 + j + resp);
}
// emet na testa; sem o álef (a última letra da lista), met
function letras(e, x, hy, ativo, t) {
  const pisca = e.fase === "acorda" && floor(t * 8) % 2;
  LETRAS.forEach((g, i) => { if (i === 2 && !ativo && !pisca) return; g.forEach((l, m) => [...l].forEach((q, k) => { if (q === "#") R(e.piscar > 0 ? "#ffffff" : ativo || pisca ? "#fff0a0" : "#a8692a", x - 8 + i * 6 + k, hy + 6 + m); })); });
  if (ativo) alfa(0.16 + 0.08 * sin(t * 4), () => D("#ffe08a", x, hy + 8, 11));
}

// ---------- máquinas ----------

const PINTAR = {
  roda(e, est) {
    const x = e.x, y = e.eixo, r = RODA.raio, a = anguloDaRoda(est), t = est.t, pe = e.y - y;
    if (tem("roda-aro")) {
      arte("roda-cavalete", 0, x, y - 4, { escalaY: (pe + 4) / 90 });
      for (let i = 0; i < 8; i++) arte("roda-raio", 0, x, y, { rot: a + i * PI / 4 });
      arte("roda-aro", 0, x, y, { rot: a }); arte("roda-cubo", 0, x, y, { rot: -a * 2 }); return;
    }
    vista("roda-pe" + pe, 60, pe + 4, 30, 0, () => { for (const s of [-1, 1]) { L(MAD[0], 0, 0, s * 24, pe, 7); L(MAD[2], 0, 0, s * 24, pe, 5); L(MAD[3], -1, 0, s * 24 - 1, pe, 1); } }, x, y);
    for (let i = 0; i < 8; i++) { const q = a + i * PI / 4; L(MAD[0], x, y, x + cos(q) * r, y + sin(q) * r, 4); L(MAD[2], x, y, x + cos(q) * r, y + sin(q) * r, 2); }
    vista("roda-aro", 130, 130, 65, 65, () => { for (const q of [r, r - 9]) { A(MAD[0], 0, 0, q, 0, 2 * PI, 5); A(MAD[2], 0, 0, q, 0, 2 * PI, 3); A(MAD[4], 0, 0, q - 1, PI, PI * 1.8); } }, x, y);
    engr(x, y, 12, 10, -a * 2); void t;
  },
  "roda-prateleira"(e) {
    if (arte("roda-prateleira", 0, e.x, e.y)) { if (e.i % 2 === 0) arte("roda-livros", e.i / 2, e.x + 8, e.y); return; }
    vista("prat" + e.i, 40, 24, 3, 17, () => {
      tab(0, 0, RODA.w); D(LAT[3], RODA.w / 2, -1, 2);
      if (e.i % 2 === 0) for (let j = 0; j < 3; j++) { const h = 7 + az(e.i, j) * 6; R(["#7e2a24", "#2e4a6c", "#8a5e24", "#54305e"][(e.i / 2 + j) % 4], 2 + j * 4, -h, 3, h); R("#e2b85a", 2 + j * 4, -h + 2, 3, 1); }
    }, e.x, e.y);
  },
  pelicano(e, est) {
    const ART = tem("pelicano-fundo"), x = e.x, y = e.y, t = est.t, cy = ART ? y - 61 : y - 58, r = ART ? 38 : 40, gw = ART ? 22 : 24, nv = y - PELICANO.baixo - (PELICANO.alto - PELICANO.baixo) * e.nivel + 6, topo = y - 156, fogo = e.fase === "sobe" || e.fase === "alto";
    const meia = yy => { const d = yy - cy, b = Math.abs(d) < r ? sqrt(r * r - d * d) : 0; return yy < cy - 20 ? max(b, gw) : b; };
    if (ART) { arte("pelicano-fundo", 0, x - 4, y - 19); arte("pelicano-base", 0, x, y); }   // o vão da frente fica 4 px à direita do centro da prancha
    else vista("pel-fundo", 190, 176, 95, 168, () => {
      const Y = -58; for (const s of [-1, 1]) tubo(curva([[s * 20, -146], [s * 74, -146], [s * 74, -36], [s * 36, -44]], 22), 6);
      D("#0c1c22", 0, Y, r + 2); R("#0c1c22", -26, -158, 52, 80); R(VID[0], -24, -156, 48, 80); D(VID[0], 0, Y, r); R(LAT[1], -28, -160, 56, 5); R(LAT[3], -28, -160, 56, 1);
      R(LAT[0], -42, -20, 84, 21); R(LAT[1], -40, -19, 80, 19); R(LAT[3], -40, -19, 80, 1); R(FER[0], -15, -15, 30, 15); for (const q of [-36, 34]) R(LAT[4], q, -14, 2, 2);
    }, x, y);
    c.save(); c.globalAlpha *= 0.82;
    for (let yy = rnd(cy + r - 1); yy >= nv; yy--) { const w = meia(yy) - 2, u = (yy - nv) / 90; if (w > 0) R(u < 0.03 ? "#ffe0a0" : u < 0.35 ? "#d8862a" : u < 0.7 ? "#a8501a" : "#6a2c10", x - w, yy, 2 * w, 1); }
    c.restore();
    for (let i = 0; i < 12; i++) { const u = (t * (fogo ? 0.7 : 0.25) + az(i)) % 1, yy = cy + r - 6 - u * (cy + r - 10 - nv), w = meia(yy) - 5; if (w > 2) D("#ffd070", x + (az(i, 2) * 2 - 1) * w, yy, 1 + az(i, 4) * (fogo ? 2 : 1)); }
    chama(x, y - 1, t, fogo ? 13 : 5, 9);
    if (fogo) for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const u = (t * 0.5 + i / 5) % 1; D("#e8b040", x + s * (u < 0.33 ? 20 + u * 162 : 74), y - (u < 0.33 ? 146 : 146 - (u - 0.33) * 150), 2); }
    alfa(0.8, () => vapor(x, topo, t, 16, fogo ? 7 : 3));
  },
  rolha(e, est) {
    if (tem("pelicano-rolha")) { arte("pelicano-rolha", 0, e.x, e.y); arte("pelicano-frente", 0, e.pai.x - 4, e.pai.y - 19); return; }
    vista("rolha", 50, 14, 3, 2, () => { R(MAD[0], -1, -1, 46, 13); R("#c08a4a", 0, 0, 44, 11); R("#e6b878", 0, 0, 44, 2); for (let i = 0; i < 8; i++) R("#7e4e20", 3 + i * 5, 4 + (i % 3) * 2, 2, 1); }, e.x, e.y);
    const x = e.pai.x, y = e.pai.y;   // reflexos do vidro por cima da rolha
    vista("pel-vidro", 90, 160, 45, 158, () => { A(VID[2], 0, -58, 40, PI * 0.55, PI * 1.35, 2); A(VID[3], 0, -58, 36, PI * 0.95, PI * 1.25, 2); R(VID[2], -25, -154, 1, 64); R(VID[3], -21, -148, 2, 34); R(VID[2], 24, -154, 1, 64); }, x, y); void est;
  },
  turbina(e, est) {   // busto que sopra para a esquerda, roda de pás e eixo até os pilões
    const x = e.x, y = e.y, t = est.t, liga = !(e.desligada > 0), rx = x - 52, ry = y - 84;
    const pil = est.entidades.filter(o => o.tipo === "pilao" && o.sala === e.sala), fim = pil.length ? min(...pil.map(p => p.x)) - 6 : rx - 60;
    R(FER[0], fim, ry - 3, rx - fim, 7); R(FER[2], fim, ry - 2, rx - fim, 3); R(FER[4], fim, ry - 2, rx - fim, 1);
    if (tem("turbina-caldeira")) {
      arte("turbina-caldeira", 0, x, y); arte("turbina-cabeca", liga ? (floor(t * 1.2) % 4 === 0 ? 1 : 2) : 0, x, y - 64); arte("turbina-registro", 0, x + 18, y - 40);
      if (liga) for (let i = 0; i < 10; i++) { const u = (i / 10 + t * 1.4) % 1; alfa(0.7 * (1 - u * 0.6), () => D("#d8e4e8", x - 24 - u * 18, y - 78 + sin(i * 3 + t * 9) * u * 5, 2 + u * 3)); }
      chama(x, y - 10, t, liga ? 12 : 4, 6);
      arte("turbina-roda", 0, rx, ry, { rot: -e.giro }); return;
    }
    vista("busto", 64, 116, 36, 114, () => {
      R(LAT[0], -21, -54, 44, 54); R(LAT[1], -19, -52, 40, 52); R(LAT[3], -19, -52, 40, 1); for (const q of [-46, -8]) for (let i = 0; i < 5; i++) R(LAT[4], -16 + i * 8, q, 2, 2); R(FER[0], -11, -26, 24, 18);
      D(LAT[0], 0, -76, 24); D(LAT[2], 0, -76, 22); D(LAT[3], 5, -82, 12); D(LAT[1], -21, -70, 7); D(FER[0], -24, -70, 4); for (let i = 0; i < 6; i++) A(LAT[1], -16 + i * 8, -96, 6, PI, 2 * PI, 3);
      R(LAT[0], -13, -84, 8, 3); R(LAT[0], 3, -84, 8, 3); R(LAT[1], -4, -78, 4, 9); R(FER[1], 14, -44, 8, 8); D("#a02a2a", 18, -40, 4); D("#e05a3a", 17, -41, 1.5);
    }, x, y);
    if (liga) { R("#ff9a30", x - 11, y - 83, 4, 2); R("#ff9a30", x + 5, y - 83, 4, 2); for (let i = 0; i < 10; i++) { const u = (i / 10 + t * 1.4) % 1; alfa(0.7 * (1 - u * 0.6), () => D("#d8e4e8", x - 30 - u * 22, y - 72 + sin(i * 3 + t * 9) * u * 5, 2 + u * 3)); } }
    chama(x + 1, y - 9, t, liga ? 14 : 4, 7);
    for (let i = 0; i < 10; i++) { const q = -e.giro + i * PI / 5; L(MAD[0], rx, ry, rx + cos(q) * 26, ry + sin(q) * 26, 3); D(MAD[0], rx + cos(q) * 25, ry + sin(q) * 25, 5); D(MAD[3], rx + cos(q) * 25, ry + sin(q) * 25, 3.75); }
    D(MAD[0], rx, ry, 15); D(MAD[2], rx, ry, 13); engr(rx, ry, 8, 8, -e.giro);
  },
  pilao(e, est) {
    const x = e.x + e.w / 2, y = e.y, treme = e.fase === "aviso" ? rnd(sin(est.t * 60)) : 0, teto = e.chao - 176, ry = e.chao - 84, g = e.pai?.giro || 0;
    if (tem("pilao-cabeca")) {
      c.save(); c.beginPath(); c.rect(x - 8, teto + 5, 16, y - teto - 3); c.clip();   // a haste corre pela viga: emenda de 32 em 32 px a partir da cabeça
      for (let yy = y - 30; yy > teto - 32; yy -= 30) arte("pilao-haste", 0, x + treme, yy);
      c.restore();
      arte("pilao-viga", 0, x, teto); arte("turbina-luva", 0, x - 9, ry); arte("pilao-came", 0, x - 9, ry, { rot: g + x });
      arte("pilao-cabeca", 0, x + treme, y); arte("pilao-bigorna", 0, x, e.chao); return;
    }
    R(MAD[1], x - 20, teto, 40, 6); R(MAD[3], x - 20, teto, 40, 1);
    R(MAD[0], x - 5 + treme, teto + 4, 11, y - teto - 4); R(MAD[2], x - 4 + treme, teto + 4, 9, y - teto - 4); R(MAD[4], x - 4 + treme, teto + 4, 2, y - teto - 4);
    L(LAT[0], x - 9, ry, x - 9 + cos(g + x) * 9, ry + sin(g + x) * 9, 6); L(LAT[2], x - 9, ry, x - 9 + cos(g + x) * 9, ry + sin(g + x) * 9, 4); D(LAT[3], x - 9, ry, 3);
    vista("pilao", 28, 40, 14, 2, () => { const w = PILAO.w, h = PILAO.h; R(FER[0], -w / 2 - 1, -1, w + 2, h + 1); R(FER[2], -w / 2, 0, w, h); R(FER[4], -w / 2, 0, w, 2); R(FER[3], -w / 2, 0, 2, h); R(FER[1], -w / 2, h - 5, w, 5); sol(0, 16, 4); }, x + treme, y);
    R(TIJ[0], x - 15, e.chao - 2, 30, 2); R(FER[2], x - 14, e.chao - 2, 28, 1);
  },
  parafuso(e, est) {
    const { x0, y0 } = e, { dx, dy, passo } = PARAFUSO, l = Math.hypot(dx, dy), ux = dx / l, uy = -dy / l, nx = -uy, ny = ux, gira = est.t * est.aj.grandes.parafuso_vel / passo;
    if (tem("parafuso-eixo")) {
      const ang = Math.atan2(uy, ux);
      for (const q of [l * 0.36, l * 0.74]) { const X = x0 + ux * q, Y = y0 + uy * q; arte("parafuso-escora", 0, X, Y, { escalaY: (y0 + 2 - Y) / 48 }); }
      for (let s = -6; s < l + 10; s += 32) arte("parafuso-eixo", 0, x0 + ux * (s + 16), y0 + uy * (s + 16), { rot: ang });
      for (let s = passo / 2; s < l; s += passo) { const f = (((s / passo - gira) * 4) % 4 + 4) % 4; arte("parafuso-pa", [0, 2, 1, 2][floor(f)], x0 + ux * s, y0 + uy * s, { rot: ang + PI / 2 }); }
      arte("parafuso-tina", floor(est.t * 3) % 2, x0, y0 + 2); arte("parafuso-engrenagem", 0, x0 + dx + 10, y0 - dy - 8, { rot: est.t * 1.4 }); return;
    }
    vista("par-eixo", dx + 60, dy + 90, 30, dy + 50, () => {
      for (const [q, r] of [[l * 0.36, 1], [l * 0.74, 1]]) { const X = ux * q, Y = uy * q; L(MAD[0], X, Y, X, 2, 7); L(MAD[2], X, Y, X, 2, 5); void r; }
      for (let s = -6; s < l + 10; s += 2) D(FER[0], ux * s, uy * s, 4); for (let s = -6; s < l + 10; s += 2) D(LAT[2], ux * s, uy * s, 2.5);
      R(MAD[0], -26, -10, 52, 12); R("#2e4a6c", -24, -8, 48, 10); R("#7a9cc8", -24, -8, 48, 1); R(MAD[2], -27, -10, 4, 12); R(MAD[2], 23, -10, 4, 12);   // tina com água no pé
    }, x0, y0);
    for (const [k, r] of [[MAD[0], 3.5], [null, 2.25]]) for (let s = 0; s < l; s += 2) { const f = (s / passo - gira) * 2 * PI, z = cos(f); if (z < 0) continue; const q = sin(f) * 15; D(k || (z > 0.6 ? MAD[4] : MAD[3]), x0 + ux * s + nx * q, y0 + uy * s + ny * q, r); }
    engr(x0 + dx + 10, y0 - dy - 8, 13, 10, est.t * 1.4); for (let i = 0; i < 3; i++) R("#c0dcf0", x0 - 18 + i * 14 + sin(est.t * 3 + i) * 3, y0 - 8, 6, 1);
  },
  "parafuso-degrau"(e) { if (!e.fora && !arte("parafuso-degrau", 0, e.x, e.y)) vista("degrau", 34, 10, 2, 2, () => tab(0, 0, PARAFUSO.w), e.x, e.y); },
  ventos(e, est) {
    const x = e.x, y = e.y, t = est.t, liga = !(e.desligada > 0);
    if (tem("forno-corpo")) {
      arte("forno-cupula", 0, x, y - 116); arte("forno-corpo", 0, x, y); arte("forno-aba", 0, x, y - 118);
      chama(x, y - 24, t, liga ? 16 : 5, 6); vapor(x, y - 160, t, 16, 4, "#8a8290");
      VENTOS.forEach((v, i) => {
        const on = liga && i === e.cabeca, tr = on && e.fase === "aviso" ? rnd(sin(t * 50)) : 0;
        arte("cara-" + v.sopro, on ? (e.fase === "aviso" ? 1 : e.fase === "sopro" ? 2 : 0) : 0, x + v.lado * 37 + tr, y - v.alto, { espelho: v.lado > 0 });
      });
      return;
    }
    vista("forno", 90, 176, 45, 174, () => {
      D(TIJ[0], 0, -128, 24); D(TIJ[2], 0, -128, 22); D(TIJ[3], -6, -134, 9); R(TIJ[0], -7, -172, 14, 26); R(TIJ[2], -6, -171, 12, 24); R(LAT[2], -8, -172, 16, 3);
      R(TIJ[0], -34, -118, 68, 118); for (let l = 0; l < 10; l++) for (let i = -1; i < 5; i++) { const a = max(-33, -33 + i * 17 + (l % 2) * 8), b = min(33, -33 + i * 17 + (l % 2) * 8 + 15); if (b > a) { R(az(l, i) < 0.4 ? TIJ[1] : TIJ[2], a, -117 + l * 12, b - a, 10); R(TIJ[3], a, -117 + l * 12, b - a, 1); } }
      R(LAT[1], -38, -118, 76, 7); R(LAT[3], -38, -118, 76, 2); R("#1a0a06", -14, -34, 28, 30); R(LAT[2], -16, -37, 32, 4); sol(0, -62, 8);
    }, x, y);
    chama(x, y - 5, t, liga ? 26 : 8, 8); vapor(x, y - 172, t, 16, 4, "#8a8290");
    VENTOS.forEach((v, i) => {
      const on = liga && i === e.cabeca, inch = on ? (e.fase === "aviso" ? 1 - e.t / est.aj.grandes.vento_aviso_s : e.fase === "sopro" ? 1 : 0) : 0, X = x + v.lado * 37, Y = y - v.alto, s = v.lado, tr = on && e.fase === "aviso" ? rnd(sin(t * 50)) : 0;
      D(LAT[0], X + tr, Y, 13 + inch * 2); D(LAT[2], X + tr, Y, 11.5 + inch * 2); D(LAT[3], X - 2 + tr, Y - 4, 5);
      for (let j = 0; j < 4; j++) D(LAT[1], X - s * (6 + j * 2) + tr, Y - 9 + j * 5, 4);
      R(LAT[0], X + s * 1 - 2, Y - 5, 4, inch ? 3 : 1); R(LAT[0], X + s * 7 - 2, Y - 5, 4, inch ? 3 : 1); D(inch ? ["#ff9a40", "#a8dcff", "#e8f0f4", "#c0a0ff"][i] : LAT[3], X + s * 6 + tr, Y + 4, 3 + inch * 2); D(FER[0], X + s * 11 + tr, Y + 4, 2 + inch);
    });
  },
  retorta(e, est) {
    const x = e.x, y = e.y, t = est.t, r = 36, cy = y - 16 - r;
    if (tem("retorta-vidro")) {
      const cy = y - 44; arte("retorta-base", 0, x, y);
      if (e.fase === "quebrada") { R("#8a3a5a", x - 26, y - 12, 52, 3); arte("retorta-cacos", 0, x, y - 8); return; }
      arte("retorta-vidro", 0, x, y - 8);
      for (let i = 0; i < 8; i++) { const u = (t * 0.3 + az(i)) % 1; D("#e8b0c8", x + (az(i, 2) * 2 - 1) * 22, cy + 28 - u * 30, 1 + az(i, 3)); }
      const k = min(2, floor(e.cresce * 3)); arte(["feto-p", "feto-m", "feto-g"][k], floor(t * 2) % 2, x + (e.cresce > 0.85 ? rnd(sin(t * 30)) : 0), cy + r - 6, { espelho: est.heroi.x > x });
      arte("retorta-frente", 0, x, y - 8);
      const rachas = max(est.aj.retorta.vida - e.vida, floor(e.cresce * 5) - 2); if (rachas > 0) arte("retorta-racha", min(2, rachas - 1), x, cy);
      if (e.piscar > 0) alfa(0.35, () => D("#ffffff", x, cy, r));
      return;
    }
    vista("ret-base", 100, 20, 50, 18, () => { R(MAD[0], -44, -17, 88, 17); R(MAD[2], -43, -16, 86, 16); R(MAD[4], -43, -16, 86, 2); for (let i = 0; i < 5; i++) R(MAD[1], -32 + i * 16, -13, 1, 12); }, x, y);
    if (e.fase === "quebrada") { for (let i = 0; i < 9; i++) { const a = PI * (0.05 + 0.9 * i / 8); L(VID[2], x + cos(a) * r, cy + sin(a) * r, x + cos(a) * r * 0.94 + 2, cy + sin(a) * r * 0.86 - (i % 2 ? 6 : 1), 2); } R("#8a3a5a", x - 26, y - 19, 52, 3); return; }
    vista("ret-vidro", 80, 100, 40, 62, () => { D("#0c1c22", 0, 0, r + 1); D(VID[0], 0, 0, r - 0.5); for (let yy = r - 2; yy > -24; yy--) { const w = sqrt(max(0, (r - 1.5) ** 2 - yy * yy)); R(yy < -22 ? "#d89ab0" : yy < 6 ? "#5a2a44" : "#3e1c34", -w, yy, 2 * w, 1); } R("#0c1c22", -10, -52, 20, 18); R(VID[0], -8, -52, 16, 19); R(LAT[1], -12, -57, 24, 6); R(LAT[3], -12, -57, 24, 1); R("#8a1e1e", -4, -60, 8, 4); }, x, cy);
    for (let i = 0; i < 8; i++) { const u = (t * 0.3 + az(i)) % 1; D("#e8b0c8", x + (az(i, 2) * 2 - 1) * 24, cy + 30 - u * 50, 1 + az(i, 3)); }
    const s = 1.2 + e.cresce * 2; figura(x + (e.cresce > 0.85 ? sin(t * 30) : 0), cy + r - 4, s, t, { terra: false, olhar: est.heroi.x < x ? -1 : 1 });
    vista("ret-brilho", 80, 80, 40, 40, () => { A(VID[2], 0, 0, r - 1, PI * 0.6, PI * 1.4, 2); A(VID[3], 0, 0, r - 5, PI * 1.05, PI * 1.35, 2); }, x, cy);
    const rachas = max(est.aj.retorta.vida - e.vida, floor(e.cresce * 5) - 2); for (let i = 0; i < rachas; i++) { const a = i * 2.4, X = x + cos(a) * 20, Y = cy + sin(a) * 18; L("#ffffff", X, Y, X + 7, Y + 6); L("#ffffff", X + 7, Y + 6, X + 3, Y + 13); }
    if (e.piscar > 0) alfa(0.35, () => D("#ffffff", x, cy, r));
  },
  "homunculo-solto"(e, est) {
    const s = [1, 1.55, 2.3][e.porte - 1], t = est.t;
    const pose = e.fase === "surgindo" ? 0 : e.fase === "agarrado" ? (e.t < 0.3 ? 6 : 5) : e.fase === "ar" ? 4 : e.tonto > 0 ? 7 : 1 + floor(t * 10 + e.x * 0.05) % 3;
    if (arte(["homunculo-p", "homunculo-m", "homunculo-g"][e.porte - 1], pose, e.x, e.y, { espelho: e.olhar > 0 })) {   // a prancha olha para a esquerda
      if (e.piscar > 0) alfa(0.5, () => D("#ffffff", e.x, e.y - 6 * s, 5 * s));
      return;
    }
    if (e.fase === "surgindo") { figura(e.x, e.y, s * 0.8, t, { olhar: e.olhar }); alfa(0.5, () => D("#e8b0c8", e.x, e.y - 5 * s, 6 * s)); return; }
    figura(e.x, e.y, s, t + e.x * 0.01, { olhar: e.olhar, corre: e.fase === "corre" && !(e.tonto > 0) || e.fase === "agarrado" });
    if (e.tonto > 0) for (let i = 0; i < 3; i++) R("#ffe08a", e.x + cos(t * 6 + i * 2.1) * 5 * s, e.y - 14 * s + sin(t * 6 + i * 2.1) * 2, 2, 2);
    if (e.piscar > 0) alfa(0.5, () => D("#ffffff", e.x, e.y - 6 * s, 5 * s));
  },
  golem(e, est) { golem(e, est.t); },
};

// Peças que ficam atrás das outras entidades, na ordem em que se pintam.
export const ATRAS = ["roda", "roda-prateleira", "pelicano", "rolha", "parafuso", "parafuso-degrau", "turbina", "pilao", "ventos", "retorta"];
export function pintarGrande(ctx, e, est) { const f = PINTAR[e.tipo]; if (!f) return false; c = ctx; f(e, est); return true; }

const SOPRO = { calor: ["#ff9a40", "#ffd070", "#c8401c"], frio: ["#a8dcff", "#e8f8ff", "#6ab0d8"], vapor: ["#d8e4e8", "#ffffff", "#a8b8c0"], vento: ["#c0a0ff", "#e8dcff", "#8a70c8"] };
export function pintarSopro(ctx, p, t) {
  c = ctx; const k = SOPRO[p.sub], x0 = p.x - p.olhar * p.w / 2, abre = min(1, p.t / 0.18), some = min(1, (p.dur - p.t) / 0.25);
  if (arte("sopro-" + p.sub, floor(t * 10), x0, p.y - p.h / 2, { espelho: p.olhar > 0, larguraAlvo: p.w, alpha: max(0, min(abre, some)) })) return;   // a ponta direita da prancha fica na boca
  for (let i = 0; i < 18; i++) { const w = (i / 18 + t * 1.7) % 1; if (w > abre) continue; alfa(0.8 * (1 - w * 0.75) * some, () => D(k[i % 3], x0 + p.olhar * w * p.w, p.y - p.h / 2 + sin(i * 2.3 + t * 8) * w * 9 - (p.sub === "vapor" ? w * 8 : 0), 2 + w * 5)); }
}
export function pintarBarro(ctx, p, t) { c = ctx; if (arte("golem-torrao", floor(t * 8) % 2, p.x, p.y)) return; D(BAR[0], p.x, p.y, 6); D(BAR[2], p.x, p.y, 5); R(BAR[4], p.x - 2 + sin(t * 20), p.y - 3, 2, 2); }

// ---------- decoração de manuscritos: atrás do mapa, sem colisão ----------
// x em pixels dentro da tela da planta; y = topo.
const DECOR = {
  A3: [["rolo", 250, 32]], A4: [["crocodilo", 420, 24]], B5: [["crocodilo", 200, 22], ["vitral", 560, 72]], D5: [["vitral", 562, 60], ["selo", 320, 214]], E5: [["rolo", 330, 28]],
  G4: [["rolo", 540, 24]], D4: [["vitral", 130, 56], ["vitral", 510, 56]], C4: [["crocodilo", 150, 28], ["rolo", 575, 28]], B4: [["vitral", 430, 56]], B3: [["esfera", 72, 118], ["vitral", 555, 104]],
  D3: [["vitral", 380, 50]], E3: [["rolo", 60, 28], ["esfera", 540, 118]], G2: [["rolo", 330, 26], ["esfera", 200, 118]], E2: [["crocodilo", 380, 22]], D2: [["vitral", 130, 56], ["selo", 320, 214]],
  C2: [["rolo", 150, 24]], D1: [["selo", 220, 214], ["esfera", 560, 118], ["rolo", 70, 26]], E1: [["vitral", 210, 60], ["vitral", 440, 60]],
};
const ORN = {
  rolo: [48, 172, 24, 2, () => {
    R(MAD[1], -22, 0, 44, 5); R(MAD[3], -22, 0, 44, 1); R("#8a7248", -18, 5, 36, 160); R("#e6d6ae", -16, 5, 32, 158); R("#cdb886", -16, 5, 2, 158); sol(0, 22, 7);
    const tx = y => { for (let i = 0; i < 3; i++) R("#8a7248", -11, y + i * 3, 22 - i * 3, 1); };
    tx(36); D("#a02a2a", 0, 60, 11); D("#e6d6ae", 0, 60, 9); D("#417006", 0, 62, 5); R("#417006", -6, 66, 3, 3); R("#417006", 4, 66, 3, 3); R("#d0ea2d", -3, 59); R("#d0ea2d", 3, 59); tx(76);
    L("#2b4e03", -8, 102, 8, 94, 4); L("#2b4e03", 8, 94, -6, 88, 3); D("#417006", -8, 102, 4); R("#a02a2a", -11, 105, 2, 6); L("#2b4e03", -2, 98, 4, 86, 2); R("#e6d6ae", -9, 101); lua(0, 124, 8); D("#181014", -7, 146, 4); D("#fffbe8", 0, 146, 4); D("#a02a2a", 7, 146, 4); R(MAD[1], -22, 163, 44, 5); R(MAD[3], -22, 163, 44, 1);
  }],
  vitral: [96, 106, 48, 2, () => {
    const y = 68, K = ["#2e6ab0", "#2a9a80", "#c08a2a", "#a02a5a", "#6f48b4", "#417006"]; R("#1c1420", -46, 44, 92, 58); D("#1c1420", 0, 46, 46); R("#5e4a48", -45, 45, 90, 56); D("#5e4a48", 0, 46, 44.5); D("#141226", 0, 46, 39); R("#141226", -39, 46, 78, 49);
    for (let i = 0; i < 13; i++) { const q = PI + i * PI / 12; for (const [r, z] of [[35, 5], [25, 4], [17, 3]]) { const X = cos(q) * r, Y = y + sin(q) * r * 1.1; D(K[(i + z) % 6], X, Y, z); R("#ffe0a0", X - 1, Y - 1, 3, 3); R("#16203a", X, Y); } }
    D("#2e6ab0", 0, y + 6, 9); D("#2e6ab0", 0, y - 7, 4); for (const q of [-1, 2]) R("#e2b85a", q, y - 14, 1, 4); R("#e2b85a", -5, y - 7, 2, 2); R("#ffffff", -2, y - 8); for (const X of [-40, 0, 40]) R("#1c1420", X, 46, 1, 50);
  }],
  crocodilo: [124, 54, 64, 2, () => {
    R(FER[2], -30, 0, 1, 24); R(FER[2], 30, 0, 1, 22); L("#3e5320", -46, 32, 34, 28, 9); L("#617e30", -44, 29, 32, 25, 3); L("#3e5320", 34, 28, 52, 34, 5); L("#3e5320", -46, 32, -60, 36, 5); for (let i = 0; i < 9; i++) R("#a9d16f", -38 + i * 8, 24 - i * 0.4, 3, 2);
    R("#f4ead0", -60, 38, 12, 1); R("#ffb040", -48, 28, 2, 2); for (const X of [-32, 18]) L("#3e5320", X, 36, X - 3, 43, 3);
  }],
  esfera: [60, 96, 30, 2, () => {
    A(LAT[2], 0, 24, 22, 0, 2 * PI, 2); for (const k of [0.35, 0.8]) for (let i = 0; i < 90; i++) { const q = i * 2 * PI / 90; R(LAT[3], cos(q) * 22 * cos(k * 1.4), 24 + sin(q) * 22); } for (let i = 0; i < 70; i++) { const q = i * 2 * PI / 70; R(LAT[4], cos(q) * 22, 24 + sin(q) * 6); }
    D("#2e4a6c", 0, 24, 6); D("#7a9cc8", -2, 22, 2); R(LAT[1], -2, 46, 5, 28); R(LAT[2], -10, 72, 21, 4); R(MAD[1], -23, 76, 46, 14); R(MAD[3], -23, 76, 46, 2);
  }],
};
const DECO_ALFA = 0.5;   // mais apagada que as plataformas (o ChatGPT propôs 45%)
export function pintarDecoracao(ctx, est, vista_, w, h) {
  c = ctx;
  for (const [id, ls] of Object.entries(DECOR)) {
    const o = origem(id); if (o.x > vista_.x + w + 70 || o.x + 640 < vista_.x - 70 || o.y > vista_.y + h || o.y + 240 < vista_.y) continue;
    for (const [n, x, y] of ls) if (ORN[n] && o.x + x > vista_.x - 70 && o.x + x < vista_.x + w + 70) {
      const i = n === "vitral" ? { n: 0, a: 1, r: 2 }[est.mundo.salas[id]?.stage] ?? 0 : n === "esfera" ? floor(est.t * 1.5) : 0;   // vitral na cor da etapa da sala
      if (arte("deco-" + n, i, o.x + x, o.y + y, { alpha: DECO_ALFA })) continue;
      const [W, H, ox, oy, f] = ORN[n]; alfa(0.72, () => vista("orn-" + n, W, H, ox, oy, f, o.x + x, o.y + y));
    }
  }
}
// Selo do ouroboros no piso: por cima da pedra, rente ao chão.
export function pintarSelos(ctx, est, v, w) {
  c = ctx;
  for (const [id, ls] of Object.entries(DECOR)) for (const [n, x, y] of ls) {
    if (n !== "selo") continue; const o = origem(id); if (o.y !== v.y && Math.abs(o.y - v.y) > 240 || Math.abs(o.x + x - v.x - w / 2) > w / 2 + 50) continue;
    if (arte("deco-selo", 0, o.x + x, o.y + y, { alpha: 0.8 })) continue;
    vista("selo", 104, 28, 52, 0, () => { for (const [k, e] of [["#1c1420", 5], ["#c08a2a", 3], ["#ffe0a0", 1]]) for (let i = 4; i < 118; i++) { const q = i * 2 * PI / 120 - PI / 2 + 0.2; R(k, cos(q) * 44 - e / 2, 13 + sin(q) * 9 - e / 2, e, e); } D("#c08a2a", 6, 4, 3.5); R("#1c1420", 6, 3, 1, 1); sol(0, 13, 4); }, o.x + x, o.y + y);
  }
}
