// Máquinas grandes que servem de plataforma ou obstáculo, homúnculos soltos, retorta-mãe e golem.
// Conceitos aprovados pelo autor em 24/12/2026 (prototipos/conceitos-laboratorio). Sem DOM: roda no navegador e em Node.
// Este módulo acrescenta criadores (letras dos mapas) e comportamentos às tabelas de entidades.js.
//
//   W roda de livros   O pelicano   M cabeça de vapor (turbina)   m pilão (à esquerda da turbina da mesma tela)
//   N parafuso d'água (a letra marca o pé; sobe para a direita)   V forno dos quatro ventos   R retorta-mãe   Z golem

import { T, B, superficie, solidoB } from "./mundo.js";
import { RONDA_LARVA, caminhoLivre, COMPORTAMENTOS, CRIADORES, MAQUINAS, ferir, som, texto, retEnt, retHeroi, toca, barrado, perderVida, soltarHomunculo } from "./entidades.js";
import { emitir } from "./particulas.js";

const PI = Math.PI;
export const RODA = { raio: 56, n: 8, w: 34 };
export const PELICANO = { baixo: 62, alto: 140, w: 44 };              // altura do topo da rolha acima do piso
export const PILAO = { w: 22, h: 36, curso: 60 };
export const PARAFUSO = { dx: 286, dy: 118, passo: 34, w: 28, acima: 14 };
export const VENTOS = [{ sopro: "calor", lado: 1, alto: 84 }, { sopro: "frio", lado: -1, alto: 36 }, { sopro: "vapor", lado: -1, alto: 84 }, { sopro: "vento", lado: 1, alto: 36 }];
const SALTO_HOMUNCULO = 40;   // o salto (vy −245, gravidade 600) sobe cerca de 50 px; acima disso não tenta
export const GOLEM = { w: 44, h: 112, testa: 24, ombro: 62, braco: 46, punho: 30 };

const movel = (base, id, d) => ({ ...base, id: base.id + "-" + id, movel: true, dx: 0, piscar: 0, t: 0, ...d });
const meioHeroi = h => h.x + h.w / 2;
const perigo = (est, p) => est.perigos.push({ t: 0, ...p });

// ---------- criação ----------

Object.assign(CRIADORES, {
  W(est, base, L) {
    const roda = { ...base, tipo: "roda", nome: "roda de livros", w: 20, h: 20, eixo: L.lin * T + T / 2, largo: 80 };
    const ps = Array.from({ length: RODA.n }, (_, i) => movel(base, "p" + i, { tipo: "roda-prateleira", nome: "prateleira da roda", eixoX: base.x, eixoY: roda.eixo, i, w: RODA.w, h: 6 }));
    ps.forEach(p => porNaRoda(p, est)); return [roda, ...ps];
  },
  O(est, base) {
    const p = { ...base, tipo: "pelicano", nome: "pelicano", w: 60, h: 30, nivel: 0, fase: "manso", t: 1.5, largo: 100 };
    const r = movel(base, "rolha", { tipo: "rolha", nome: "rolha", pai: p, x: base.x - PELICANO.w / 2, y: base.y - PELICANO.baixo, w: PELICANO.w, h: 11 });
    return [p, r];
  },
  M(est, base) { return [{ ...base, tipo: "turbina", nome: "cabeça de vapor", w: 40, h: 56, giro: 0, largo: 220, sempre: true }]; },
  m(est, base, L) {   // a ordem na linha desencontra as batidas
    const n = est.mundo.letras.filter(o => o.ch === "m" && o.sala === L.sala && o.col > L.col).length;
    return [movel(base, "p", { tipo: "pilao", nome: "pilão", x: base.x - PILAO.w / 2, y: base.y - PILAO.h - PILAO.curso, w: PILAO.w, h: PILAO.h, chao: base.y, fase: "alto", t: 0.4 + n * 0.55, sempre: true })];
  },
  N(est, base) {
    const x0 = base.x, y0 = base.y - 2, L = Math.hypot(PARAFUSO.dx, PARAFUSO.dy), n = Math.ceil(L / PARAFUSO.passo) + 1;
    const eixo = { ...base, tipo: "parafuso", nome: "parafuso d’água", x: x0 + PARAFUSO.dx / 2, x0, y0, w: 20, h: 60, largo: 160 };
    const ds = Array.from({ length: n }, (_, i) => movel(base, "d" + i, { tipo: "parafuso-degrau", oculto: true, i, n, L, x0, y0, x: x0, w: PARAFUSO.w, h: 6 }));
    ds.forEach(d => porNoParafuso(d, est)); return [eixo, ...ds];
  },
  V(est, base) {
    return [{ ...base, tipo: "ventos", nome: "forno dos quatro ventos", w: 68, h: 118, cabeca: 0, fase: "pausa", t: 1.2, largo: 60 },
            movel(base, "aba", { tipo: "fixa", oculto: true, x: base.x - 38, y: base.y - 118, w: 76, h: 8 })];
  },
  R(est, base) { return [{ ...base, tipo: "retorta", nome: "retorta-mãe", w: 64, h: 82, vida: est.aj.retorta.vida, cresce: 0, fase: "gestando", largo: 40 }]; },
  Z(est, base) {
    const g = { ...base, tipo: "golem", nome: "golem", w: GOLEM.w, h: GOLEM.h, vida: est.aj.golem.letras, fase: "dorme", t: 0, olhar: -1, braco: 0, joelho: 0, solido: true, largo: 60 };
    const m = movel(base, "punho", { tipo: "golem-punho", oculto: true, fora: true, pai: g, w: GOLEM.punho, h: 26 });
    const o = movel(base, "ombro", { tipo: "golem-ombro", oculto: true, fora: true, pai: g, x: base.x - 30, y: base.y - GOLEM.ombro, w: 60, h: 6 });
    return [g, m, o];
  },
});

for (const t of ["turbina", "ventos"]) MAQUINAS.add(t);

// ---------- posições que dependem só do relógio (não se perdem quando a máquina sai da tela) ----------

function mover(e, x, y) { e.dx = x - e.x; e.x = x; e.y = y; }
export const anguloDaRoda = est => est.t * est.aj.grandes.roda_vel;
function porNaRoda(e, est) {
  const a = anguloDaRoda(est) + e.i * 2 * PI / RODA.n;
  mover(e, e.eixoX + Math.cos(a) * RODA.raio - e.w / 2, e.eixoY + Math.sin(a) * RODA.raio);
}
function porNoParafuso(e, est) {
  const s = (e.i * PARAFUSO.passo + est.t * est.aj.grandes.parafuso_vel) % (e.n * PARAFUSO.passo), u = s / e.L, antes = e.fora;
  e.fora = s < 8 || s > e.L;
  mover(e, e.x0 + PARAFUSO.dx * u - e.w / 2, e.y0 - PARAFUSO.dy * u - PARAFUSO.acima);
  if (e.fora || antes) e.dx = 0;   // o degrau que volta ao pé não arrasta ninguém
}

// ---------- comportamentos ----------

Object.assign(COMPORTAMENTOS, {
  roda: { atualizar() {} },
  parafuso: { atualizar() {} },
  fixa: { atualizar() {} },
  "roda-prateleira": { atualizar(e, est) { porNaRoda(e, est); } },
  "parafuso-degrau": { atualizar(e, est) { porNoParafuso(e, est); } },

  // Pelicano: ferve sozinho de tempos em tempos; a mão na fornalha atiça o fogo e o líquido sobe na hora e fica mais tempo.
  pelicano: {
    atualizar(e, est, dt) {
      const a = est.aj.grandes;
      e.t -= dt;
      if (e.fase === "manso") { if (e.t <= 0) Object.assign(e, { fase: "sobe", dura: a.pelicano_alto_s }); }
      else if (e.fase === "sobe") { e.nivel = Math.min(1, e.nivel + dt / a.pelicano_sobe_s); if (e.nivel >= 1) Object.assign(e, { fase: "alto", t: e.dura }); }
      else if (e.fase === "alto") { if (e.t <= 0) e.fase = "desce"; }
      else { e.nivel = Math.max(0, e.nivel - dt / a.pelicano_sobe_s); if (e.nivel <= 0) Object.assign(e, { fase: "manso", t: a.pelicano_pausa_s }); }
    },
    mao(e, est) {
      if (e.fase === "sobe" || e.fase === "alto") return false;
      Object.assign(e, { fase: "sobe", dura: est.aj.grandes.pelicano_alto_s * 2 }); som(est, "fogo"); texto(est, "pelicano.aticado"); return true;
    },
  },
  rolha: { atualizar(e) { e.y = e.pai.y - PELICANO.baixo - (PELICANO.alto - PELICANO.baixo) * e.pai.nivel; } },

  // Cabeça de vapor: gira a roda que move os pilões. A mão no registro fecha o vapor por um tempo.
  turbina: {
    atualizar(e, est, dt) {
      if (e.desligada > 0) { e.desligada -= dt; e.vel = Math.max(0, (e.vel ?? 1) - dt * 2); } else e.vel = Math.min(1, (e.vel ?? 1) + dt * 2);
      e.giro += e.vel * 1.8 * dt;
    },
    mao(e, est) { if (e.desligada > 0) return false; e.desligada = est.aj.maquinas.desligada_s; texto(est, "turbina.fechada"); return true; },
  },
  // Pilão: sobe devagar, treme e bate. Em cima dele, o herói sobe junto; embaixo, a batida fere.
  pilao: {
    atualizar(e, est, dt) {
      const a = est.aj.grandes, alto = e.chao - e.h - PILAO.curso, baixo = e.chao - e.h, tur = e.pai ??= est.entidades.find(o => o.tipo === "turbina" && o.sala === e.sala);
      const parado = tur?.desligada > 0 || est.entidades.length && !tur;
      e.t -= dt;
      if (e.fase === "alto" && parado) e.t = Math.max(e.t, 0.5);
      if (e.fase === "alto" && e.t <= 0) Object.assign(e, { fase: "aviso", t: a.pilao_aviso_s });
      else if (e.fase === "aviso" && e.t <= 0) Object.assign(e, { fase: "cai", vy: 0 });
      else if (e.fase === "cai") {
        e.vy += 1400 * dt; e.y = Math.min(baixo, e.y + e.vy * dt);
        if (e.y >= baixo) { Object.assign(e, { fase: "baixo", t: a.pilao_baixo_s }); som(est, "ataque"); perigo(est, { tipo: "poeira", x: e.x + e.w / 2, y: e.chao, w: 30, h: 6, dur: 0.35, inofensivo: true }); }
      } else if (e.fase === "baixo") { if (e.t <= 0) e.fase = "sobe"; }
      else if (e.fase === "sobe") { e.y = Math.max(alto, e.y - PILAO.curso / a.pilao_sobe_s * dt); if (e.y <= alto) Object.assign(e, { fase: "alto", t: a.pilao_alto_s }); }
      const h = est.heroi, corpo = { x: e.x, y: e.y + 8, w: e.w, h: e.h - 8 };
      if (h.sobre === e || !toca(corpo, retHeroi(h))) return;
      if (e.fase === "cai" || e.fase === "baixo" && e.t > a.pilao_baixo_s - 0.05) ferir(est, a.pilao_dano, e.x + e.w / 2);
      else h.empurrao = (meioHeroi(h) < e.x + e.w / 2 ? -1 : 1) * 170;   // o bloco no chão é obstáculo: empurra para fora
    },
  },

  // Forno dos quatro ventos: uma cara sopra de cada vez. Calor fere, frio deixa lento, vapor levanta, vento empurra.
  ventos: {
    atualizar(e, est, dt) {
      if (e.desligada > 0) { e.desligada -= dt; e.fase = "pausa"; e.t = Math.max(e.t, 0.5); return; }
      const a = est.aj.grandes;
      e.t -= dt; if (e.t > 0) return;
      if (e.fase === "pausa") Object.assign(e, { fase: "aviso", t: a.vento_aviso_s });
      else if (e.fase === "aviso") {
        const v = VENTOS[e.cabeca];
        Object.assign(e, { fase: "sopro", t: a.vento_sopro_s });
        perigo(est, { tipo: "sopro", sub: v.sopro, x: e.x + v.lado * (50 + a.vento_alcance / 2), y: e.y - v.alto + 14, w: a.vento_alcance, h: 26, dur: a.vento_sopro_s, olhar: v.lado, dano: 1, empurrao: v.lado * 130 });
        som(est, v.sopro === "calor" ? "fogo" : v.sopro === "vapor" ? "vapor" : "vento");
      } else { e.cabeca = (e.cabeca + 1) % VENTOS.length; Object.assign(e, { fase: "pausa", t: a.vento_pausa_s }); }
    },
  },

  // Retorta-mãe: o homúnculo cresce enquanto o herói está na sala; quebrada cedo, solta um pequeno; tarde, um grande.
  retorta: {
    atualizar(e, est, dt) {
      if (e.fase === "quebrada" || est.sala !== e.sala) return;
      e.cresce = Math.min(1, e.cresce + dt / est.aj.retorta.cresce_s);
      if (e.cresce >= 1) quebrarRetorta(e, est);
    },
    atingido(e, est, dano) {
      if (e.fase === "quebrada") return false;
      if (perderVida(est, e, dano)) quebrarRetorta(e, est);
    },
  },

  // Homúnculo solto: corre pelo chão, pula obstáculos e agarra a perna. Mexer-se e saltar o sacode; preso, morde de tempos em tempos.
  "homunculo-solto": {
    atualizar(e, est, dt) {
      const a = est.aj["homunculo-solto"], h = est.heroi, m = est.mundo, lado = Math.sign(meioHeroi(h) - e.x) || 1;
      e.t -= dt;
      if (e.fase === "surgindo") { if (e.t <= 0) Object.assign(e, { fase: "corre", t: 0.2 }); return; }
      if (e.fase === "agarrado") {
        e.x = meioHeroi(h) - h.olhar * 5; e.y = h.y + h.h; e.olhar = h.olhar;
        if (h.morto || h.lunar > 0 || h.escada || h.sacode >= a.sacudidas * e.porte) {
          h.agarrado = null; emitir(est, "poeira", e.x, e.y, { n: 6 });
          Object.assign(e, { fase: "ar", t: 0, vx: -h.olhar * 90, vy: -170, tonto: 1.2 });
          if (perderVida(est, e, 1)) e.morta = true;
        } else if (e.t <= 0) { e.t = a.morde_s; h.agarrado = null; ferir(est, a.dano, e.x - h.olhar); Object.assign(e, { fase: "ar", vx: h.olhar * 60, vy: -140, tonto: 1.4 }); }
        return;
      }
      if (e.tonto > 0) e.tonto -= dt;
      const chao = superficie(m, e.x, e.y - 3, est);
      if (e.fase === "ar") {
        e.vy = Math.min(e.vy + 600 * dt, 400);
        if (barrado(est, e.x + Math.sign(e.vx) * (e.w / 2 + 1), e.y - 4)) e.vx = 0;
        if (e.vy < 0 && solidoB(m.bloco(Math.floor(e.x / T), Math.floor((e.y - e.h) / T)))) e.vy = 0;
        e.x += e.vx * dt; e.y += e.vy * dt;
        const c2 = superficie(m, e.x, e.y - e.vy * dt - 2, est);
        if (e.vy > 0 && c2 !== null && e.y >= c2) { e.y = c2; e.fase = "corre"; }
        if (e.y > (e.area?.y1 ?? 1e9) + 60) e.morta = true;
      } else {
        if (chao === null || chao > e.y + 1) { Object.assign(e, { fase: "ar", vx: e.olhar * a.velocidade * 0.7, vy: 0 }); return; }
        if (m.bloco(Math.floor(e.x / T), Math.floor((e.y + 2) / T)) === B.ACIDO) { e.morta = true; emitir(est, "respingo-acido", e.x, e.y); som(est, "bolha-estouro"); return; }
        if (e.fugitivo) { e.olhar = -lado; if ((e.tFuga = (e.tFuga ?? 2.5) - dt) <= 0) { e.morta = true; return; } }
        else if (e.tonto > 0) return;
        else if (e.ronda == null && Math.abs(meioHeroi(h) - e.x) > 6) e.olhar = lado;
        // porta ou parede mais alta que o salto (cerca de 2 blocos): ronda como a larva, até o caminho até o herói abrir
        if (e.ronda != null && !e.fugitivo && caminhoLivre(est, e, lado, Math.min(Math.abs(meioHeroi(h) - e.x), 220))) e.ronda = null;
        const v = a.velocidade * (e.porte > 2 ? 0.75 : 1), nx = e.x + e.olhar * v * dt, frente = nx + e.olhar * (e.w / 2 + 1);
        const acima = !e.fugitivo && h.y + h.h < e.y - 20 && Math.abs(meioHeroi(h) - e.x) < 44 && e.t <= 0;
        const bate = barrado(est, frente, e.y - 4), alto = bate && barrado(est, frente, e.y - SALTO_HOMUNCULO);
        if (alto) { e.olhar = -e.olhar; e.ronda = 0; }
        else if (bate || acima || m.bloco(Math.floor((nx + e.olhar * 10) / T), Math.floor((e.y + 2) / T)) === B.ACIDO)
          Object.assign(e, { fase: "ar", vx: e.olhar * 80, vy: -245, t: 1.2 });   // pula degrau, poço ou para alcançar o herói
        else {
          e.x = nx;
          if (e.ronda != null && (e.ronda += v * dt) >= RONDA_LARVA) { e.olhar = -e.olhar; e.ronda = 0; }
        }
      }
      if (!(e.tonto > 0) && !e.fugitivo && !h.agarrado && !h.morto && h.inv <= 0 && h.lunar <= 0 && !h.escada && toca(retEnt(e), retHeroi(h))) {
        h.agarrado = e; h.sacode = 0; Object.assign(e, { fase: "agarrado", t: a.morde_s }); texto(est, "homunculo.agarra"); som(est, "garrafa-aviso");
      }
    },
    atingido(e, est, dano) {
      if (e.fase === "surgindo") return false;
      if (perderVida(est, e, dano)) { e.morta = true; if (est.heroi.agarrado === e) est.heroi.agarrado = null; }
    },
  },

  // Golem: guarda a passagem. Corpo de barro duro; só a primeira letra da testa o desliga por um tempo.
  golem: {
    atualizar(e, est, dt) {
      const a = est.aj.golem, h = est.heroi, dist = Math.abs(meioHeroi(h) - e.x), sobreposto = toca({ x: e.x - e.w / 2 - 2, y: e.y - e.h, w: e.w + 4, h: e.h }, retHeroi(h));
      e.t -= dt; e.brilho = Math.max(0, (e.brilho || 0) - dt);
      if (e.fase === "desfeito") return;
      if (e.fase === "apagado") {
        e.joelho = Math.min(1, e.joelho + dt * 2.5); e.braco = Math.max(0, e.braco - dt * 3);
        if (e.t <= 0 && !sobreposto) { e.fase = "acorda"; e.t = 0.9; }
        return;
      }
      if (e.fase === "acorda") {   // as letras piscam antes de ele se erguer; espera o herói sair de dentro
        if (e.t > 0) return;
        if (sobreposto) { e.t = 0.2; return; }
        e.solido = true; e.joelho = Math.max(0, e.joelho - dt * 3); if (e.joelho <= 0) Object.assign(e, { fase: "espera", t: 0.5 });
        return;
      }
      if (e.fase === "dorme") { if (dist < 170 && est.sala === e.sala) { Object.assign(e, { fase: "espera", t: 0.5 }); texto(est, "golem.acorda"); som(est, "chefe-aviso"); } return; }
      if (e.fase === "espera") {
        e.braco = Math.max(0, e.braco - dt * 3); e.olhar = Math.sign(meioHeroi(h) - e.x) || 1;
        if (e.t <= 0 && dist < 200) Object.assign(e, h.chao && h.y + h.h < e.y - 30 ? { fase: "mira", t: a.aviso_s } : { fase: "ergue", t: a.aviso_s });
      } else if (e.fase === "mira" || e.fase === "ergue") {
        e.braco = Math.min(1, 1 - Math.max(0, e.t) / a.aviso_s);
        if (e.t > 0) return;
        if (e.fase === "mira") {   // herói no alto: arremessa um torrão
          const x = e.x + e.olhar * 30, y = e.y - 104, voo = 0.75;
          est.tiros.push({ t: 0, vida: 3, tipo: "barro", x, y, vx: (meioHeroi(h) - x) / voo, vy: (h.y + h.h / 2 - y) / voo - 300 * voo, gravidade: 600, r: 5, dano: a.dano, respingo: true });
          som(est, "ataque"); Object.assign(e, { fase: "espera", t: a.pausa_s });
        } else Object.assign(e, { fase: "soco", t: 0.12 });
      } else if (e.fase === "soco") {
        e.braco = -Math.min(1, 1 - Math.max(0, e.t) / 0.12);
        if (toca({ x: e.x + e.olhar * GOLEM.braco - GOLEM.punho / 2, y: e.y - 60, w: GOLEM.punho, h: 60 }, retHeroi(h))) ferir(est, a.dano, e.x);
        if (e.t <= 0) {
          Object.assign(e, { fase: "baixo", t: a.punho_s }); est.tremor = 0.3; som(est, "ataque");
          const px = e.x + e.olhar * GOLEM.braco; emitir(est, "poeira", px, e.y);
          perigo(est, { tipo: "onda", x: px + e.olhar * 18, y: e.y, vx: e.olhar * 115, w: 7, h: 11, dur: 1.5, dano: a.dano, area: e.area });
        }
      } else if (e.fase === "baixo") { e.braco = -1; if (e.t <= 0) { e.braco = 0; Object.assign(e, { fase: "espera", t: a.pausa_s }); } }
    },
    atingido(e, est, dano, tipo, ponto) {
      if (["apagado", "acorda", "desfeito"].includes(e.fase)) return false;
      if (!ponto || ponto.y > e.y - e.h + GOLEM.testa) {   // barro duro: a bola ricocheteia
        som(est, "aterrissa"); emitir(est, "ricochete", ponto?.x ?? e.x, ponto?.y ?? e.y - 60);
        if (ponto) { est.faiscas.push({ x: ponto.x, y: ponto.y, t: 0, tipo: "bola-ricochete", espelho: ponto.x > e.x }); est.ricochete = true; }
        return true;
      }
      e.piscar = 0.15; e.vida--; e.solido = false; som(est, "acerto"); emitir(est, "acerto-fraco", e.x, e.y - e.h + 12);
      if (e.vida <= 0) { e.fase = "desfeito"; e.joelho = 1; e.braco = 0; texto(est, "golem.fim"); est.golemVencido = true; return true; }
      Object.assign(e, { fase: "apagado", t: est.aj.golem.apagado_s }); texto(est, "golem.apaga"); return true;
    },
  },
  "golem-punho": {
    atualizar(e) { const g = e.pai; e.fora = g.fase !== "baixo"; mover(e, g.x + g.olhar * GOLEM.braco - e.w / 2, g.y - e.h); e.dx = 0; },
  },
  "golem-ombro": { atualizar(e) { const g = e.pai; e.fora = !(g.joelho >= 1 && (g.fase === "apagado" || g.fase === "desfeito")); } },
});

function quebrarRetorta(e, est) {
  const porte = Math.min(3, 1 + Math.floor(e.cresce * 3));
  Object.assign(e, { fase: "quebrada", t: 0 }); est.resolvidos.add(e.id); som(est, "garrafa-quebra");
  emitir(est, "respingo-acido", e.x, e.y - 30); emitir(est, "poeira", e.x, e.y - 40); est.tremor = 0.2;
  soltarHomunculo(est, e.x, e.y, 0.7, porte);
  texto(est, porte > 2 ? "retorta.grande" : "retorta.quebra");
}
