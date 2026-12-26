// Inimigos, máquinas, receptáculos, frascos, itens e chefes do Laboratório, no mundo contínuo.
// Comportamentos de docs/levels/laboratorio-alquimico.md e djinns-receptaculos.md; máquinas da
// proposta docs/propostas/maquinas-laboratorio.md. Sem DOM. Posição: x = centro, y = base (pés ou fundo).
// Escala: herói de 48 px; máquinas e criaturas na metade da escala das artes de 64 px.

import { MAQUINAS_CONTROLAVEIS, T, B, SALA_W, SALA_H, ARENAS, origem, superficie, solidoB, salaEm } from "./mundo.js";
import { emitir } from "./particulas.js";
import { invulneravel } from "./depurar.js";

const G_OBJ = 600;   // gravidade dos objetos que caem (px/s²)

// ---------- ajudas comuns ----------

export const som = (est, nome) => est.eventos.push({ tipo: "som", nome });
export const texto = (est, chave) => est.eventos.push({ tipo: "texto", chave });

export const retHeroi = h => ({ x: h.x, y: h.y, w: h.w, h: h.h });
export const retEnt = e => e.movel ? { x: e.x, y: e.y, w: e.w, h: e.h } : { x: e.x - e.w / 2, y: e.y - e.h, w: e.w, h: e.h };
export const toca = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const centroHeroi = h => ({ x: h.x + h.w / 2, y: h.y + h.h / 2 });
const areaDe = id => { const o = origem(id); return { x0: o.x, x1: o.x + SALA_W, y0: o.y, y1: o.y + SALA_H }; };
const areaArena = chefe => { const [a, b] = ARENAS[chefe].telas, A = areaDe(a), Bb = areaDe(b); return { x0: A.x0, x1: Bb.x1, y0: A.y0, y1: A.y1 }; };

export function ferir(est, dano, deX) {
  const h = est.heroi;
  if (h.morto || h.inv > 0 || h.lunar > 0 || est.fimDeJogo || invulneravel(est)) return false;
  h.vida = Math.max(0, h.vida - dano);
  h.inv = est.aj.heroi.invencivel_s;
  const lado = deX === undefined ? -h.olhar : Math.sign(h.x + h.w / 2 - deX) || 1;
  if (!h.escada) { h.vx = lado * 70; h.vy = -130; h.chao = false; h.sobre = null; }
  if (h.carrega) {   // a garrafa escapa da mão e quebra aos pés
    if (h.carrega.conteudo === "homunculo") soltarHomunculo(est, h.x + h.w / 2, h.y + h.h, 0.6);
    h.carrega = null; som(est, "garrafa-quebra");
  }
  som(est, "dano");
  if (h.vida <= 0) { h.morto = true; h.tMorte = 1.5; som(est, "morte"); texto(est, "morte"); }
  return true;
}

export function envenenar(est) {
  const h = est.heroi;
  if (h.morto || h.lunar > 0 || invulneravel(est)) return;
  if (h.envenenado <= 0) { texto(est, "envenenado"); som(est, "veneno"); }
  h.envenenado = est.aj.veneno.envenenado_s;
}

// Frasco de veneno que o herói joga: quebra, forma uma nuvem que fere quem estiver nela e vai se dissipando até sumir.
// Frasco que quebra: vidro rachando e cacos (ARTE-019) e o vapor que sobe e vira uma caveira (só enfeite; o dano é da nuvem e da poça).
export function quebraFrasco(est, sub, x, y) {
  est.faiscas.push({ x, y, t: 0, frasco: sub === "volatil" ? "volatil" : "verde" });
  perigo(est, { tipo: "caveira", sub, x, y: y - 6, w: 22, h: 20, dur: 1.9, inofensivo: true });
}

export function derramarVeneno(est, sub, x, y) {
  const chao = superficie(est.mundo, x, y - 2, est), noChao = chao !== null && chao - y < 40;
  quebraFrasco(est, sub, x, noChao ? chao : y);
  est.perigos.push({ t: 0, tipo: "veneno", sub, x, y: noChao ? chao : y + 12, w: 56, h: 30, dur: est.aj.veneno.lancado_s, dissipa: true, poca: noChao });
  emitir(est, sub === "volatil" ? "veneno-roxo" : "veneno-verde", x, y - 4);
}
const VENENO_FERE = new Set(["homunculo-solto", "corvo", "larva", "djinn", "tigela", "homunculo"]);   // chefes e máquinas não sentem
// Fogo de enxofre: explode e fere quem está por perto, chefes inclusive. O alvo do acerto direto já levou o seu dano.
export function explodir(est, x, y, poder, direto) {
  const a = est.aj.enxofre, caixa = { x: x - a.raio, y: y - a.raio, w: a.raio * 2, h: a.raio * 2 };
  est.faiscas.push({ x, y, t: 0, explosao: true }); emitir(est, "explosao", x, y); som(est, "garrafa-quebra");
  for (const e of est.entidades) {
    if (e === direto || e.morta || !(VENENO_FERE.has(e.tipo) || e.chefe) || ["selado", "aviso-receptaculo", "contida"].includes(e.fase)) continue;
    const r = e.tipo === "sapo" ? retSapo(e, est.aj.sapo) : e.tipo === "djinn" ? retDjinn(e) : e.tipo === "tigela" ? retEspirito(e) : retEnt(e);
    if (toca(caixa, r)) atingir(est, e, a.dano_explosao * poder, "enxofre", { x: Math.max(r.x, Math.min(r.x + r.w, x)), y: Math.max(r.y, Math.min(r.y + r.h, y)) });
  }
}
// Quem está dentro da nuvem perde vida de tempos em tempos; recipientes ainda fechados não acordam.
export function venenoNosInimigos(est, caixa) {
  for (const e of est.entidades) {
    if (!VENENO_FERE.has(e.tipo) || e.morta || ["selado", "aviso-receptaculo", "contida"].includes(e.fase)) continue;
    const r = e.tipo === "djinn" ? retDjinn(e) : e.tipo === "tigela" ? retEspirito(e) : retEnt(e);
    if (toca(caixa, r)) atingir(est, e, est.aj.veneno.dano_inimigo, "veneno", { x: e.x, y: e.y - 6 });
  }
}

const perigo = (est, p) => est.perigos.push({ t: 0, ...p });
const tiro = (est, p) => est.tiros.push({ t: 0, vida: 4, ...p });

export function atingir(est, e, dano, tipoTiro, ponto) {
  const c = COMPORTAMENTOS[e.tipo];
  if (!c || !c.atingido) return false;
  return c.atingido(e, est, dano, tipoTiro, ponto) !== false;
}

export function perderVida(est, e, dano) {
  e.vida -= dano; e.piscar = 0.15; som(est, "acerto");
  if (e.vida <= 0) { e.vida = 0; return true; }
  return false;
}

const distX = (est, e) => Math.abs(est.heroi.x + est.heroi.w / 2 - e.x);
const ladoDoHeroi = (est, e) => Math.sign(est.heroi.x + est.heroi.w / 2 - e.x) || 1;
const tocaHeroi = (est, e, r = retEnt(e)) => !est.heroi.morto && toca(r, retHeroi(est.heroi));

// Letras dos mapas criadas por outros módulos (grandes.js): letra → (est, base, L) => [entidades]
export const CRIADORES = {};

// ---------- criação: marcadores da planta + letras dos mapas ----------

const ITENS = {
  "Elixir solar": "elixir-solar", "Mercúrio": "mercurio", "Essência de Marte": "marte", "Essência lunar": "lunar",
  "Essência de Júpiter": "jupiter", "Antídoto": "antidoto", "Anel de prata": "anel", "Pedra filosofal": "pedra",
};

// Superfícies de ácido com pelo menos `minimo` blocos de largura: { x0, x1, y } em pixels do mundo (y = topo do bloco).
export function pocosDeAcido(m, minimo = 4) {
  const lista = [], W = m.w / T, H = m.h / T, COLS_SALA = SALA_W / T;
  const sup = (k, cy) => m.bloco(k, cy) === B.ACIDO && m.bloco(k, cy - 1) !== B.ACIDO;
  for (let cy = 1; cy < H; cy++) {
    let ini = -1;
    for (let k = 0; k <= W; k++) {
      if (ini >= 0 && (k === W || !sup(k, cy) || k % COLS_SALA === 0)) {   // o trecho acaba no fim do ácido ou na divisa da sala
        if (k - ini >= minimo) lista.push({ x0: ini * T, x1: k * T, y: cy * T });
        ini = -1;
      }
      if (ini < 0 && k < W && sup(k, cy)) ini = k;
    }
  }
  return lista;
}

// média, pequena (sobe rápido e estoura cedo) e grande (sobe devagar e fica mais no ar), em rodízio por poço
const TAMANHOS_BOLHA = [{ nome: "média", esc: 1, subida: 1, vida: 1 }, { nome: "pequena", esc: 0.75, subida: 1.6, vida: 0.6 },
                        { nome: "média", esc: 1, subida: 1, vida: 1 }, { nome: "grande", esc: 1.25, subida: 0.7, vida: 1.35 }];

function avisoDoPoco(e, a, golpe) {
  const sorte = (e.n * 0.618034 + e.x0 * 0.0137) % 1, tAviso = golpe === "vapor" ? a.vapor_aviso_s : a.aviso_s;
  Object.assign(e, { fase: "aviso", golpe, t: tAviso, tAviso, bx: Math.round(e.x0 + 8 + sorte * Math.max(0, e.x1 - e.x0 - 16)) });
}

// Fim do aviso: de tantas em tantas vezes, em lugar da bolha sai uma coluna de vapor que envenena.
function soltarDoPoco(e, est, a, dt) {
  e.t -= dt;
  if ((e.tBorb = (e.tBorb || 0) - dt) <= 0) { e.tBorb = 0.1; emitir(est, "bolha-borbulha", e.bx, e.y + 2); }
  if (e.t > 0) return;
  if (e.golpe === "vapor") {
    perigo(est, { tipo: "vapor-acido", x: e.bx, y: e.y, w: 18, h: 4, alto: a.vapor_altura, dur: a.vapor_s }); som(est, "jato");
    Object.assign(e, { fase: "espera", t: a.vapor_s + a.intervalo_s });
    return;
  }
  const tam = a.variar_tamanho ? TAMANHOS_BOLHA[(e.n - 1) % TAMANHOS_BOLHA.length] : TAMANHOS_BOLHA[0], lado = Math.round(14 * tam.esc);
  e.bolha = { id: e.id + "-b" + e.n, tipo: "bolha-acido", nome: "bolha de ácido " + tam.nome, tamanho: tam.nome, esc: tam.esc, rapidez: tam.subida, duracao: a.vida_s * tam.vida,
              x: e.bx, x0: e.bx, y0: e.y, cy: e.y + 2, y: e.y + 7, w: lado, h: lado, t: 0, piscar: 0, sala: e.sala, area: e.area };
  est.novas.push(e.bolha); som(est, "bolha-solta");
  Object.assign(e, { fase: "espera", t: a.intervalo_s });
}

function estourarBolha(est, e) {
  e.morta = true; som(est, "bolha-estouro");
  emitir(est, "bolha-estouro", e.x, e.y - e.h / 2);
  est.faiscas.push({ x: e.x, y: e.y - e.h / 2, t: 0, bolha: true, esc: e.esc ?? 1 });
}

export function criarEntidades(est) {
  const m = est.mundo, lista = [];
  for (const [id, s] of Object.entries(m.salas)) {
    const o = origem(id), area = areaDe(id);
    const chefeNaSala = s.markers.some(k => k.kind === "boss");
    for (const k of s.markers) {
      if (est.resolvidos.has(k.id)) continue;
      const x = o.x + k.x / 100 * SALA_W, yM = o.y + k.y / 100 * SALA_H;
      const y = superficie(m, x, yM - 14, est) ?? o.y + 13 * T;
      const base = { id: k.id, nome: k.name, x, y, t: 0, piscar: 0, sala: id, area };
      switch (k.kind) {
        case "diabo": lista.push(novaGarrafa(est, { ...base, nome: base.nome?.replace("diabo", "homúnculo") }, "homunculo", chefeNaSala, k.id === "D01")); break;
        case "fogo": case "vento": case "fumaca":
          lista.push({ ...base, tipo: "djinn", sub: k.kind, w: 9, h: 10, fase: "selado", vida: est.aj["djinn-" + k.kind].vida, casa: { x, y } }); break;
        case "tigela": lista.push({ ...base, tipo: "tigela", w: 11, h: 7, fase: "contida", vida: est.aj["espirito-tigela"].vida }); break;
        case "homunculo": lista.push({ ...base, tipo: "homunculo", w: 9, h: 12, fase: "repouso", vida: est.aj.homunculo.vida }); break;
        case "veneno": case "volatil":
          if (k.y >= 88) lista.push({ ...base, tipo: "poca-fixa", w: 30, h: 4 });
          else lista.push({ ...base, tipo: "frasco-veneno", sub: k.kind, w: 16, h: 22, fase: "parado" });
          break;
        case "item": {
          const item = ITENS[k.name] || "elixir-solar";
          lista.push({ ...base, tipo: "item", item, w: 8, h: 10, escondido: item === "anel" || item === "pedra" });
          break;
        }
        case "checkpoint": lista.push({ ...base, tipo: "retorno", w: 16, h: 20 }); break;
        case "maquina": lista.push({ ...base, tipo: "maquina", w: 60, h: 95, fria: k.id === "M0" }); break;
        case "lift":
          if (/v[áa]lvula/i.test(k.name)) lista.push({ ...base, tipo: "valvula", w: 12, h: 12, ligada: false });
          else if (/jato/i.test(k.name)) lista.push({ ...base, tipo: "jato", w: 20, h: 150 });
          break;
        case "boss": {
          const chefe = /sapo/i.test(k.name) ? "sapo" : /bael/i.test(k.name) ? "bael" : "astarot";
          if (!est.flags[chefe]) lista.push(criarChefe(est, chefe, { ...base, area: areaArena(chefe), sempre: true }));
          else if (chefe === "sapo" && !est.flags.materia) lista.push(soltar("materia-negra", base));
          else if (chefe === "bael" && !est.flags.prata) lista.push(soltar("prata", base));
          break;
        }
      }
    }
  }
  // letras dos mapas
  const pares = {};
  for (const L of m.letras) {
    const id = `${L.ch}-${L.sala}-${L.col}-${L.lin}`, resolvido = est.resolvidos.has(id);
    if (resolvido && L.ch !== "D") continue;   // a porta já aberta volta aberta depois da morte, sem sumir do cenário
    const xc = L.col * T + T / 2, topo = L.lin * T, area = areaDe(L.sala);
    const chao = superficie(m, xc, topo, est) ?? topo + T;
    const base = { id, x: xc, y: chao, t: 0, piscar: 0, sala: L.sala, area };
    const lado = olharLivre(m, L.col, L.lin);
    switch (L.ch) {
      case "%": lista.push({ ...base, tipo: "desmorona", y: topo + T, w: T, h: T, solido: true, fase: "firme", casaY: topo + T }); break;
      case "A": lista.push({ ...base, tipo: "alambique", w: 22, h: 30, fase: "repouso", t: 1 + (L.col % 3) * 0.6 }); break;
      case "F": lista.push({ ...base, tipo: "atanor", w: 26, h: 38, fase: "repouso", t: 1.2, olhar: lado }); break;
      case "K": lista.push({ ...base, tipo: "caldeirao", w: 26, h: 24, fase: "repouso", t: 1.5 + (base.x * 0.37 % 1.2) }); break;   // fases desencontradas entre caldeirões
      case "B": lista.push({ ...base, tipo: "fole", w: 40, h: 20, fase: "repouso", t: 1.0, olhar: lado }); break;
      case "T": lista.push({ ...base, tipo: "tanque", w: 26, h: 34, fase: "repouso", t: 1.5, vida: est.aj.tanque.vida, filhos: 0 }); break;
      case "P": { const teto = tetoAcima(m, L.col, L.lin); lista.push({ ...base, tipo: "prensa", w: 28, h: 16, teto, chao, y: teto + 16, fase: "alto", t: 1 + (L.col % 4) * 0.4 }); break; }
      case "C": { const teto = tetoAcima(m, L.col, L.lin); lista.push({ ...base, tipo: "cadinho", w: 12, h: 12, y: teto + 18, teto, fase: "repouso", t: 0.5 + (L.col % 3) * 0.5 }); break; }
      case "L": lista.push({ ...base, tipo: "alavanca", w: 12, h: 14, ligada: false }); break;
      // porta: trancada quando a sala tem uma chave (*) no mapa; abre com a mão depois de pegar a chave da sala
      case "D": lista.push({ ...base, tipo: "porta", w: 10, h: 48, solido: !resolvido, fase: resolvido ? "aberta" : "fechada", trancada: m.letras.some(k => k.ch === "*" && k.sala === L.sala) }); break;
      case "*": lista.push({ ...base, tipo: "item", item: "chave", nome: "chave", w: 8, h: 10, escondido: false }); break;
      case "i": lista.push({ ...base, tipo: "item", item: "enxofre", nome: "fogo de enxofre", w: 10, h: 14, escondido: false }); break;
      case "q": lista.push({ ...base, tipo: "item", item: "quintessencia", nome: "quintessência", w: 10, h: 14, escondido: false }); break;
      case "c": lista.push({ ...base, tipo: "corvo", w: 14, h: 12, fase: "pousado", vida: 1, olhar: -lado, casa: { x: xc, y: chao } }); break;
      case "l": lista.push({ ...base, tipo: "larva", w: 12, h: 8, fase: "rasteja", vida: 1, olhar: -1, vx: 0, vy: 0 }); break;
      case "g": lista.push(novaGarrafa(est, base, "homunculo", false, false)); break;
      case "e": lista.push(novaGarrafa(est, base, "elixir-solar", false, false)); break;
      case "u": lista.push(novaGarrafa(est, base, "marte", false, false)); break;
      case "x": lista.push({ ...base, tipo: "frasco-veneno", sub: "volatil", w: 16, h: 22, fase: "parado" }); break;
      case "[": case "]": case "^": case "_": (pares[L.sala] ||= []).push(L); break;
      default: if (CRIADORES[L.ch]) lista.push(...CRIADORES[L.ch](est, base, L));
    }
  }
  // poços de ácido largos: cada um solta uma bolha de tempos em tempos (proposta do ChatGPT, aprovada pelo autor)
  // nos poços bem largos, dois emissores, um em cada metade, com os avisos defasados meio ciclo (bolhas alternadas)
  const ab = est.aj.bolha;
  for (const p of pocosDeAcido(m, ab.largura_min)) {
    const sala = salaEm(p.x0 + 1, p.y - 1); if (!sala) continue;
    const duas = ab.duas_largura_min > 0 && p.x1 - p.x0 >= ab.duas_largura_min * T, meio = Math.round((p.x0 + p.x1) / 2 / T) * T;
    let primeiro = null;
    for (const [x0, x1] of duas ? [[p.x0, meio], [meio, p.x1]] : [[p.x0, p.x1]]) {
      const e = { id: `poco-${sala}-${x0 / T}`, tipo: "poco-acido", oculto: true, x: (x0 + x1) / 2, y: p.y, x0, x1, w: x1 - x0, h: 2,
                  t: 1 + (p.x0 * 0.013 % 1.5), fase: "espera", n: 0, sala, area: areaDe(sala) };
      if (primeiro) e.segue = primeiro;   // o segundo avisa um pouco depois do primeiro, com o mesmo golpe e o mesmo tamanho
      primeiro ??= e; lista.push(e);
    }
  }
  // plataformas que andam: [ ... ] na mesma linha, ^ ... _ na mesma coluna
  for (const [sala, ls] of Object.entries(pares)) {
    for (const a of ls.filter(l => l.ch === "[")) {
      const b = ls.find(l => l.ch === "]" && l.lin === a.lin && l.col > a.col); if (!b) continue;
      lista.push({ id: `mov-${sala}-${a.col}`, tipo: "plataforma", movel: true, x: a.col * T, y: a.lin * T, w: 3 * T, h: 6,
                   x0: a.col * T, x1: (b.col + 1) * T - 3 * T, vel: 38, dir: 1, dx: 0, sala, area: areaDe(sala), t: 0 });
    }
    for (const a of ls.filter(l => l.ch === "^")) {
      const b = ls.find(l => l.ch === "_" && l.col === a.col && l.lin > a.lin); if (!b) continue;
      lista.push({ id: `mov-${sala}-${a.col}v`, tipo: "plataforma", movel: true, vertical: true, x: (a.col - 1) * T, y: b.lin * T, w: 3 * T, h: 6,
                   y0: a.lin * T, y1: b.lin * T, vel: 30, dir: -1, dx: 0, sala, area: areaDe(sala), t: 0 });
    }
  }
  return lista;
}

function novaGarrafa(est, base, conteudo, porChefe, demonstracao) {
  // o feixe do sensor vai até o piso abaixo da prateleira onde a garrafa está (não até a própria prateleira)
  const m = est.mundo, cx = Math.floor(base.x / T);
  let cy = Math.floor((base.y + 2) / T);
  if (cy * T === base.y) while (cy < m.h / T && m.bloco(cx, cy)) cy++;
  const alvoY = superficie(m, base.x, cy * T, est);
  return { ...base, tipo: "garrafa", w: 8, h: 14, fase: "parada", porChefe, demonstracao, conteudo, casa: { x: base.x, y: base.y }, alvoY };
}

function olharLivre(m, col, lin) {   // para que lado há mais espaço livre na linha
  let e = 0, d = 0;
  while (e < 12 && !solidoB(m.bloco(col - e - 1, lin))) e++;
  while (d < 12 && !solidoB(m.bloco(col + d + 1, lin))) d++;
  return d >= e ? 1 : -1;
}

function tetoAcima(m, col, lin) {
  let l = lin; while (l > 0 && !solidoB(m.bloco(col, l - 1))) l--;
  return l * T;
}

function soltar(item, base) {
  return { ...base, id: "solto-" + item, nome: item, tipo: "item", item, w: 8, h: 10, t: 0, piscar: 0, escondido: false, sempre: false };
}

function criarChefe(est, chefe, base) {
  const vida = est.aj[chefe].vida;
  if (chefe === "sapo") return { ...base, tipo: "sapo", chefe, w: 76, h: 70, vida, vidaMax: vida, fase: "nenhuma", t: 0, faseLuta: 1, passoPadrao: 0, lingua: 0, altura: 0, olhar: -1 };
  if (chefe === "bael") return { ...base, tipo: "bael", chefe, w: 48, h: 50, vida, vidaMax: vida, fase: "andar", t: 2, ciclo: 0, olhar: -1, invisivel: 0, atordoado: 0, cabeca: "sapo" };
  return { ...base, tipo: "astarot", chefe, w: 72, h: 68, vida, vidaMax: vida, fase: "andar", t: 2, ciclo: 0, olhar: 1, montado: true, atordoado: 0 };
}

// Homúnculo que escapa de um frasco (porte 1) ou da retorta-mãe (1 a 3). Comportamento em grandes.js.
export function soltarHomunculo(est, x, y, pausa, porte = 1) {
  est.novas.push({ id: "homunculo-" + Math.round(est.t * 1000) + "-" + Math.round(x), tipo: "homunculo-solto", nome: "homúnculo", x, y: y - 1, w: [9, 14, 20][porte - 1], h: [13, 20, 30][porte - 1],
                   porte, t: pausa, fase: "surgindo", vida: est.aj["homunculo-solto"].vida * porte, piscar: 0, olhar: -1, vx: 0, vy: 0, sala: est.sala, area: areaDe(est.sala) });
  som(est, "djinn-surge");
}

// Elixir de uma garrafa apanhada: o mesmo efeito do item.
export function beber(est, item) { aplicarItem(est, item); texto(est, "item." + item); som(est, "item"); }

// Ponto barrado: bloco sólido do mapa ou um sólido do estado (porta fechada, portão, bloco que desmorona).
// Ácido no chão em (x, pés em y): a superfície do líquido conta como chão para a física, mas a larva e o homúnculo a evitam.
export const liquidoEm = (est, x, y) => est.mundo.bloco(Math.floor(x / T), Math.floor((y + 2) / T)) === B.ACIDO;
export const LARVA_QUEIMA_S = 0.9;

// Ronda da larva: 1/6 da largura da tela.
export const RONDA_LARVA = 320 / 6;
// Escalada da larva (pedido do autor, 25/12/2026): sobe paredes e obstáculos em vez de pular; desce beiradas de até
// LARVA_DESCE px. Se a parede não tem saída em cima (teto, porta) até LARVA_ESCALA px, solta-se, cai e volta.
export const LARVA_SOBE = 30, LARVA_DESCE = 96, LARVA_ESCALA = 64;   // px/s; px; px
// Chão da larva no sentido lado, descendo beiradas: livre de ácido até dist px (paredes ela escala).
function semAcido(est, e, lado, dist) {
  for (let d = 6; d < dist; d += 4) {
    const x = e.x + lado * d, y = superficie(est.mundo, x, e.y - 2, est);
    if (y !== null && y - e.y <= LARVA_DESCE && liquidoEm(est, x, y)) return false;
  }
  return true;
}
// Chão contínuo, sem parede nem porta, da larva até dist px no sentido lado.
export function caminhoLivre(est, e, lado, dist) {
  for (let d = 6; d < dist; d += 4) {
    const x = e.x + lado * d;
    if (barrado(est, x, e.y - 4) || Math.abs((superficie(est.mundo, x, e.y - 2, est) ?? -99) - e.y) >= 1 || liquidoEm(est, x, e.y)) return false;
  }
  return true;
}

export function barrado(est, x, y) {
  if (solidoB(est.mundo.bloco(Math.floor(x / T), Math.floor(y / T)))) return true;
  return (est.solidos || []).some(r => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h);
}

// ---------- comportamentos ----------

export const COMPORTAMENTOS = {

  // Garrafa na prateleira: um sensor (feixe até o piso) a derruba; cai, quebra e solta o que leva.
  // Com a mão no momento certo, o herói a apanha e pode lançá-la ou beber o elixir.
  garrafa: {
    atualizar(e, est, dt) {
      const a = est.aj.garrafa, h = est.heroi;
      if (e.fase === "parada") {
        if (e.porChefe) return;
        if (e.demonstracao) { if (e.sala === est.sala && distX(est, e) < 170) armarGarrafa(est, e); return; }
        const feixe = { x: e.x - 3, y: e.y, w: 6, h: Math.max(4, (e.alvoY ?? e.y + 200) - e.y) };
        if (toca(feixe, retHeroi(h))) armarGarrafa(est, e);
      } else if (e.fase === "aviso") {
        if ((e.t -= dt) <= 0) { e.fase = "caindo"; e.vy = 0; }
      } else if (e.fase === "caindo") {
        e.vy += G_OBJ * dt; e.y += e.vy * dt;
        if (!e.demonstracao && tocaHeroi(est, e)) {
          if (h.tMao > 0 && !h.carrega) {
            e.morta = true; est.resolvidos.add(e.id); h.carrega = { tipo: "garrafa", id: e.id, conteudo: e.conteudo }; som(est, "mao");
            texto(est, e.conteudo === "homunculo" ? "garrafa.apanhada" : e.conteudo === "marte" ? "garrafa.marte" : "garrafa.elixir"); return;
          }
          ferir(est, a.dano_contato, e.x); quebrarGarrafa(est, e); return;
        }
        if (e.alvoY === null || e.y > e.area.y1 + 40) { e.morta = true; return; }
        if (e.y >= e.alvoY) { e.y = e.alvoY; quebrarGarrafa(est, e); }
      } else if (e.fase === "quebrada") {
        if ((e.t -= dt) <= 0 && !e.soltou) {
          e.soltou = true;
          if (e.conteudo === "homunculo") {
            soltarHomunculo(est, e.x, e.y, a.pausa_ruptura_s);
            if (e.demonstracao) est.novas[est.novas.length - 1].fugitivo = true;
          }
        }
        if (e.soltou && (e.tCaco = (e.tCaco ?? 0.6) - dt) <= 0) {
          if (e.porChefe) Object.assign(e, { fase: "reposta", t: 5 }); else e.morta = true;
        }
      } else if (e.fase === "reposta") {
        if ((e.t -= dt) <= 0) Object.assign(e, { fase: "parada", x: e.casa.x, y: e.casa.y, soltou: false, tCaco: undefined });
      }
    },
    atingido(e) {
      if (e.fase !== "parada" && e.fase !== "aviso") return false;
      e.fase = "caindo"; e.vy = 0; return true;
    },
  },

  // Djinns: receptáculo selado → aviso → materialização → ciclo de ataque → dissipação.
  djinn: {
    atualizar(e, est, dt) {
      const a = est.aj["djinn-" + e.sub], h = est.heroi;
      e.t -= dt;
      if (e.fase === "selado") { if (distX(est, e) < 140 && Math.abs(h.y + h.h - e.casa.y) < 110) despertar(est, e); return; }
      if (e.fase === "aviso-receptaculo") { if (e.t <= 0) { Object.assign(e, { fase: "surgindo", t: 0.6 }); som(est, "djinn-surge"); } return; }
      if (e.fase === "surgindo") { if (e.t <= 0) Object.assign(e, { fase: "repouso", t: 0.8 }); return; }
      if (e.fase === "dissipando") { if (e.t <= 0) { e.morta = true; est.resolvidos.add(e.id); } return; }
      e.olhar = ladoDoHeroi(est, e);
      if (e.sub === "fogo") djinnFogo(e, est, a);
      else if (e.sub === "vento") djinnVento(e, est, a);
      else djinnFumaca(e, est, a, dt);
      if (e.solido_ !== false && tocaHeroi(est, e, retDjinn(e))) ferir(est, 1, e.x);
    },
    atingido(e, est, dano) {
      if (e.fase === "selado") { despertar(est, e); return true; }
      if (["aviso-receptaculo", "surgindo", "dissipando"].includes(e.fase) || e.solido_ === false) return false;
      if (perderVida(est, e, dano)) Object.assign(e, { fase: "dissipando", t: 0.6 });
    },
  },

  // Tigela de encantamento: perturbada, solta um espírito que emite ondas saltáveis.
  tigela: {
    atualizar(e, est, dt) {
      const a = est.aj["espirito-tigela"];
      e.t -= dt;
      if (e.fase === "contida") return;
      if (e.fase === "surgindo") { if (e.t <= 0) Object.assign(e, { fase: "ativo", t: 0.6 }); return; }
      if (e.fase === "dissipando") { if (e.t <= 0) { e.morta = true; est.resolvidos.add(e.id); } return; }
      if (e.t <= 0) {
        e.t = a.intervalo_ondas_s;
        for (const lado of [-1, 1]) perigo(est, { tipo: "onda", x: e.x, y: e.y, vx: lado * 90, w: 7, h: 10, dur: 2.2, dano: a.dano, area: e.area });
        som(est, "onda");
      }
      if (tocaHeroi(est, e, retEspirito(e))) ferir(est, a.dano, e.x);
    },
    atingido(e, est, dano) {
      if (e.fase === "contida") { Object.assign(e, { fase: "surgindo", t: 0.8 }); som(est, "garrafa-quebra"); return true; }
      if (e.fase !== "ativo") return false;
      if (perderVida(est, e, dano)) Object.assign(e, { fase: "dissipando", t: 0.6 });
    },
  },

  // Homúnculo: bate no vidro (aviso) e lança um pulso lento que encolhe o herói.
  homunculo: {
    atualizar(e, est, dt) {
      const a = est.aj.homunculo, c = centroHeroi(est.heroi);
      e.t -= dt;
      if (e.fase === "repouso") { if (e.t <= 0 && Math.hypot(c.x - e.x, c.y - e.y) < 180) Object.assign(e, { fase: "aviso", t: a.aviso_s }); }
      else if (e.fase === "aviso" && e.t <= 0) {
        const dx = c.x - e.x, dy = c.y - (e.y - 6), d = Math.hypot(dx, dy) || 1;
        tiro(est, { tipo: "pulso", x: e.x, y: e.y - 6, vx: dx / d * 80, vy: dy / d * 80, r: 5, encolhe: true });
        som(est, "onda");
        Object.assign(e, { fase: "repouso", t: a.recarga_s });
      }
    },
    atingido(e, est, dano) { if (perderVida(est, e, dano)) { e.morta = true; est.resolvidos.add(e.id); som(est, "garrafa-quebra"); } },
  },

  // Frascos de veneno: o verde cai e forma poça; o volátil quebra no lugar e solta nuvem.
  "frasco-veneno": {
    atualizar(e, est, dt) {
      const a = est.aj.veneno, h = est.heroi;
      if (e.fase === "parado") {
        const perto = e.sub === "volatil" ? distX(est, e) < 36 && Math.abs(h.y + h.h - e.y) < 40 : distX(est, e) < 40 && h.y > e.y - 4;
        if (perto) { Object.assign(e, { fase: "aviso", t: a.aviso_s }); som(est, "garrafa-aviso"); }
      } else if (e.fase === "aviso") {
        if ((e.t -= dt) <= 0) quebrarVeneno(est, e);
      } else if (e.fase === "caindo") {
        e.vy += G_OBJ * dt; e.y += e.vy * dt;
        if (e.alvoY === null || e.y > e.area.y1 + 40) { e.morta = true; return; }
        if (e.y >= e.alvoY) {
          e.y = e.alvoY; e.morta = true; som(est, "garrafa-quebra");
          perigo(est, { tipo: "poca", x: e.x, y: e.y, w: 28, h: 4, dur: a.poca_s, dissipa: true });
          quebraFrasco(est, "verde", e.x, e.y);
        }
      }
    },
    atingido(e, est) { if (e.fase === "parado" || e.fase === "aviso") { quebrarVeneno(est, e); return true; } return false; },
  },

  "poca-fixa": {
    atualizar(e, est, dt) {
      e.t += dt; e.ativa = (e.t % 5) < 3;
      if (e.ativa && tocaHeroi(est, e)) envenenar(est);
    },
  },

  item: {
    atualizar(e, est) {
      if (e.escondido) {
        if (e.item === "anel" && est.flags.rubedo) e.escondido = false;
        if (e.item === "pedra" && est.flags.astarot) e.escondido = false;
        return;
      }
      if (tocaHeroi(est, e)) recolher(est, e);
    },
  },

  retorno: {
    atualizar(e, est) {
      if (tocaHeroi(est, e) && est.retorno.id !== e.id) {
        est.retorno = { sala: e.sala, x: e.x, y: e.y, id: e.id };
        est.heroi.vida = Math.max(est.heroi.vida, est.aj.heroi.vida);
        som(est, "retorno"); texto(est, "retorno");
      }
    },
  },

  // A máquina da torre: a mão (ou o golpe) na M2 destila a prata e a matéria negra.
  maquina: {
    atualizar() {},
    mao(e, est) { return acionarMaquina(e, est); },
    atingido(e, est) { return acionarMaquina(e, est); },
  },

  // Válvulas: TV1 liga a máquina; as outras soltam vapor (revelam Bael, dissipam o hálito de Astarot).
  valvula: {
    atualizar(e, est, dt) { if (e.ligada && (e.t -= dt) <= 0) e.ligada = false; },
    mao(e, est) { return girarValvula(e, est); },
    atingido(e, est) { return girarValvula(e, est); },
  },

  // Jato de vapor: borbulha, sopra para cima, descansa. Ativo a partir do albedo.
  jato: {
    atualizar(e, est, dt) {
      if (!est.flags.albedo) { e.fase = "frio"; return; }
      e.t = (e.t + dt) % 3;
      e.fase = e.t < 0.7 ? "aviso" : e.t < 1.7 ? "sopro" : "pausa";
      if (e.fase !== "sopro") return;
      const h = est.heroi, col = { x: e.x - e.w / 2, y: e.y - e.h, w: e.w, h: e.h };
      if (toca(col, retHeroi(h)) && h.vy > -est.v0 * 1.05) { h.vy = -est.v0 * 1.2; h.chao = false; h.escada = false; }
    },
  },

  // ---------- chão, portas e alavancas ----------

  desmorona: {
    atualizar(e, est, dt) {
      const h = est.heroi;
      if (e.fase === "firme") {
        const pisa = h.chao && Math.abs(h.y + h.h - (e.y - e.h)) < 1 && h.x < e.x + e.w / 2 && h.x + h.w > e.x - e.w / 2;
        if (pisa) Object.assign(e, { fase: "treme", t: 0.35 });
      } else if (e.fase === "treme") {
        if ((e.t -= dt) <= 0) Object.assign(e, { fase: "cai", t: 3.5, vy: 0, solido: false });
      } else if (e.fase === "cai") {
        e.vy += G_OBJ * dt; e.y += e.vy * dt;
        if ((e.t -= dt) <= 0 && !toca(retHeroi(h), { x: e.x - 8, y: e.casaY - 16, w: 16, h: 16 })) Object.assign(e, { fase: "firme", y: e.casaY, solido: true });
      }
    },
  },

  porta: {
    atualizar() {},
    mao(e, est) {
      if (e.fase !== "fechada") return false;
      if (e.trancada && !est.chaves?.has(e.sala)) { texto(est, "porta.trancada"); return true; }
      if (e.trancada) texto(est, "porta.destrancada");
      Object.assign(e, { fase: "aberta", solido: false, abriuEm: est.t }); est.resolvidos.add(e.id); texto(est, "porta.aberta"); return true;
    },
  },

  // Alavanca: desliga por um tempo as máquinas perigosas da mesma tela.
  alavanca: {
    atualizar(e, est, dt) { if (e.ligada && (e.t -= dt) <= 0) e.ligada = false; },
    mao(e, est) {
      if (e.ligada) return false;
      const dur = est.aj.maquinas.desligada_s;
      e.ligada = true; e.t = dur;
      let n = 0;
      for (const o of est.entidades) if (o.sala === e.sala && MAQUINAS.has(o.tipo) && !o.morta && o.fase !== "quebrado") {
        o.desligada = dur; n++;
        // Interrompe também o ataque em curso, sem apagar perigos de outras origens.
        for (const p of est.perigos) if (p.fonte === o.id) p.morto = true;
        if (o.tipo === "prensa" && o.fase !== "alto") { o.fase = "sobe"; o.vy = 0; }
      }
      est.perigos = est.perigos.filter(p => !p.morto);
      texto(est, n ? "alavanca.desliga" : "alavanca.nada");
      return true;
    },
  },

  plataforma: {
    atualizar(e, est, dt) {
      if (e.vertical) {
        const ny = e.y + e.dir * e.vel * dt;
        if (ny < e.y0 || ny > e.y1) e.dir *= -1;
        e.y = Math.max(e.y0, Math.min(e.y1, ny)); e.dx = 0;
      } else {
        const nx = e.x + e.dir * e.vel * dt;
        if (nx < e.x0 || nx > e.x1) e.dir *= -1;
        const x = Math.max(e.x0, Math.min(e.x1, nx)); e.dx = x - e.x; e.x = x;
      }
    },
  },

  // ---------- máquinas: repouso → aviso → efeito → recarga ----------

  alambique: {
    atualizar(e, est, dt) {
      if (desligada(e, dt)) return;
      const a = est.aj.maquinas;
      e.t -= dt;
      if (e.fase === "repouso" && e.t <= 0) Object.assign(e, { fase: "aviso", t: a.aviso_s });
      else if (e.fase === "aviso" && e.t <= 0) {
        Object.assign(e, { fase: "efeito", t: a.gas_s });
        perigo(est, { tipo: "gas", fonte: e.id, x: e.x, y: e.y, w: 50, h: 34, dur: a.gas_s });
        som(est, "vapor");
      } else if (e.fase === "efeito" && e.t <= 0) Object.assign(e, { fase: "repouso", t: a.alambique_pausa_s });
    },
  },

  atanor: {
    atualizar(e, est, dt) {
      if (desligada(e, dt)) return;
      const a = est.aj.maquinas;
      e.t -= dt;
      if (e.fase === "repouso" && e.t <= 0) Object.assign(e, { fase: "aviso", t: a.aviso_s });
      else if (e.fase === "aviso" && e.t <= 0) {
        Object.assign(e, { fase: "efeito", t: a.fogo_s });
        perigo(est, { tipo: "fogo", fonte: e.id, x: e.x + e.olhar * (e.w / 2 + 26), y: e.y - 6, w: 52, h: 14, dur: a.fogo_s, dano: 1, olhar: e.olhar });
        som(est, "fogo");
      } else if (e.fase === "efeito" && e.t <= 0) Object.assign(e, { fase: "repouso", t: a.atanor_pausa_s });
    },
  },

  prensa: {
    atualizar(e, est, dt) {
      const a = est.aj.maquinas;
      if (e.desligada > 0) {
        e.desligada = Math.max(0, e.desligada - dt);
        const topo = e.teto + 16;
        e.y = Math.max(topo, e.y - a.prensa_subida * dt);
        e.fase = e.y === topo ? "alto" : "sobe";
        e.t = a.prensa_pausa_s;
        return;
      }
      e.t -= dt;
      const fundo = e.chao, topo = e.teto + 16;
      if (e.fase === "alto" && e.t <= 0) Object.assign(e, { fase: "aviso", t: 0.5 });
      else if (e.fase === "aviso" && e.t <= 0) Object.assign(e, { fase: "desce", vy: 0 });
      else if (e.fase === "desce") {
        e.vy += 1400 * dt; e.y += e.vy * dt;
        if (e.y >= fundo) { e.y = fundo; Object.assign(e, { fase: "embaixo", t: 0.45 }); som(est, "ataque"); perigo(est, { tipo: "poeira", x: e.x, y: fundo, w: 32, h: 6, dur: 0.35, inofensivo: true }); }
        if (tocaHeroi(est, e)) ferir(est, a.prensa_dano, e.x);
      } else if (e.fase === "embaixo") {
        if (tocaHeroi(est, e)) ferir(est, a.prensa_dano, e.x);
        if (e.t <= 0) e.fase = "sobe";
      } else if (e.fase === "sobe") {
        e.y -= a.prensa_subida * dt;
        if (e.y <= topo) { e.y = topo; Object.assign(e, { fase: "alto", t: a.prensa_pausa_s }); }
      }
    },
  },

  caldeirao: {
    atualizar(e, est, dt) {
      if (desligada(e, dt)) return;
      const a = est.aj.maquinas;
      e.t -= dt;
      if (e.fase === "repouso" && e.t <= 0) Object.assign(e, { fase: "aviso", t: a.aviso_s });
      else if (e.fase === "aviso" && e.t <= 0) {
        for (const [vx, vy] of [[-70, -230], [10, -260], [80, -220]])
          tiro(est, { tipo: "gota", x: e.x, y: e.y - e.h - 6, vx, vy, gravidade: G_OBJ, r: 3, dano: 1, respingo: true, fervente: true });   // da boca (30 px), onde a bolha estoura
        som(est, "fogo");
        Object.assign(e, { fase: "efeito", t: 0.4 });
      } else if (e.fase === "efeito" && e.t <= 0) Object.assign(e, { fase: "repouso", t: a.caldeirao_pausa_s });
    },
  },

  fole: {
    atualizar(e, est, dt) {
      if (desligada(e, dt)) return;
      const a = est.aj.maquinas;
      e.t -= dt;
      if (e.fase === "repouso" && e.t <= 0) Object.assign(e, { fase: "aviso", t: a.aviso_s });
      else if (e.fase === "aviso" && e.t <= 0) {
        Object.assign(e, { fase: "efeito", t: a.sopro_s });
        perigo(est, { tipo: "vento", fonte: e.id, x: e.x + e.olhar * (e.w / 2 + 64), y: e.y, w: 128, h: 48, dur: a.sopro_s, empurrao: e.olhar * a.fole_empurrao, olhar: e.olhar, bico: 6 });   // bico: altura da saída do ar acima do piso, no desenho
        som(est, "vento");
      } else if (e.fase === "efeito" && e.t <= 0) Object.assign(e, { fase: "repouso", t: a.fole_pausa_s });
    },
  },

  cadinho: {
    atualizar(e, est, dt) {
      if (desligada(e, dt)) return;
      const a = est.aj.maquinas;
      e.t -= dt;
      if (e.fase === "repouso" && e.t <= 0) Object.assign(e, { fase: "aviso", t: 0.5 });
      else if (e.fase === "aviso" && e.t <= 0) {
        tiro(est, { tipo: "metal", x: e.x, y: e.y + 2, vx: 0, vy: 0, gravidade: 700, r: 3, dano: 1, respingo: true });
        Object.assign(e, { fase: "repouso", t: a.cadinho_pausa_s });
      }
    },
  },

  // Tanque de larvas: solta uma larva de tempos em tempos; quebrado com golpes, para.
  tanque: {
    atualizar(e, est, dt) {
      if (e.fase === "quebrado") return;
      if (desligada(e, dt)) return;
      e.t -= dt;
      if (e.fase === "repouso" && e.t <= 0 && distX(est, e) < 220 && e.filhos < 3) Object.assign(e, { fase: "aviso", t: 0.6 });
      else if (e.fase === "repouso" && e.t <= 0) e.t = 0.5;
      else if (e.fase === "aviso" && e.t <= 0) {
        e.filhos++;
        const lado = ladoDoHeroi(est, e);
        est.novas.push({ id: e.id + "-l" + Math.round(est.t * 100), tipo: "larva", x: e.x, y: e.y - e.h + 4, w: 12, h: 8, fase: "salto", vida: 1,
                         olhar: lado, vx: lado * 70, vy: -140, t: 0, piscar: 0, pai: e, sala: e.sala, area: e.area });
        som(est, "onda");
        Object.assign(e, { fase: "repouso", t: est.aj.tanque.intervalo_s });
      }
    },
    atingido(e, est, dano) {
      if (e.fase === "quebrado") return false;
      if (perderVida(est, e, dano)) { e.fase = "quebrado"; est.resolvidos.add(e.id); som(est, "garrafa-quebra"); }
    },
  },

  // ---------- inimigos novos ----------

  // Corvo: pousado; avisa e mergulha onde o herói estava; depois sai voando.
  corvo: {
    atualizar(e, est, dt) {
      const c = centroHeroi(est.heroi);
      e.t -= dt;
      if (e.fase === "pousado") {
        if (distX(est, e) < 120 && c.y > e.y - 20) { Object.assign(e, { fase: "aviso", t: 0.45, olhar: ladoDoHeroi(est, e) }); som(est, "garrafa-aviso"); }
      } else if (e.fase === "aviso" && e.t <= 0) {
        const dx = c.x - e.x, dy = c.y - (e.y - 6), d = Math.hypot(dx, dy) || 1;
        Object.assign(e, { fase: "mergulho", t: 1.1, vx: dx / d * 150, vy: dy / d * 150 });
      } else if (e.fase === "mergulho") {
        e.x += e.vx * dt; e.y += e.vy * dt; e.vy -= 120 * dt;
        if (e.t <= 0) Object.assign(e, { fase: "voo", t: 3 });
      } else if (e.fase === "voo") {
        e.x += e.olhar * 90 * dt; e.y -= 30 * dt + Math.sin(est.t * 8) * 0.6;
        if (e.t <= 0 || e.x < e.area.x0 - 40 || e.x > e.area.x1 + 40) e.morta = true;
      }
      if (e.fase !== "pousado" && tocaHeroi(est, e)) ferir(est, 1, e.x);
    },
    atingido(e, est, dano) { if (perderVida(est, e, dano)) { e.morta = true; est.resolvidos.add(e.id); } },
  },

  // Poço de ácido: invisível; borbulha no ponto de saída (aviso) e solta uma bolha. Só uma bolha por poço de cada vez.
  "poco-acido": {
    atualizar(e, est, dt) {
      const a = est.aj.bolha, viva = e.bolha && !e.bolha.morta;
      if (!viva) e.bolha = null;
      if (e.segue) {   // par: arma quando o primeiro começa a avisar e avisa par_atraso_s depois (pula a vez se a sua bolha ainda voa)
        const A = e.segue;
        if (A.fase === "aviso" && e.nVisto !== A.n) { e.nVisto = A.n; e.armado = a.par_atraso_s; }
        if (e.armado !== undefined && (e.armado -= dt) <= 0) {
          e.armado = undefined;
          if (!viva && e.fase !== "aviso") { e.n = A.n; avisoDoPoco(e, a, A.golpe); }
        }
        if (e.fase === "aviso") soltarDoPoco(e, est, a, dt);
        return;
      }
      if (viva) return;
      if (e.fase === "espera" && (e.t -= dt) <= 0) {
        e.n++;
        avisoDoPoco(e, a, a.vapor_cada && e.n % Math.round(a.vapor_cada) === 0 ? "vapor" : "bolha");
      } else if (e.fase === "aviso") soltarDoPoco(e, est, a, dt);
    },
  },

  // Bolha de ácido solta: sobe até a altura do salto, oscila para os lados e estoura sozinha; o contato fere uma vez, o tiro a estoura.
  "bolha-acido": {
    atualizar(e, est, dt) {
      const a = est.aj.bolha;
      e.t += dt;
      e.cy = Math.max(e.y0 - a.altura, e.cy - a.subida * (e.rapidez ?? 1) * dt);   // centro da bolha
      e.x = e.x0 + Math.sin(e.t * 2.2) * a.oscila * Math.min(1, e.t / 0.8);
      e.y = e.cy + Math.round(Math.sin(e.t * 3.1) * 1.5) + e.h / 2;
      if (e.t >= (e.duracao ?? a.vida_s)) { estourarBolha(est, e); return; }
      const r = 5 * (e.esc ?? 1);
      if (tocaHeroi(est, e, { x: e.x - r, y: e.y - e.h / 2 - r, w: 2 * r, h: 2 * r })) { ferir(est, a.dano, e.x); estourarBolha(est, e); }
    },
    atingido(e, est) { estourarBolha(est, e); },
  },

  // Larva: rasteja até o herói sem cair das bordas; perto, encolhe (aviso) e salta.
  larva: {
    atualizar(e, est, dt) {
      const m = est.mundo;
      e.t -= dt;
      if (e.fase === "queimando") {   // caiu no ácido: afunda, solta fumaça e some
        e.y += 5 * dt;
        if ((e.fumo = (e.fumo || 0) - dt) <= 0) { e.fumo = 0.07; emitir(est, "fumaca-queima", e.x, e.y - 5); }
        if (e.t <= 0) { e.morta = true; if (e.pai) e.pai.filhos--; else est.resolvidos.add(e.id); }
        return;
      }
      if (e.fase !== "salto" && liquidoEm(est, e.x, e.y)) {
        Object.assign(e, { fase: "queimando", t: LARVA_QUEIMA_S, vx: 0 }); emitir(est, "respingo-acido", e.x, e.y); som(est, "bolha-estouro"); return;
      }
      if (e.fase === "sobe") {   // agarrada à parede do lado e.olhar, subindo
        const s = e.olhar, x2 = e.parede + s * 6;
        e.y -= LARVA_SOBE * dt;
        if (!barrado(est, e.parede + s, e.y - 2)) {   // passou do alto da parede: há chão lá em cima?
          const topo = superficie(m, x2, e.y - 2, est);
          if (topo !== null && Math.abs(topo - e.y) <= 4 && !barrado(est, x2, topo - 8) && !liquidoEm(est, x2, topo)) Object.assign(e, { x: x2, y: topo, fase: "rasteja", t: 0.3 });
          else Object.assign(e, { fase: "cai", vy: 0, beco: 5 });
        } else if (barrado(est, e.x, e.y - 12) || e.y < e.area.y0 + 12 || e.base - e.y > LARVA_ESCALA) Object.assign(e, { fase: "cai", vy: 0, beco: 5 });   // teto ou alto demais: sem saída
        if (tocaHeroi(est, e)) ferir(est, 1, e.x);
        return;
      }
      if (e.fase === "baixa") {   // descendo a face da beirada, de cabeça para baixo
        e.y = Math.min(e.alvo, e.y + LARVA_SOBE * dt);
        if (e.y >= e.alvo) Object.assign(e, { fase: "rasteja", t: 0.3 });
        if (tocaHeroi(est, e)) ferir(est, 1, e.x);
        return;
      }
      if (e.fase === "cai") {   // soltou-se no alto de uma parede sem saída: cai e volta pelo outro lado
        e.vy += G_OBJ * dt;
        const chao = superficie(m, e.x, e.y - 2, est);
        e.y += e.vy * dt;
        if (chao !== null && e.y >= chao) Object.assign(e, { y: chao, vy: 0, fase: "rasteja", t: 0.4, olhar: -e.olhar, ronda: 0 });
        if (e.y > e.area.y1 + 60) e.morta = true;
        if (tocaHeroi(est, e)) ferir(est, 1, e.x);
        return;
      }
      if (e.fase === "salto") {
        e.vy += G_OBJ * dt;
        if (barrado(est, e.x + Math.sign(e.vx) * 6, e.y - 4)) e.vx = 0;   // porta ou parede no caminho do salto
        e.x += e.vx * dt;
        const chao = superficie(m, e.x, e.y - 2, est);
        e.y += e.vy * dt;
        if (e.vy > 0 && chao !== null && e.y >= chao) { e.y = chao; Object.assign(e, { fase: "rasteja", t: 0.6, vx: 0 }); }
        if (e.y > e.area.y1 + 60) e.morta = true;
      } else if (e.fase === "rasteja") {
        if (distX(est, e) > 220) return;
        // Vai atrás do herói se não houver ácido no caminho: paredes e obstáculos ela escala, beiradas ela desce. Depois de
        // achar uma parede sem saída (porta, teto), fica uns segundos sem ir para aquele lado e faz ronda (pedidos do autor,
        // 25/12/2026): anda num sentido e inverte a cada RONDA_LARVA px ou no ácido, até o caminho abrir.
        const h = est.heroi, lado = ladoDoHeroi(est, e), dist = distX(est, e);
        if (e.beco > 0) e.beco -= dt;
        const perto = dist < 40 && Math.abs(h.y + h.h - e.y) < 24;
        const livre = !(e.beco > 0) && semAcido(est, e, lado, Math.min(dist, 220));
        if (livre) { e.ronda = null; if (dist > 6) e.olhar = lado; }
        else if (e.ronda == null) e.ronda = 0;   // começa a ronda no sentido em que estava
        const s = e.olhar, nx = e.x + s * 22 * dt, frente = nx + s * 6;
        const chaoFrente = superficie(m, frente, e.y - 2, est), mesmoChao = Math.abs((chaoFrente ?? -99) - e.y) < 1;
        const parede = barrado(est, frente, e.y - 4), acido = liquidoEm(est, frente, e.y);
        if (parede && !acido) {   // escala: agarra-se à face da parede
          let face = frente; while (barrado(est, face - s, e.y - 4) && Math.abs(face - e.x) > 1) face -= s;
          Object.assign(e, { fase: "sobe", parede: face, x: face - s * 4, base: e.y });
        } else if (mesmoChao && !acido) {
          e.x = nx;
          if (e.ronda != null && (e.ronda += 22 * dt) >= RONDA_LARVA) { e.olhar = -s; e.ronda = 0; }
        } else if (!acido && chaoFrente !== null && chaoFrente > e.y && chaoFrente - e.y <= LARVA_DESCE && !liquidoEm(est, frente, chaoFrente) && chaoFrente <= e.area.y1) {
          let borda = e.x; while (Math.abs((superficie(m, borda + s, e.y - 2, est) ?? -99) - e.y) < 1 && Math.abs(borda - e.x) < 8) borda += s;
          Object.assign(e, { fase: "baixa", x: borda + s * 4, alvo: chaoFrente });   // desce a beirada
        } else { e.olhar = -s; e.ronda = 0; }   // ácido ou abismo: volta (entra ou segue na ronda)
        if (perto && livre && caminhoLivre(est, e, lado, dist) && e.t <= 0) Object.assign(e, { fase: "aviso", t: 0.4 });
      } else if (e.fase === "aviso" && e.t <= 0) {
        let molhado = false;   // o salto vai a cerca de 62 px: não salta se cair no ácido
        for (let d = 4; d <= 66 && !molhado; d += 4) molhado = liquidoEm(est, e.x + e.olhar * d, superficie(m, e.x + e.olhar * d, e.y - 30, est) ?? e.y);
        if (molhado) Object.assign(e, { fase: "rasteja", t: 0.8 });
        else Object.assign(e, { fase: "salto", vx: e.olhar * 110, vy: -170 });
      }
      if (tocaHeroi(est, e)) ferir(est, 1, e.x);
    },
    atingido(e, est, dano) {
      if (e.fase === "queimando") return false;
      if (perderVida(est, e, dano)) { e.morta = true; if (e.pai) e.pai.filhos--; else est.resolvidos.add(e.id); }
    },
  },

  // ---------- chefes ----------

  // Sapo do nigredo (miniboss): máquina de estados em SAPO, logo abaixo de COMPORTAMENTOS.
  // O couro é duro (a bola ricocheteia); só os pontos fracos do momento levam dano. Ver SAPO_PADROES.
  sapo: {
    atualizar(e, est, dt) { atualizarSapo(e, est, dt); },
    atingido(e, est, dano, tipoTiro, ponto) { return atingirSapo(e, est, dano, tipoTiro, ponto); },
  },

  // Bael: anda; a cabeça que vai agir se acende. Sapo cospe veneno em arco; homem solta onda e some;
  // gato dá o bote. Invisível, só o vapor das válvulas o revela (e o derruba).
  bael: {
    atualizar(e, est, dt) {
      const c = centroHeroi(est.heroi);
      e.t -= dt; e.atordoado = Math.max(0, e.atordoado - dt);
      if (e.invisivel > 0) e.invisivel = Math.max(0, e.invisivel - dt);
      if (e.atordoado > 0) return;
      const ordem = ["sapo", "homem", "gato"], x0 = e.area.x0 + 40, x1 = e.area.x1 - 40;
      if (e.fase === "andar") {
        e.olhar = ladoDoHeroi(est, e);
        if (Math.abs(c.x - e.x) > 50) e.x += e.olhar * 40 * dt;
        e.x = Math.max(x0, Math.min(x1, e.x));
        if (e.t <= 0) { e.cabeca = ordem[e.ciclo++ % 3]; Object.assign(e, { fase: "aviso", t: e.cabeca === "gato" ? 0.6 : 0.8 }); som(est, "chefe-aviso"); }
      } else if (e.fase === "aviso" && e.t <= 0) {
        if (e.cabeca === "sapo") {
          const tempo = 0.9, dx = c.x - e.x;
          tiro(est, { tipo: "cuspe", x: e.x + e.olhar * 15, y: e.y - 35, vx: dx / tempo, vy: -G_OBJ * tempo / 2 + 35 / tempo, gravidade: G_OBJ, r: 4, dano: est.aj.bael.dano, poca: true });
          som(est, "veneno");
          Object.assign(e, { fase: "andar", t: 2.0 });
        } else if (e.cabeca === "homem") {
          perigo(est, { tipo: "onda", x: e.x, y: e.y, vx: e.olhar * 150, w: 8, h: 12, dur: 2.6, dano: est.aj.bael.dano, area: e.area });
          som(est, "onda");
          Object.assign(e, { fase: "andar", t: 3.2 }); e.invisivel = 3;
        } else { Object.assign(e, { fase: "bote", t: 0.5 }); som(est, "ataque"); }
      } else if (e.fase === "bote") {
        e.x += e.olhar * 260 * dt; e.x = Math.max(x0, Math.min(x1, e.x));
        if (e.t <= 0) Object.assign(e, { fase: "andar", t: 2.0 });
      }
      if ((e.invisivel <= 0 || e.fase === "bote") && tocaHeroi(est, e)) ferir(est, est.aj.bael.dano, e.x);
    },
    atingido(e, est, dano) {
      if (e.invisivel > 0) return false;
      const mult = e.atordoado > 0 ? 2 : 1;
      if (perderVida(est, e, dano * mult)) vencerChefe(est, e, "prata");
    },
  },

  // Astarot: montado, cruza a câmara; solta o hálito (nuvem baixa; o alto fica livre; o anel e a
  // Essência lunar protegem; as válvulas dissipam). Com metade da vida, luta a pé com a víbora.
  astarot: {
    atualizar(e, est, dt) {
      const c = centroHeroi(est.heroi);
      e.t -= dt; e.atordoado = Math.max(0, e.atordoado - dt);
      if (e.montado && e.vida <= e.vidaMax / 2) {
        Object.assign(e, { montado: false, w: 24, h: 48, fase: "andar", t: 1.5 });
        est.perigos = est.perigos.filter(p => p.tipo !== "halito");
        som(est, "chefe-aviso");
      }
      if (e.atordoado > 0) return;
      if (e.fase === "andar") {
        e.olhar = e.montado ? (e.olhar || 1) : ladoDoHeroi(est, e);
        e.x += e.olhar * (e.montado ? 35 : 50) * dt;
        if (e.montado && (e.x < e.area.x0 + 60 || e.x > e.area.x1 - 60)) { e.x = Math.max(e.area.x0 + 60, Math.min(e.area.x1 - 60, e.x)); e.olhar *= -1; }
        if (!e.montado) e.x = Math.max(e.area.x0 + 20, Math.min(e.area.x1 - 20, e.x));
        if (!e.montado && Math.abs(c.x - e.x) < 45 && e.t <= 0.8) { Object.assign(e, { fase: "aviso-bote", t: 0.5 }); som(est, "chefe-aviso"); }
        else if (e.t <= 0) {
          e.ciclo++;
          if (e.montado || e.ciclo % 2 === 0) { Object.assign(e, { fase: "inspira", t: 1.0 }); som(est, "chefe-aviso"); }
          else e.t = 1.5;
        }
      } else if (e.fase === "inspira" && e.t <= 0) {
        const topo = e.area.y0 + 0.40 * SALA_H;
        perigo(est, { tipo: "halito", x: (e.area.x0 + e.area.x1) / 2, y: e.area.y1, w: e.area.x1 - e.area.x0, h: e.area.y1 - topo, dur: 3.5, dano: est.aj.astarot.dano });
        som(est, "fumaca");
        Object.assign(e, { fase: "andar", t: 5.5 });
      } else if (e.fase === "aviso-bote" && e.t <= 0) {
        perigo(est, { tipo: "vibora", x: e.x + e.olhar * 28, y: e.y - 20, w: 36, h: 10, dur: 0.3, dano: est.aj.astarot.dano });
        som(est, "ataque");
        Object.assign(e, { fase: "andar", t: 1.6, vulneravel: 1.0 });
      }
      if (e.vulneravel) e.vulneravel = Math.max(0, e.vulneravel - dt);
      if (tocaHeroi(est, e)) ferir(est, 1, e.x);
    },
    atingido(e, est, dano) {
      const mult = e.atordoado > 0 || e.vulneravel > 0 ? 2 : 1;
      if (perderVida(est, e, dano * mult)) {
        est.perigos = est.perigos.filter(p => p.tipo !== "halito");
        vencerChefe(est, e, null);
        texto(est, "maquina.final");
      }
    },
  },
};

export const MAQUINAS = MAQUINAS_CONTROLAVEIS;

function desligada(e, dt) {
  if (!(e.desligada > 0)) return false;
  e.desligada -= dt; e.fase = "repouso"; e.t = Math.max(e.t, 0.6);
  return true;
}

// Corpo do djinn (sobre o receptáculo) e do espírito da tigela, para colisão.
export const retDjinn = e => {
  const alt = { fogo: 27, vento: 32, fumaca: 24 }[e.sub];
  return { x: e.x - 7, y: e.y - 8 - alt, w: 14, h: alt };
};
export const retEspirito = e => ({ x: e.x - 6, y: e.y - 24, w: 12, h: 21 });

function armarGarrafa(est, e) {
  Object.assign(e, { fase: "aviso", t: est.aj.garrafa.aviso_s });
  som(est, "garrafa-aviso");
}

function atordoarSapo(est, c) { if (!c.morta) mudarSapo(c, est, "atordoado"); }

function quebrarGarrafa(est, e) {
  Object.assign(e, { fase: "quebrada", t: est.aj.garrafa.pausa_ruptura_s });
  som(est, "garrafa-quebra");
  if (!e.porChefe) est.resolvidos.add(e.id);
  for (const c of est.entidades) if (c.tipo === "sapo" && Math.abs(c.x - e.x) < c.w / 2 + 30) atordoarSapo(est, c);
}

function quebrarVeneno(est, e) {
  const a = est.aj.veneno;
  est.resolvidos.add(e.id);
  if (e.sub === "volatil") {
    e.morta = true; som(est, "garrafa-quebra");
    perigo(est, { tipo: "nuvem", x: e.x, y: e.y + 4, w: 56, h: 36, dur: a.nuvem_s, dissipa: true });
    quebraFrasco(est, "volatil", e.x, e.y);
  } else { e.fase = "caindo"; e.vy = 0; e.alvoY = superficie(est.mundo, e.x, e.y + 2, est); som(est, "garrafa-aviso"); }
}

function despertar(est, e) {
  Object.assign(e, { fase: "aviso-receptaculo", t: 0.6 });
  som(est, e.sub === "fogo" ? "fogo" : e.sub === "vento" ? "vento" : "fumaca");
}

function djinnFogo(e, est, a) {
  if (e.fase === "repouso" && e.t <= 0) Object.assign(e, { fase: "mira", t: a.aviso_s });
  else if (e.fase === "mira" && e.t <= 0) {
    const c = centroHeroi(est.heroi), ox = e.x, oy = e.y - 25;
    for (const [i, tempo] of [[0, 0.8], [1, 1.15]]) {
      const dx = c.x - ox + (i ? 24 * Math.sign(c.x - ox) : 0);
      tiro(est, { tipo: "brasa", x: ox, y: oy, vx: dx / tempo, vy: (c.y - oy) / tempo - G_OBJ * tempo / 2, gravidade: G_OBJ, r: 3, dano: a.dano });
    }
    som(est, "fogo");
    Object.assign(e, { fase: "repouso", t: a.recarga_s });
  }
}

function djinnVento(e, est, a) {
  if (e.fase === "repouso" && e.t <= 0) { Object.assign(e, { fase: "mira", t: a.aviso_s, sentido: ladoDoHeroi(est, e) }); som(est, "vento"); }
  else if (e.fase === "mira" && e.t <= 0) Object.assign(e, { fase: "sopro", t: a.duracao_s });
  else if (e.fase === "sopro") {
    const zona = { x: e.sentido > 0 ? e.x : e.x - 150, y: e.y - 64, w: 150, h: 70 };
    if (toca(zona, retHeroi(est.heroi))) est.heroi.empurrao = e.sentido * a.empurrao;
    if (e.t <= 0) Object.assign(e, { fase: "repouso", t: a.recarga_s });
  }
}

function djinnFumaca(e, est, a, dt) {
  if (!e.pontos) {
    const outro = e.casa.x - 110 > e.area.x0 + 20 ? e.casa.x - 110 : e.casa.x + 110;
    const y2 = superficie(est.mundo, outro, e.area.y0 + T, est) ?? e.casa.y;
    e.pontos = [{ x: e.casa.x, y: e.casa.y }, { x: outro, y: y2 }]; e.ponto = 0;
  }
  if (e.fase === "repouso") {
    e.solido_ = true;
    e.recargaGarra = Math.max(0, (e.recargaGarra || 0) - dt);
    if (distX(est, e) < 34 && e.t > 0.4 && !e.garra && e.recargaGarra <= 0) e.garra = 0.4;
    if (e.garra) {
      e.garra -= dt;
      if (e.garra <= 0) {
        perigo(est, { tipo: "garra", x: e.x + e.olhar * 14, y: e.y - 10, w: 20, h: 18, dur: 0.2, dano: a.dano });
        som(est, "ataque"); e.garra = false; e.recargaGarra = 1.2;
      }
    }
    if (e.t <= 0) { Object.assign(e, { fase: "some", t: a.invisivel_s, solido_: false, garra: false }); e.ponto = 1 - e.ponto; som(est, "fumaca"); }
  } else if (e.fase === "some") {
    e.proximo = e.pontos[e.ponto];
    if (e.t <= 0) Object.assign(e, { fase: "repouso", t: 2.2, solido_: true, x: e.proximo.x, y: e.proximo.y });
  } else if (e.fase === "mira") e.fase = "repouso";
}

function acionarMaquina(e, est) {
  if (e.id !== "M2" || est.flags.rubedo) return false;
  {
    if (est.flags.prata && est.flags.materia) { est.flags.rubedo = true; som(est, "maquina-estagio"); texto(est, "maquina.rubedo"); }
    else texto(est, "maquina.falta");
    return true;
  }
  return false;
}

function girarValvula(e, est) {
  if (e.id === "TV1" && est.flags.albedo) return false;
  e.ligada = true; e.t = 1.2; som(est, "valvula");
  if (e.id === "TV1") {
    if (est.flags.materia) { est.flags.albedo = true; som(est, "maquina-estagio"); texto(est, "maquina.albedo"); }
    else texto(est, "maquina.falta");
    return true;
  }
  som(est, "vapor");
  perigo(est, { tipo: "vapor", x: e.x, y: e.y, w: 22, h: 70, dur: 1.0, inofensivo: true });
  for (const c of est.entidades) {
    if (c.tipo === "bael" && c.invisivel > 0) { c.invisivel = 0; c.atordoado = 2; c.fase = "andar"; c.t = 2; }
    if (c.tipo === "astarot") {
      const tinha = est.perigos.some(p => p.tipo === "halito");
      est.perigos = est.perigos.filter(p => p.tipo !== "halito");
      if (tinha) { c.atordoado = 2; c.fase = "andar"; c.t = 2.5; }
    }
  }
  return true;
}

function aplicarItem(est, item) {
  const h = est.heroi, aj = est.aj.heroi;
  switch (item) {
    case "elixir-solar": h.vida = Math.min(aj.vida, h.vida + 2); som(est, "cura"); break;
    case "jupiter": h.vida = Math.min(aj.vida, h.vida + 1); break;
    case "mercurio": h.mercurio = 8; break;
    case "marte": h.marte = 8; break;
    case "enxofre": case "quintessencia": h.arma = item; h.armaT = est.aj[item].dura_s; h.recarga = 0.2; break;   // um poder de cada vez
    case "lunar": h.lunar = 6; break;
    case "antidoto": h.envenenado = 0; break;
    case "materia-negra": est.flags.materia = true; break;
    case "prata": est.flags.prata = true; break;
    case "anel": est.flags.anel = true; h.anelCarga = 3; break;
    case "pedra": est.flags.pedra = true; break;
  }
}

function recolher(est, e) {
  e.morta = true;
  if (!e.id.startsWith("solto-")) est.resolvidos.add(e.id);
  som(est, "item");
  if (e.item === "chave") (est.chaves ||= new Set()).add(e.sala);   // a chave abre a porta da sala onde estava
  aplicarItem(est, e.item);
  texto(est, "item." + e.item);
}

function vencerChefe(est, e, item) {
  e.morta = true;
  est.flags[e.chefe] = true;
  som(est, "chefe-vence"); texto(est, "vence." + e.chefe);
  if (item) est.novas.push(soltar(item, { x: e.x, y: e.y, sala: e.sala, area: e.area }));
  for (const o of est.entidades) if (o.tipo === "garrafa" && o.porChefe) o.morta = true;
  est.perigos = [];
}

// ---------- Sapo do nigredo: máquina de estados finita ----------
// Fica no fundo da arena, virado para o herói. Escolhe o ataque seguinte numa sequência fixa por fase
// (a fase muda com a vida: 1 acima de 2/3, 2 acima de 1/3, 3 no fim, com um rugido de fúria na troca).
// Pontos fracos (o resto do corpo faz a bola ricochetear):
//   garganta — enquanto incha antes da língua; acertos seguidos o fazem engasgar (interrompe o ataque);
//   ponta da língua — depois de varrer, a língua fica estendida um instante (baixa: atirar agachado; alta: atirar no salto);
//   corpo inteiro e dorso (parasitas, dano triplo) — enquanto atordoado por uma garrafa que cai ou é lançada nele.
export const SAPO_PADROES = {
  1: ["lingua", "lingua", "impacto", "lingua", "vapores"],
  2: ["lingua", "linguaAlta", "cuspe", "impacto", "lingua", "vapores"],
  3: ["linguaAlta", "lingua", "cuspe", "impacto", "linguaAlta", "cuspe", "vapores"],
};

// estado → duração (s), o que faz ao entrar, a cada passo e ao acabar; vulneravel lista os pontos fracos.
const SAPO = {
  entrada:  { dur: () => 1.4, entrar: (e, est) => { som(est, "chefe-aviso"); emitir(est, "furia", e.x, e.y - 40); }, fim: () => "respira" },
  respira:  { dur: (e, a) => (e.faseLuta === 3 ? a.recuo_rapido_s : a.recuo_s), fim: proximoAtaque },
  furia:    { dur: () => 1.1, entrar: (e, est) => { som(est, "chefe-aviso"); emitir(est, "furia", e.x, e.y - 40); e.passoPadrao = 0; e.engasgou = false; }, fim: () => "respira" },
  incha:    { dur: (e, a) => (e.faseLuta === 3 ? a.incha_rapido_s : a.incha_s), vulneravel: ["garganta"],
              entrar: e => { e.acertosGarganta = 0; },
              passo: (e, est) => { if (sorteioSapo(e) < 0.08) emitir(est, "baba", e.x + e.olhar * (e.w / 2 - 6), e.y - 18); },
              fim: () => "lingua" },
  lingua:   { dur: (e, a) => a.lingua_s, entrar: (e, est) => { som(est, "ataque"); e.lingua = 0; },
              passo: (e, est, dt, a) => { e.lingua = Math.min(1, e.lingua + dt / (a.lingua_s * 0.4)); if (tocaHeroi(est, e, retLingua(e, a))) ferir(est, a.dano, e.x); },
              fim: () => "lingua-estendida" },   // só o pouso do salto sacode as prateleiras (garrafa uma vez por rodada)
  "lingua-estendida": { dur: (e, a) => a.lingua_estendida_s, vulneravel: ["ponta"], fim: () => "recolhe" },
  recolhe:  { dur: () => 0.3, passo: (e, est, dt) => { e.lingua = Math.max(0, e.lingua - dt / 0.3); }, sair: e => { e.lingua = 0; }, fim: () => "respira" },
  agacha:   { dur: () => 0.7, fim: () => "salto" },
  salto:    { dur: () => 9, entrar: e => { e.vy = -260; e.altura = 0; },
              passo: (e, est, dt) => {
                e.vy += G_OBJ * dt; e.altura = Math.max(0, e.altura - e.vy * dt);
                if (e.altura === 0 && e.vy > 0) { pousarSapo(e, est); e.t = 0; }
              }, fim: () => "respira" },
  cuspe:    { dur: () => 0.6, entrar: (e, est) => som(est, "chefe-aviso"), fim: (e, est) => { cuspir(e, est); return "respira"; } },
  inspira:  { dur: () => 1.1, entrar: (e, est) => som(est, "chefe-aviso"),
              fim: (e, est, a) => { perigo(est, { tipo: "vapores", x: (e.area.x0 + e.area.x1) / 2, y: e.y, w: e.area.x1 - e.area.x0, h: 17, dur: a.vapores_s }); return "exausto"; } },
  exausto:  { dur: (e, a) => a.vapores_s, vulneravel: ["garganta"], fim: () => "respira" },   // ofegante depois dos vapores: a boca fica aberta
  engasgado:{ dur: (e, a) => a.engasgado_s, vulneravel: ["garganta"], entrar: (e, est) => { e.lingua = 0; som(est, "acerto"); emitir(est, "acerto-fraco", e.x + e.olhar * e.w / 2, e.y - 28); }, fim: () => "respira" },
  atordoado:{ dur: (e, a) => a.atordoado_s, vulneravel: ["corpo", "dorso"], entrar: (e, est) => { e.lingua = 0; e.altura = 0; som(est, "acerto"); }, 
              passo: (e, est) => { if (sorteioSapo(e) < 0.25) emitir(est, "parasitas", e.x, e.y - e.h + 4); }, fim: () => "respira" },
};
const ATAQUE_ESTADO = { lingua: "incha", linguaAlta: "incha", impacto: "agacha", cuspe: "cuspe", vapores: "inspira" };
const sorteioSapo = e => { e.semente = (Math.imul(e.semente || 7, 1664525) + 1013904223) >>> 0; return e.semente / 4294967296; };

export function faseDoSapo(e) { return e.vida > e.vidaMax * 2 / 3 ? 1 : e.vida > e.vidaMax / 3 ? 2 : 3; }

export function mudarSapo(e, est, fase) {
  const a = est.aj.sapo, s = SAPO[e.fase];
  s?.sair?.(e, est, a);
  e.fase = fase;
  const n = SAPO[fase];
  e.t = n.dur(e, a);
  n.entrar?.(e, est, a);
}

function proximoAtaque(e) {
  const seq = SAPO_PADROES[e.faseLuta];
  if ((e.passoPadrao || 0) % seq.length === 0) e.engasgou = false;   // rodada nova do padrão: pode engasgar de novo
  const ataque = seq[(e.passoPadrao || 0) % seq.length];
  e.passoPadrao = (e.passoPadrao || 0) + 1;
  e.alta = ataque === "linguaAlta";
  return ATAQUE_ESTADO[ataque];
}

function atualizarSapo(e, est, dt) {
  const a = est.aj.sapo;
  if (!SAPO[e.fase]) mudarSapo(e, est, "entrada");
  if (!["atordoado", "lingua", "lingua-estendida", "recolhe"].includes(e.fase)) e.olhar = ladoDoHeroi(est, e);
  const s = SAPO[e.fase];
  e.t -= dt;
  s.passo?.(e, est, dt, a);
  if (e.t <= 0) {
    let prox = s.fim(e, est, a);
    const f = faseDoSapo(e);
    if (prox && f > e.faseLuta && e.fase !== "atordoado") { e.faseLuta = f; prox = "furia"; }
    if (prox) mudarSapo(e, est, prox);
  }
  if (e.fase !== "atordoado" && tocaHeroi(est, e, retCorpo(e))) ferir(est, a.dano, e.x);
}

// Caixas (coordenadas do mundo). y do Sapo é a base; a frente é o lado para onde olha.
export const retCorpo = e => ({ x: e.x - e.w / 2, y: e.y - (e.altura || 0) - e.h, w: e.w, h: e.h });
export const retGarganta = e => ({ x: e.olhar > 0 ? e.x + 10 : e.x - 40, y: e.y - (e.altura || 0) - 38, w: 30, h: 32 });   // o papo inchado, na frente
export const retDorso = e => ({ x: e.x - 22, y: e.y - (e.altura || 0) - (e.fase === "atordoado" ? 52 : e.h), w: 44, h: 16 });   // atordoado, ele se achata
// a língua sai da boca, baixa (rente ao piso) ou alta (na altura de quem está numa prateleira)
export function retLingua(e, a) {
  const comp = a.alcance_lingua * (e.lingua || 0), boca = bocaSapo(e).x;   // a língua parte da ponta da língua do sprite
  const x0 = e.olhar > 0 ? boca : Math.max(e.area.x0, boca - comp), x1 = e.olhar > 0 ? Math.min(e.area.x1, boca + comp) : boca;
  const y = e.alta ? e.y - 66 : e.y - 11;
  return { x: x0, y, w: x1 - x0, h: 11 };
}
// ponta da língua que o sprite já mostra na pose de ataque (medida na arte: 46 px à frente do centro, 29 px acima do piso)
export const bocaSapo = e => ({ x: e.x + e.olhar * (e.w / 2 + 8), y: e.y - (e.altura || 0) - 29 });
export function retPonta(e, a) {
  const l = retLingua(e, a), px = e.olhar > 0 ? l.x + l.w - 12 : l.x;
  return { x: px, y: e.alta ? l.y - 3 : e.y - 15, w: 12, h: e.alta ? 16 : 15 };
}
export function retSapo(e, a) {   // tudo o que a bola pode tocar: corpo + língua estendida
  const c = retCorpo(e);
  if (e.fase !== "lingua-estendida") return c;
  const p = retPonta(e, a), x0 = Math.min(c.x, p.x), x1 = Math.max(c.x + c.w, p.x + p.w), y0 = Math.min(c.y, p.y), y1 = Math.max(c.y + c.h, p.y + p.h);
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

function atingirSapo(e, est, dano, tipoTiro, ponto) {
  const a = est.aj.sapo, s = SAPO[e.fase], fracos = s?.vulneravel || [];
  if (tipoTiro === "garrafa") { atordoarSapo(est, e); return true; }
  const em = r => ponto && ponto.x >= r.x - 2 && ponto.x <= r.x + r.w + 2 && ponto.y >= r.y - 2 && ponto.y <= r.y + r.h + 2;
  let mult = 0;
  if (fracos.includes("ponta") && em(retPonta(e, a))) mult = 1;
  else if (fracos.includes("dorso") && em(retDorso(e))) mult = 3;
  else if (fracos.includes("garganta") && em(retGarganta(e))) mult = 1;
  else if (fracos.includes("corpo") && em(retCorpo(e))) mult = 1;
  else if (!em(retCorpo(e))) return false;                   // passou por cima da língua recolhida: segue
  if (!mult) {   // couro duro: a bola ricocheteia
    som(est, "aterrissa"); emitir(est, "ricochete", ponto?.x ?? e.x, ponto?.y ?? e.y - 30);
    if (ponto) { est.faiscas.push({ x: ponto.x, y: ponto.y, t: 0, tipo: "bola-ricochete", espelho: ponto.x > e.x }); est.ricochete = true; }
    return true;
  }
  emitir(est, "acerto-fraco", ponto?.x ?? e.x, ponto?.y ?? e.y - 30);
  if (perderVida(est, e, dano * mult)) { emitir(est, "furia", e.x, e.y - 40); vencerChefe(est, e, "materia-negra"); return true; }
  if (e.fase === "incha" && !e.engasgou && ++e.acertosGarganta >= a.engasgo_acertos) { e.engasgou = true; mudarSapo(e, est, "engasgado"); }   // uma vez por rodada: sem travar o chefe
  return true;
}

function sacudirPrateleiras(est, e) {
  const g = est.entidades.find(o => o.tipo === "garrafa" && o.porChefe && o.fase === "parada");
  if (g && !est.entidades.some(o => o.tipo === "garrafa" && (o.fase === "aviso" || o.fase === "caindo"))) armarGarrafa(est, g);
}

function pousarSapo(e, est) {
  const a = est.aj.sapo;
  e.altura = 0; e.vy = 0;
  som(est, "aterrissa");
  for (const lado of [-1, 1]) {
    perigo(est, { tipo: "onda", x: e.x + lado * e.w / 2, y: e.y, vx: lado * a.onda_vel, w: 8, h: 12, dur: 3, dano: a.dano, area: e.area });
    emitir(est, "poeira", e.x + lado * e.w / 2, e.y - 2, { ang: lado > 0 ? -30 : -150 });
  }
  est.tremor = 0.35;
  sacudirPrateleiras(est, e);
}

function cuspir(e, est) {
  const a = est.aj.sapo, c = centroHeroi(est.heroi), ox = e.x + e.olhar * (e.w / 2 - 6), oy = e.y - 34;
  for (const dx of [-28, 0, 28]) {
    const tempo = 0.9, alvo = c.x + dx;
    tiro(est, { tipo: "cuspe", x: ox, y: oy, vx: (alvo - ox) / tempo, vy: (est.heroi.y + est.heroi.h - oy) / tempo - G_OBJ * tempo / 2,
                gravidade: G_OBJ, r: 4, dano: a.dano, poca: true });
  }
  som(est, "ataque");
}
