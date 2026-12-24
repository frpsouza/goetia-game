// Estantes, pilhas de livros e enfeites de prateleira, montados peça por peça em pixel art.
// O sorteio tem semente na posição do bloco: cada estante é diferente das outras e igual a si mesma sempre.
// Só desenho: a colisão continua nos blocos de 16 px de mundo.js.

const T = 16;
export const ABA = 6;   // quanto a estante passa, de cada lado, da coluna de 16 px que se escala

export function sorteio(a, b, c = 0) {   // mulberry32
  let s = (Math.imul(a + 11, 73856093) ^ Math.imul(b + 7, 19349663) ^ Math.imul(c + 3, 83492791)) >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const inteiro = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const um = (r, l) => l[Math.floor(r() * l.length)];

// couro: sombra, cor, luz
const COUROS = [
  ["#4a1616", "#7e2a24", "#b04a36"], ["#1c2c44", "#2e4a6c", "#4e74a0"], ["#2c3418", "#4c5a28", "#76843c"],
  ["#50340f", "#8a5e24", "#c08c40"], ["#30183a", "#54305e", "#7e4e88"], ["#3a2415", "#64402a", "#946440"],
  ["#17383a", "#2a5a58", "#48847c"], ["#5a4a30", "#9a8458", "#cdb886"], ["#1e1a1e", "#38323a", "#5a525e"],
];
const OURO = "#e2b85a", PAPEL = "#e6d6ae", PAPEL_S = "#a8926a";
const p = (cx, cor, x, y, w = 1, h = 1) => { cx.fillStyle = cor; cx.fillRect(x, y, w, h); };

// Evita dois livros seguidos com o mesmo couro.
function outroCouro(r, memo) { let i; do i = inteiro(r, 0, COUROS.length - 1); while (i === memo.i); memo.i = i; return COUROS[i]; }

// Livro em pé, lombada para fora. `inc`: pixels que o topo se desloca para o lado (0 = reto; + direita; - esquerda).
function livroEmPe(cx, r, x, base, w, h, couro, inc = 0) {
  const [s, c, l] = couro, nervura = um(r, [0, 1, 1, 2, 3]), y1 = inteiro(r, 2, 3), y2 = h - inteiro(r, 3, 4);
  for (let i = 0; i < h; i++) {   // i = 0 no topo
    const dx = Math.round(inc * (h - 1 - i) / Math.max(1, h - 1)), y = base - h + i;
    p(cx, c, x + dx, y, w, 1);
    p(cx, l, x + dx, y, 1, 1);
    if (w > 2) p(cx, s, x + dx + w - 1, y, 1, 1);
    if (i === 0) p(cx, l, x + dx, y, w, 1);
    if (h > 7 && nervura && (i === y1 || (nervura > 1 && i === y2))) p(cx, OURO, x + dx, y, w, 1);
    if (h > 9 && nervura === 3 && w > 2 && i > y1 + 1 && i < y1 + 4) p(cx, PAPEL, x + dx + 1, y, w - 2, 1);
  }
}
// Livro deitado; `lado` diz de que lado aparecem as folhas; `cai` baixa ou levanta uma ponta 1 px.
function livroDeitado(cx, r, x, y, w, h, couro, lado = 1, cai = 0) {
  const [s, c, l] = couro;
  for (let i = 0; i < w; i++) {
    const dy = cai && (cai > 0 ? i > w * 0.55 : i < w * 0.45) ? -1 : 0;
    const folha = h > 2 && (lado > 0 ? i > w - 4 : i < 3);
    p(cx, c, x + i, y + dy, 1, h);
    p(cx, l, x + i, y + dy); p(cx, s, x + i, y + dy + h - 1);
    if (folha) p(cx, i % 2 ? PAPEL : PAPEL_S, x + i, y + dy + 1, 1, h - 2);
  }
  const f = lado > 0 ? x + 2 : x + w - 3;
  if (h > 2 && r() < 0.7) p(cx, OURO, f, y + 1 + (cai && (lado > 0 ? cai < 0 : cai > 0) ? -1 : 0), 1, h - 2);
}
function livroAberto(cx, x, base) {   // 11 × 4, de folhas para cima
  p(cx, "#5a2a1e", x, base - 1, 11, 1); p(cx, PAPEL, x + 1, base - 3, 4, 2); p(cx, PAPEL, x + 6, base - 3, 4, 2);
  p(cx, PAPEL, x + 2, base - 4, 2); p(cx, PAPEL, x + 7, base - 4, 2); p(cx, PAPEL_S, x + 5, base - 3, 1, 2); p(cx, PAPEL_S, x + 2, base - 2, 2); p(cx, PAPEL_S, x + 7, base - 2, 2);
}
function frasco(cx, r, x, base) {   // 5 × 8
  const [a, b] = um(r, [["#8a2a2a", "#d0564a"], ["#28566a", "#58a0b0"], ["#8a5a1c", "#e0a040"], ["#5a2c62", "#a060a8"]]);
  p(cx, "#8a6038", x + 2, base - 8, 1, 1); p(cx, "#b8c4c4", x + 2, base - 7, 1, 2); p(cx, "#7e9090", x + 1, base - 5, 3, 1);
  p(cx, a, x, base - 4, 5, 3); p(cx, a, x + 1, base - 1, 3, 1); p(cx, b, x + 1, base - 4, 1, 2); p(cx, "#f0f4f0", x + 1, base - 5);
}
function caveira(cx, x, base) {   // 7 × 7
  p(cx, "#d8c8a0", x + 1, base - 7, 5, 1); p(cx, "#d8c8a0", x, base - 6, 7, 3); p(cx, "#b09a70", x + 1, base - 3, 5, 1); p(cx, "#d8c8a0", x + 1, base - 2, 5, 2);
  p(cx, "#241810", x + 1, base - 5, 2, 2); p(cx, "#241810", x + 4, base - 5, 2, 2); p(cx, "#241810", x + 3, base - 3); p(cx, "#6a5636", x + 2, base - 1); p(cx, "#6a5636", x + 4, base - 1);
}
function vela(cx, r, x, base) {
  const h = inteiro(r, 3, 6); p(cx, "#a87838", x - 1, base - 1, 5, 1); p(cx, "#eadcb4", x, base - 1 - h, 3, h); p(cx, "#b8a478", x + 2, base - h, 1, h - 1); p(cx, "#fff0c8", x, base - 1 - h, 1, 2); p(cx, "#3a2a1a", x + 1, base - 2 - h);
}
function ampulheta(cx, x, base) {   // 6 × 9
  p(cx, "#a87838", x, base - 9, 6, 1); p(cx, "#a87838", x, base - 1, 6, 1); p(cx, "#6a4420", x, base - 8, 1, 7); p(cx, "#6a4420", x + 5, base - 8, 1, 7);
  p(cx, "#b8c4c4", x + 1, base - 8, 4, 2); p(cx, "#b8c4c4", x + 2, base - 6, 2, 2); p(cx, "#d8a850", x + 2, base - 3, 2, 1); p(cx, "#d8a850", x + 1, base - 2, 4, 1); p(cx, "#d8a850", x + 2, base - 6, 1, 3);
}
function rolos(cx, r, x, base, w) {   // pergaminhos empilhados, vistos de ponta
  const n = Math.floor(w / 5);
  for (let f = 0; f < 2; f++) for (let i = 0; i < n - f; i++) {
    const a = x + i * 5 + f * 2, b = base - 4 - f * 4;
    if (f && r() < 0.25) continue;
    p(cx, PAPEL_S, a, b, 4, 4); p(cx, PAPEL, a + 1, b, 2, 4); p(cx, PAPEL, a, b + 1, 4, 2); p(cx, "#5a4426", a + 1, b + 1, 2, 2); p(cx, PAPEL_S, a + 2, b + 1);
    if (r() < 0.35) p(cx, "#a02a2a", a, b + 2, 1, 1);
  }
}

// Enche de livros em pé um trecho; devolve onde parou. Deixa vão se `ate` for menor que o espaço.
function fileira(cx, r, x0, x1, base, alt, memo) {
  let x = x0;
  while (x1 - x >= 2) {
    const w = Math.min(x1 - x, um(r, [2, 2, 3, 3, 3, 4, 5]));
    const h = Math.max(6, Math.min(alt, Math.round(alt * (0.58 + r() * 0.42))));
    if (r() < 0.12 && x1 - x > 5) { const c = outroCouro(r, memo), n = inteiro(r, 2, 3); for (let i = 0; i < n && x1 - x >= 2; i++, x += 2) livroEmPe(cx, sorteio(memo.i, 5), x, base, 2, h, c); continue; }   // coleção
    livroEmPe(cx, r, x, base, w, h, outroCouro(r, memo)); x += w;
  }
  return x;
}
// Livro escorado no que está de um lado. lado 1: o topo cai para a direita. Ocupa w + |inc| px.
function escorado(cx, r, x, base, alt, lado, memo) {
  const w = um(r, [2, 3, 3]), h = Math.max(7, Math.round(alt * (0.62 + r() * 0.25))), inc = inteiro(r, 3, 5);
  livroEmPe(cx, r, lado > 0 ? x : x + inc, base, w, h, outroCouro(r, memo), lado * inc);
  return w + inc;
}
function pilhaDeitada(cx, r, x, base, w, max, memo) {   // devolve o topo
  let y = base; const n = inteiro(r, 2, 4);
  for (let i = 0; i < n; i++) {
    const h = um(r, [2, 3, 3, 4]); if (base - y + h > max) break;
    const lw = w - inteiro(r, 0, 3) - i; y -= h;
    livroDeitado(cx, r, x + inteiro(r, 0, Math.max(0, w - lw)), y, lw, h, outroCouro(r, memo), r() < 0.5 ? 1 : -1);
  }
  return y;
}
function enfeite(cx, r, x, base, alt) {   // devolve a largura usada
  const q = um(r, alt >= 9 ? ["frasco", "caveira", "vela", "ampulheta", "frasco"] : alt >= 7 ? ["caveira"] : ["nada"]);
  if (q === "frasco") { frasco(cx, r, x, base); return 5; }
  if (q === "caveira") { caveira(cx, x, base); return 7; }
  if (q === "vela") { vela(cx, r, x + 1, base); return 5; }
  if (q === "ampulheta") { ampulheta(cx, x, base); return 6; }
  return 0;
}

// Um vão da estante. Os arranjos se alternam: nunca o mesmo duas vezes seguidas.
const ARRANJOS = ["cheia", "escora-dir", "escora-esq", "pilha", "tombados", "rolos", "enfeite", "rala"];
function vao(cx, r, x0, x1, base, alt, tipo, memo) {
  const w = x1 - x0;
  switch (tipo) {
    case "cheia": fileira(cx, r, x0, x1, base, alt, memo); break;
    case "escora-dir": {   // os da esquerda caem sobre a fileira da direita
      const a = x0 + inteiro(r, 9, 12); fileira(cx, r, a, x1, base, alt, memo);
      const u = escorado(cx, r, a - 6, base, alt, 1, memo); if (r() < 0.7) escorado(cx, r, a - 6 - Math.max(3, u - 4), base, alt - 1, 1, memo);
      break;
    }
    case "escora-esq": {
      const b = x0 + inteiro(r, 9, 13); fileira(cx, r, x0, b, base, alt, memo);
      escorado(cx, r, b, base, alt, -1, memo); if (r() < 0.7) escorado(cx, r, b + 3, base, alt - 1, -1, memo);
      break;
    }
    case "pilha": {
      const pw = inteiro(r, 11, 13), dir = r() < 0.5, px = dir ? x1 - pw : x0, y = pilhaDeitada(cx, r, px, base, pw, alt - 2, memo);
      if (y - (base - alt) >= 8 && r() < 0.6) enfeite(cx, r, px + 3, y, y - (base - alt));
      if (dir) { fileira(cx, r, x0, x0 + w - pw - 4, base, alt, memo); } else fileira(cx, r, x0 + pw + inteiro(r, 1, 3), x1, base, alt, memo);
      break;
    }
    case "tombados": {   // fila que desabou: cada livro mais deitado que o anterior
      const n = inteiro(r, 2, 3); let x = fileira(cx, r, x0, x0 + 6, base, alt, memo);
      for (let i = 0; i < n; i++) { const h = Math.round(alt * (0.78 - i * 0.1)), inc = -(3 + i * 2); if (x + 3 - inc > x1) break; livroEmPe(cx, r, x - inc, base, 2 + (i % 2), h, outroCouro(r, memo), inc); x += 4; }
      if (x1 - x > 12) livroDeitado(cx, r, x1 - 9, base - 3, 9, 3, outroCouro(r, memo), 1);
      break;
    }
    case "rolos": {
      const m = x0 + inteiro(r, 10, 14); rolos(cx, r, x0, base, m - x0); if (r() < 0.5) enfeite(cx, r, m + 1, base, alt); else fileira(cx, r, m + 1, x1 - inteiro(r, 0, 3), base, alt, memo); break;
    }
    case "enfeite": {
      const m = x0 + inteiro(r, 6, 9); fileira(cx, r, x0, m, base, alt, memo); const u = enfeite(cx, r, m + 2, base, alt); const x = m + 3 + u; if (x1 - x >= 4) fileira(cx, r, x, x1, base, alt, memo); break;
    }
    default: {   // rala: poucos livros, um aberto ou caído, e teia no canto
      if (r() < 0.5) { livroAberto(cx, x0 + inteiro(r, 0, 3), base); fileira(cx, r, x1 - inteiro(r, 5, 8), x1, base, alt, memo); }
      else { const b = fileira(cx, r, x0, x0 + inteiro(r, 4, 6), base, alt, memo); escorado(cx, r, b, base, alt, -1, memo); livroDeitado(cx, r, x1 - 9, base - 3, 9, 3, outroCouro(r, memo), -1, 1); }
      const t = base - alt - 1; for (let i = 0; i < 4; i++) p(cx, "rgba(214,206,190,.5)", x1 - 4 + i, t + i); p(cx, "rgba(214,206,190,.4)", x1 - 5, t, 5, 1); p(cx, "rgba(214,206,190,.4)", x1 - 1, t, 1, 5);
    }
  }
}

// Estante inteira: coluna `k`, do bloco `l`, com `n` blocos de altura. Tela de (16 + 2·ABA) × n·16.
export function pintarEstante(cx, k, l, n) {
  const W = T + 2 * ABA, H = n * T, r = sorteio(k, l, n), memo = {};
  p(cx, "#1a100c", 0, 0, W, H);
  // fundo de tábuas
  for (let x = 5; x < W - 3; x += 6) p(cx, "#24170f", x, 0, 1, H);
  // vãos de alturas diferentes que somam a altura toda
  const topo = 4, pe = 4, util = H - topo - pe, qtd = Math.max(1, Math.round(util / 18));
  const alts = Array(qtd).fill(Math.floor(util / qtd)); alts[0] += util - alts.reduce((a, b) => a + b, 0);
  for (let i = 0; i < qtd * 2 && qtd > 1; i++) { const a = inteiro(r, 0, qtd - 1), b = inteiro(r, 0, qtd - 1); if (a !== b && alts[a] > 14 && alts[b] < 23) { alts[a]--; alts[b]++; } }
  let y = topo, antes = null, fila = [];
  for (const a of alts) {
    const chao = y + a - 3;
    if (!fila.length) fila = [...ARRANJOS].sort(() => r() - 0.5);
    let tipo = fila.pop(); if (tipo === antes) { fila.unshift(tipo); tipo = fila.pop(); } antes = tipo;
    p(cx, "rgba(0,0,0,.4)", 2, y, W - 4, 2);   // sombra da tábua de cima
    vao(cx, r, 3, W - 3, chao, a - 5, tipo, memo);
    p(cx, "#7a5228", 1, chao, W - 2, 3); p(cx, "#c08e4e", 1, chao, W - 2, 1); p(cx, "#46290f", 1, chao + 2, W - 2, 1);
    if (r() < 0.5) p(cx, "#8e6434", inteiro(r, 5, W - 10), chao + 1, inteiro(r, 2, 5), 1);
    y += a;
  }
  // montantes, cornija e rodapé
  for (const x of [0, W - 3]) { p(cx, "#6a4422", x, 0, 3, H); p(cx, "#a87440", x, 0, 1, H); p(cx, "#38200e", x + 2, 0, 1, H); }
  p(cx, "#38200e", 0, H - 4, W, 4); p(cx, "#6a4422", 0, H - 4, W, 2); p(cx, "#a87440", 0, H - 4, W, 1);
  p(cx, "#6a4422", 0, 0, W, 4); p(cx, "#d0a060", 0, 0, W, 1); p(cx, "#38200e", 0, 3, W, 1); p(cx, OURO, W / 2 - 1, 1, 2, 1);
}

// Pilha de livros (sólida): coluna `k`, do bloco `l`, com `n` blocos. Topo plano, para pisar. Tela de 20 × n·16, com 2 px de folga de cada lado.
export function pintarPilha(cx, k, l, n) {
  const r = sorteio(k, l, 77), memo = {}; let y = 0; const H = n * T;
  while (y < H) {
    let h = um(r, [2, 3, 3, 4, 4, 5, 6]); if (H - y - h < 2) h = H - y;
    const primeiro = y === 0, ultimo = y + h >= H, w = primeiro ? 16 : inteiro(r, 13, 18), x = primeiro ? 2 : Math.max(0, Math.min(20 - w, Math.round((20 - w) / 2) + inteiro(r, -2, 2)));
    p(cx, "#140c0a", 3, y, 14, h);
    livroDeitado(cx, r, x, y, w, h, outroCouro(r, memo), r() < 0.5 ? 1 : -1, !primeiro && !ultimo && h > 2 && r() < 0.35 ? (r() < 0.5 ? 1 : -1) : 0);
    y += h;
  }
}

// Enfeites sobre 32 px de prateleira (base = linha da tábua). Só decoração: não se pisa neles.
export function pintarSobrePrateleira(cx, k, l, w = 32, base = 14) {
  const r = sorteio(k, l, 5), memo = {}, alt = 11; let x = inteiro(r, 0, 3);
  let antes = "";
  while (x < w - 5) {
    let q; do q = um(r, ["fila", "escora", "pilha", "enfeite", "vazio", "aberto"]); while (q === antes); antes = q;
    const sobra = w - x;
    if (q === "fila") x = fileira(cx, r, x, x + Math.min(sobra, inteiro(r, 5, 10)), base, alt, memo);
    else if (q === "escora" && sobra >= 13) { const f = fileira(cx, r, x, x + 5, base, alt, memo); x = f + escorado(cx, r, f, base, alt, -1, memo); }
    else if (q === "pilha" && sobra >= 11) { const y = pilhaDeitada(cx, r, x, base, 11, 8, memo); if (base - y < 5) enfeite(cx, r, x + 3, y, 9); x += 12; }
    else if (q === "aberto" && sobra >= 12) { livroAberto(cx, x, base); x += 12; }
    else if (q === "enfeite" && sobra >= 7) x += enfeite(cx, r, x, base, alt) + 1;
    else x += inteiro(r, 2, 6);
  }
}
