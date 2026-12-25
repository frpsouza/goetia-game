// Sistema de partículas: emissores descritos em tabela, partículas simples (ponto ou quadrado) com
// velocidade, gravidade, atrito, cor que muda com a idade e brilho aditivo. Sem DOM: roda no passo do jogo
// e o desenho só lê est.particulas. Sorteio determinístico (semente no estado), para os testes repetirem.

export const MAX_PARTICULAS = 600;

// Cada preset: quantidade, vida (s), velocidade (px/s) e ângulo (graus, 0 = direita, -90 = cima) com variação,
// gravidade (px/s²), atrito (fração perdida por segundo), tamanho inicial→final, cores (da mais nova à mais velha),
// brilho (soma de luz) e espalhamento da origem (px).
export const PRESETS = {
  "bola-rastro":   { n: 1, vida: [0.12, 0.22], vel: [4, 14], ang: [0, 360], g: 0, atrito: 2, tam: [2, 1], cores: ["#ffffff", "#9ad0ff", "#2a6da0"], brilho: true, esp: 2 },
  "bola-impacto":  { n: 10, vida: [0.15, 0.32], vel: [40, 110], ang: [0, 360], g: 120, atrito: 3, tam: [2, 1], cores: ["#ffffff", "#9ad0ff", "#2a6da0"], brilho: true, esp: 1 },
  "ricochete":     { n: 6, vida: [0.10, 0.22], vel: [60, 130], ang: [0, 360], g: 300, atrito: 1, tam: [1, 1], cores: ["#ffffff", "#ffe08a", "#a08050"], brilho: true, esp: 0 },
  "acerto-fraco":  { n: 14, vida: [0.2, 0.45], vel: [50, 140], ang: [-90, 140], g: 260, atrito: 1.5, tam: [2, 1], cores: ["#fff0a0", "#e0a040", "#a04020"], brilho: true, esp: 3 },
  "baba":          { n: 1, vida: [0.4, 0.7], vel: [5, 20], ang: [90, 40], g: 220, atrito: 0.5, tam: [2, 1], cores: ["#c8e070", "#8aa040", "#4a6020"], brilho: false, esp: 4 },
  "poeira":        { n: 18, vida: [0.35, 0.8], vel: [30, 110], ang: [-90, 160], g: 90, atrito: 2.5, tam: [3, 1], cores: ["#9a8a70", "#6a5a48", "#3a3028"], brilho: false, esp: 10 },
  "cuspe-rastro":  { n: 1, vida: [0.2, 0.35], vel: [0, 10], ang: [90, 60], g: 60, atrito: 1, tam: [2, 1], cores: ["#b0d050", "#6a8a30"], brilho: false, esp: 1 },
  "parasitas":     { n: 2, vida: [0.25, 0.5], vel: [10, 35], ang: [-90, 70], g: -10, atrito: 1, tam: [1, 1], cores: ["#ffd060", "#e07030", "#802010"], brilho: true, esp: 14 },
  "bolha-borbulha":{ n: 2, vida: [0.15, 0.3], vel: [10, 35], ang: [-90, 50], g: 160, atrito: 1, tam: [1, 1], cores: ["#e8ffb0", "#8ae040"], brilho: false, esp: 4 },
  "bolha-estouro": { n: 10, vida: [0.2, 0.4], vel: [40, 100], ang: [0, 360], g: 260, atrito: 1, tam: [2, 1], cores: ["#e8ffb0", "#8ae040", "#3a7a1a"], brilho: false, esp: 3 },
  "fumaca-queima": { n: 1, vida: [0.4, 0.8], vel: [8, 22], ang: [-90, 50], g: -18, atrito: 0.6, tam: [2, 1], cores: ["#4a4038", "#2a221c", "#7a6a58"], brilho: false, esp: 3 },
  "respingo-acido":{ n: 22, vida: [0.3, 0.6], vel: [50, 150], ang: [-90, 70], g: 420, atrito: 0.5, tam: [2, 1], cores: ["#d8ff90", "#8ae040", "#3a7a1a"], brilho: false, esp: 5 },
  "veneno-verde":  { n: 18, vida: [0.3, 0.7], vel: [30, 110], ang: [-90, 200], g: 160, atrito: 1.5, tam: [2, 1], cores: ["#76db2b", "#58d040", "#58d040"], brilho: false, esp: 4 },
  "veneno-roxo":   { n: 18, vida: [0.3, 0.7], vel: [30, 110], ang: [-90, 200], g: 120, atrito: 1.5, tam: [2, 1], cores: ["#f0e6ff", "#a98ae6", "#6f48b4"], brilho: false, esp: 4 },
  "veneno-fumo-verde": { n: 1, vida: [0.5, 1.0], vel: [6, 18], ang: [-90, 60], g: -6, atrito: 0.4, tam: [2, 1], cores: ["#76db2b", "#58d040", "#58d040"], brilho: false, esp: 2 },
  "veneno-fumo-roxo":  { n: 1, vida: [0.5, 1.0], vel: [6, 18], ang: [-90, 60], g: -6, atrito: 0.4, tam: [2, 1], cores: ["#a98ae6", "#6f48b4", "#43257a"], brilho: false, esp: 2 },
  "explosao":      { n: 26, vida: [0.25, 0.6], vel: [40, 170], ang: [0, 360], g: 140, atrito: 2.5, tam: [3, 1], cores: ["#fff4c0", "#ffb040", "#e76624", "#712d36"], brilho: true, esp: 5 },
  "fogo-rastro":   { n: 1, vida: [0.15, 0.35], vel: [4, 20], ang: [-90, 80], g: -20, atrito: 1, tam: [2, 1], cores: ["#fff4c0", "#ffb040", "#e76624"], brilho: true, esp: 2 },
  "arco-faisca":   { n: 1, vida: [0.12, 0.28], vel: [10, 40], ang: [0, 360], g: 0, atrito: 2, tam: [1, 1], cores: ["#ffffff", "#a98ae6", "#6f48b4"], brilho: true, esp: 1 },
  "furia":         { n: 24, vida: [0.3, 0.6], vel: [60, 160], ang: [-90, 200], g: 100, atrito: 2, tam: [2, 1], cores: ["#ffffff", "#ff8060", "#802020"], brilho: true, esp: 18 },
};

// gerador congruente (Numerical Recipes): o mesmo jogo produz as mesmas partículas
function sorteio(est) {
  est.semente = (Math.imul(est.semente ?? 12345, 1664525) + 1013904223) >>> 0;
  return est.semente / 4294967296;
}
const entre = (est, [a, b]) => a + (b - a) * sorteio(est);

// Emite as partículas de um preset. opts: n (quantidade), ang (sobrepõe o centro do ângulo), vx/vy (somados).
export function emitir(est, nome, x, y, opts = {}) {
  const p = PRESETS[nome];
  if (!p) return;
  est.particulas ??= [];
  const n = opts.n ?? p.n;
  for (let i = 0; i < n; i++) {
    if (est.particulas.length >= MAX_PARTICULAS) est.particulas.shift();
    const centro = opts.ang ?? p.ang[0], abertura = p.ang[1];
    const a = (centro + (sorteio(est) - 0.5) * abertura) * Math.PI / 180, v = entre(est, p.vel), r = sorteio(est) * p.esp, ar = sorteio(est) * Math.PI * 2;
    est.particulas.push({
      p: nome, x: x + Math.cos(ar) * r, y: y + Math.sin(ar) * r,
      vx: Math.cos(a) * v + (opts.vx || 0), vy: Math.sin(a) * v + (opts.vy || 0), t: 0, vida: entre(est, p.vida),
    });
  }
}

export function atualizarParticulas(est, dt) {
  if (!est.particulas?.length) return;
  for (const q of est.particulas) {
    const p = PRESETS[q.p], k = Math.max(0, 1 - p.atrito * dt);
    q.t += dt; q.vx *= k; q.vy = q.vy * k + p.g * dt;
    q.x += q.vx * dt; q.y += q.vy * dt;
  }
  est.particulas = est.particulas.filter(q => q.t < q.vida);
}

// Para o desenho: cor, tamanho e opacidade de uma partícula na idade atual.
export function aparencia(q) {
  const p = PRESETS[q.p], f = Math.min(0.999, q.t / q.vida);
  return {
    cor: p.cores[Math.floor(f * p.cores.length)],
    tam: Math.max(1, Math.round(p.tam[0] + (p.tam[1] - p.tam[0]) * f)),
    alfa: f < 0.7 ? 1 : 1 - (f - 0.7) / 0.3,
    brilho: p.brilho,
  };
}
