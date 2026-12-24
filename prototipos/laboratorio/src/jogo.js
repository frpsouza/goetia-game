// Núcleo do protótipo: estado, herói, telas, passagens e progresso. Sem DOM.

import { W, H, VX, ARENAS, chave, criarPlanta, vizinha, ligada, motivoFechada, geometria, superficieSob, inicioDaSala } from "./planta.js";
import { juntarAjustes } from "./ajustes.js";
import { COMPORTAMENTOS, criarEntidades, atingir, ferir, envenenar, som, texto, retEnt, retHeroi, toca } from "./entidades.js";

export const PASSO = 1 / 120;
const HEROI_W = 24, HEROI_H = 64, HEROI_H_ENCOLHIDO = 34, T_APICE = 0.38;

export function criarJogo(dadosPlanta, ajustesExternos) {
  const planta = criarPlanta(dadosPlanta);
  const aj = juntarAjustes(ajustesExternos);
  const est = {
    planta, aj, sala: "A3", t: 0, eventos: [], entidades: [], novas: [], tiros: [], perigos: [], faiscas: [],
    flags: {}, resolvidos: new Set(), vistos: new Set(), geoSuja: false, fimDeJogo: false,
    heroi: { x: 0, y: 0, w: HEROI_W, h: HEROI_H, vx: 0, vy: 0, chao: false, coyote: 0, buffer: 0, olhar: 1,
             vida: aj.heroi.vida, inv: 0, recarga: 0, envenenado: 0, encolhido: 0, mercurio: 0, marte: 0, lunar: 0,
             anelCarga: 0, empurrao: 0, morto: false, tMorte: 0, tAtaque: 0 },
    entrada: { x: 0, y: 0 }, anterior: {},
  };
  const p = inicioDaSala(planta, est, "A3");
  est.retorno = { sala: "A3", x: p.x, y: p.y, id: "EN" };
  entrar(est, "A3", p.x, p.y);
  texto(est, "dica.mover"); texto(est, "dica.saltar");
  return est;
}

// Põe o herói numa tela com os pés em (x, yPes).
export function entrar(est, id, x, yPes) {
  const anterior = est.sala;
  est.sala = id;
  est.geo = geometria(est.planta, est, id);
  const h = est.heroi;
  h.x = x; h.y = yPes - h.h; h.vx = 0; h.vy = Math.min(h.vy, 0) * 0; h.empurrao = 0;
  est.entrada = { x, y: yPes };
  est.entidades = criarEntidades(est, id);
  est.tiros = []; est.perigos = []; est.novas = []; est.faiscas = [];
  const s = est.planta.salas[id];
  if (s.arena) {
    if (!est.flags[s.arena] && ARENAS[s.arena].telas[0] === id && anterior !== ARENAS[s.arena].telas[1]) texto(est, "porta.arena");
    if (!est.flags[s.arena] && s.markers.some(m => m.kind === "boss")) { texto(est, "chefe." + s.arena); som(est, "chefe-aviso"); }
  }
  dicaUmaVez(est, id === "A5" ? "dica.atacar" : null);
}

function dicaUmaVez(est, k) { if (k && !est.vistos.has(k)) { est.vistos.add(k); texto(est, k); } }

// Pula direto para uma tela, dando o progresso de quem chegou ali pela rota (para testar e revisar).
export function prepararAte(est, id) {
  const rota = est.planta.rota, i = rota.indexOf(id) >= 0 ? rota.indexOf(id) : rota.indexOf("D2");
  const passou = t => i > rota.indexOf(t);
  const f = est.flags;
  if (passou("G5")) { f.sapo = true; f.materia = true; }
  if (passou("D4")) f.albedo = true;
  if (passou("G3")) { f.bael = true; f.prata = true; }
  if (passou("D2")) { f.rubedo = true; f.anel = true; est.heroi.anelCarga = 3; }
  const p = inicioDaSala(est.planta, est, id);
  est.retorno = { sala: id, x: p.x, y: p.y, id: "salto" };
  Object.assign(est.heroi, { vida: est.aj.heroi.vida, envenenado: 0, encolhido: 0, morto: false, inv: 0 });
  entrar(est, id, p.x, p.y);
}

// Um passo fixo da simulação. `ent` = { esq, dir, cima, baixo, pulo, ataque } (teclas seguradas).
export function passo(est, ent, dt = PASSO) {
  const ant = est.anterior, apertou = k => ent[k] && !ant[k];
  est.anterior = { ...ent };
  est.t += dt;
  const h = est.heroi;
  if (est.fimDeJogo) return;
  if (h.morto) {
    if ((h.tMorte -= dt) <= 0) reviver(est);
    return;
  }
  if (est.geoSuja) { est.geoSuja = false; est.geo = geometria(est.planta, est, est.sala); }

  // estados
  for (const k of ["inv", "recarga", "mercurio", "marte", "lunar", "tAtaque"]) h[k] = Math.max(0, h[k] - dt);
  if (h.envenenado > 0) {
    h.envenenado = Math.max(0, h.envenenado - dt);
    h.vida = Math.max(0.5, h.vida - est.aj.veneno.dano_por_s * dt);
    if (h.envenenado === 0) texto(est, "curado");
  }
  if (h.encolhido > 0) { h.encolhido = Math.max(0, h.encolhido - dt); if (h.encolhido === 0) mudarAltura(est, HEROI_H); }

  // entradas de um toque
  if (apertou("pulo")) h.buffer = 0.1;
  if (apertou("cima") && !trocarAndar(est, "U")) h.buffer = 0.1;
  if (apertou("baixo")) trocarAndar(est, "D");
  if (apertou("ataque")) atacar(est);
  if (est.sala !== est._salaAntes) { est._salaAntes = est.sala; }

  fisica(est, ent, dt);
  if (h.morto) return;
  transicoes(est);

  // entidades, tiros e perigos
  for (const e of est.entidades) {
    e.piscar = Math.max(0, (e.piscar || 0) - dt);
    COMPORTAMENTOS[e.tipo]?.atualizar(e, est, dt);
  }
  if (est.novas.length) { est.entidades.push(...est.novas); est.novas = []; }
  est.entidades = est.entidades.filter(e => !e.morta);
  atualizarTiros(est, dt);
  atualizarPerigos(est, dt);
  for (const f of est.faiscas) f.t += dt;
  est.faiscas = est.faiscas.filter(f => f.t < 0.24);
  if (h.vida <= 0 && !h.morto) { h.morto = true; h.tMorte = 1.5; }
}

function mudarAltura(est, alt) {
  const h = est.heroi, pes = h.y + h.h;
  h.h = alt; h.y = pes - alt;
}

function atacar(est) {
  const h = est.heroi, a = est.aj.heroi;
  if (h.recarga > 0) return;
  h.recarga = a.recarga_ataque_s; h.tAtaque = 0.2;
  let dano = a.dano_ataque * (h.marte > 0 ? 2 : 1) * (h.encolhido > 0 ? 0.5 : 1);
  est.tiros.push({ tipo: "selo", doHeroi: true, x: h.x + h.w / 2 + h.olhar * 14, y: h.y + h.h * 0.38, vx: h.olhar * a.velocidade_selo, vy: 0,
                   r: 7, dano, percorrido: 0, vida: 2, t: 0 });
  som(est, "ataque");
}

function fisica(est, ent, dt) {
  const h = est.heroi, a = est.aj.heroi;
  const fator = h.encolhido > 0 ? 0.65 : 1;
  const hSalto = a.salto * fator;
  const g = 2 * hSalto / (T_APICE * T_APICE), v0 = 2 * hSalto / T_APICE;
  est.v0 = v0;
  const corrida = a.corrida * (h.mercurio > 0 ? 1.4 : 1) * (h.encolhido > 0 ? 0.75 : 1);
  const dir = (ent.dir ? 1 : 0) - (ent.esq ? 1 : 0);
  if (dir) h.olhar = dir;
  const acel = h.chao ? 1600 : 1100, alvo = dir * corrida;
  if (h.inv < est.aj.heroi.invencivel_s - 0.25 || h.chao) {
    if (h.vx < alvo) h.vx = Math.min(alvo, h.vx + acel * dt);
    if (h.vx > alvo) h.vx = Math.max(alvo, h.vx - acel * dt);
  }
  h.coyote = h.chao ? 0.08 : Math.max(0, h.coyote - dt);
  h.buffer = Math.max(0, h.buffer - dt);
  if (h.buffer > 0 && h.coyote > 0) { h.vy = -v0; h.buffer = 0; h.coyote = 0; h.chao = false; som(est, "pulo"); }
  if (!ent.pulo && !ent.cima && h.vy < 0 && h.vy > -v0 * 1.06) h.vy *= 0.5 ** (dt * 30);
  h.vy = Math.min(h.vy + g * dt, 900);

  const geo = est.geo;
  h.x += (h.vx + h.empurrao) * dt;
  h.empurrao = 0;
  for (const r of geo.sol) if (toca(h, r)) { h.x = (h.x + h.w / 2 < r.x + r.w / 2) ? r.x - h.w : r.x + r.w; h.vx = 0; }

  const yAntes = h.y, noChaoAntes = h.chao;
  h.y += h.vy * dt;
  h.chao = false;
  for (const r of geo.sol) if (toca(h, r)) {
    if (h.vy > 0) { h.y = r.y - h.h; h.chao = true; } else h.y = r.y + r.h;
    h.vy = 0;
  }
  for (const r of geo.plat) if (toca(h, r)) {
    const pesAntes = yAntes + h.h;
    if (h.vy >= 0 && pesAntes <= r.y + 1 && !ent.baixo) { h.y = r.y - h.h; h.vy = 0; h.chao = true; }
  }
  if (h.chao && !noChaoAntes) som(est, "aterrissa");
}

function trocarAndar(est, lado) {
  const h = est.heroi, v = vizinha(est.planta, est.sala, lado);
  if (!ligada(est.planta, est.sala, v)) return false;
  const xPct = VX[chave(est.sala, v)] ?? 50;
  if (Math.abs(h.x + h.w / 2 - xPct / 100 * W) > 0.1 * W) return false;
  const motivo = motivoFechada(est.planta, est, est.sala, v);
  if (motivo) { texto(est, motivo); return true; }
  dicaUmaVez(est, "dica.subir");
  const x = xPct / 100 * W - h.w / 2;
  const geoV = geometria(est.planta, est, v);
  const y = superficieSob(geoV, xPct / 100 * W) ?? H * 0.9;
  h.vy = 0;
  entrar(est, v, x, y);
  som(est, "porta-abre");
  return true;
}

function transicoes(est) {
  const h = est.heroi, meio = h.x + h.w / 2;
  if (meio < 0) { const v = vizinha(est.planta, est.sala, "L"); if (v) return entrar(est, v, W - h.w - 6, h.y + h.h); }
  if (meio > W) {
    if (est.sala === "G1") { est.fimDeJogo = true; texto(est, "fim"); som(est, "chefe-vence"); return; }
    const v = vizinha(est.planta, est.sala, "R"); if (v) return entrar(est, v, 6, h.y + h.h);
  }
  if (h.y > H + 20) {
    const v = vizinha(est.planta, est.sala, "D");
    if (ligada(est.planta, est.sala, v) && !motivoFechada(est.planta, est, est.sala, v)) { const vy = h.vy; entrar(est, v, h.x, 0); h.vy = vy; return; }
    const vivo = ferir(est, 1);
    if (!h.morto) { h.inv = Math.max(h.inv, 1); entrar(est, est.sala, est.entrada.x, est.entrada.y); }
    if (!vivo && !h.morto) entrar(est, est.sala, est.entrada.x, est.entrada.y);
  }
  if (h.y < -h.h - 10) { h.y = -h.h - 10; h.vy = 0; }
}

function reviver(est) {
  const h = est.heroi, r = est.retorno;
  Object.assign(h, { vida: est.aj.heroi.vida, morto: false, inv: 1.5, envenenado: 0, encolhido: 0, mercurio: 0, marte: 0, lunar: 0, vx: 0, vy: 0 });
  if (h.h !== HEROI_H) mudarAltura(est, HEROI_H);
  if (est.flags.anel) h.anelCarga = 3;
  entrar(est, r.sala, r.x, r.y);
}

function atualizarTiros(est, dt) {
  const h = est.heroi;
  for (const p of est.tiros) {
    p.t += dt;
    if (p.gravidade) p.vy += p.gravidade * dt;
    p.x += p.vx * dt; p.y += p.vy * dt;
    const caixa = { x: p.x - p.r, y: p.y - p.r, w: p.r * 2, h: p.r * 2 };
    if (p.t > p.vida || p.x < -20 || p.x > W + 20 || p.y > H + 20) { p.morto = true; continue; }
    if (p.doHeroi) {
      p.percorrido += Math.abs(p.vx * dt);
      if (p.percorrido > est.aj.heroi.alcance_selo) { p.morto = true; continue; }
      if (est.geo.sol.some(r => toca(caixa, r) && (r.parede || r.piso))) { p.morto = true; continue; }
      for (const e of est.entidades) {
        if (!COMPORTAMENTOS[e.tipo]?.atingido) continue;
        if (toca(caixa, retAlvo(e)) && atingir(est, e, p.dano)) { p.morto = true; est.faiscas.push({ x: p.x, y: p.y, t: 0 }); break; }
      }
      continue;
    }
    // tiros inimigos
    const pousou = est.geo.sol.concat(est.geo.plat).find(r => !r.parede && p.vy > 0 && toca(caixa, r));
    if (pousou) {
      p.morto = true;
      if (p.poca) est.perigos.push({ tipo: "poca", x: p.x, y: pousou.y, w: 56, h: 8, dur: est.aj.veneno.poca_s, t: 0 });
      continue;
    }
    if (toca(caixa, retHeroi(h))) {
      p.morto = true;
      if (p.encolhe) {
        if (h.lunar <= 0) { if (h.encolhido <= 0) { mudarAltura(est, HEROI_H_ENCOLHIDO); texto(est, "encolhido"); } h.encolhido = est.aj.homunculo.encolhido_s; }
      } else ferir(est, p.dano, p.x);
    }
  }
  est.tiros = est.tiros.filter(p => !p.morto);
}

// Caixa que o selo do herói pode atingir em cada entidade.
export function retAlvo(e) {
  if (e.tipo === "djinn" && !["selado", "aviso-receptaculo"].includes(e.fase)) {
    const alt = { fogo: 54, vento: 64, fumaca: 48 }[e.sub];
    return { x: e.x - 16, y: e.y - 16 - alt, w: 32, h: alt + 16 };
  }
  if (e.tipo === "tigela" && e.fase !== "contida") return { x: e.x - 14, y: e.y - 50, w: 28, h: 50 };
  if (e.tipo === "maquina") return { x: e.x - 40, y: e.y - 120, w: 80, h: 120 };
  return retEnt(e);
}

function atualizarPerigos(est, dt) {
  const h = est.heroi, hr = retHeroi(h);
  for (const p of est.perigos) {
    p.t += dt;
    if (p.vx) p.x += p.vx * dt;
    if (p.t >= p.dur || p.x < -40 || p.x > W + 40) { p.morto = true; continue; }
    if (p.inofensivo) continue;
    const caixa = { x: p.x - p.w / 2, y: p.y - p.h, w: p.w, h: p.h };
    if (!toca(caixa, hr)) continue;
    if (p.tipo === "poca" || p.tipo === "nuvem" || p.tipo === "vapores") envenenar(est);
    else if (p.tipo === "halito") {
      if (h.lunar > 0) continue;
      if (est.flags.anel && h.anelCarga > 0) { h.anelCarga = Math.max(0, h.anelCarga - dt); h.protegidoAnel = 0.1; continue; }
      ferir(est, p.dano);
    } else ferir(est, p.dano, p.x);
  }
  est.perigos = est.perigos.filter(p => !p.morto);
  // o anel recarrega fora da nuvem
  h.protegidoAnel = Math.max(0, (h.protegidoAnel || 0) - dt);
  if (est.flags.anel && h.protegidoAnel <= 0) h.anelCarga = Math.min(3, h.anelCarga + dt * 0.5);
}

export function chefeDaSala(est) {
  return est.entidades.find(e => e.chefe) || null;
}
