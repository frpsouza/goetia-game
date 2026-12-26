// Núcleo do protótipo: estado, herói, câmera e progresso no mundo contínuo. Sem DOM.
// Decisões do autor (24/12/2026): rolagem contínua em 320 × 240, herói de 48 px, salto de arco fixo
// (altura e direção decididas na decolagem), ação de mão para alavancas, válvulas, máquinas e portas.

import { T, TELA_W, TELA_H, SALA_W, SALA_H, B, ARENAS, solidoB, finoB, escadaB, criarMundo, origem, salaEm, motivoFechado, inicioDaSala, superficie } from "./mundo.js";
import { juntarAjustes } from "./ajustes.js";
import { COMPORTAMENTOS, criarEntidades, atingir, ferir, envenenar, som, texto, retEnt, retHeroi, toca, beber, retSapo, derramarVeneno, venenoNosInimigos, explodir, soltarHomunculo } from "./entidades.js";
import "./grandes.js";   // máquinas grandes, homúnculos soltos e golem entram nas tabelas de entidades
import { emitir, atualizarParticulas } from "./particulas.js";
import { novoPlacar, marcar, pontuar, ACOES } from "./placar.js";

export const PASSO = 1 / 120;
const HEROI_W = 12, HEROI_H = 48, H_AGACHADO = 30, H_ENCOLHIDO = 27, SUBIDA_ESCADA = 70;

export function criarJogo(dadosPlanta, ajustesExternos, dadosTelas) {
  const mundo = criarMundo(dadosPlanta, dadosTelas);
  const aj = juntarAjustes(ajustesExternos);
  const est = {
    mundo, aj, sala: "A3", t: 0, eventos: [], entidades: [], novas: [], tiros: [], perigos: [], faiscas: [],
    flags: {}, resolvidos: new Set(), vistos: new Set(), fimDeJogo: false, avisoPortao: 0, placar: novoPlacar(),
    heroi: novoHeroi(aj), cam: { x: 0, y: 0 }, anterior: {}, dados: { planta: dadosPlanta, telas: dadosTelas, ajustes: ajustesExternos },
  };
  est.portaoFechado = k => !!motivoFechado(k, est);
  const p = inicioDaSala(mundo, est, "A3");
  est.retorno = { sala: "A3", x: p.x, y: p.y, id: "EN" };
  colocar(est, p.x, p.y);
  est.entidades = criarEntidades(est);
  centrarCamera(est, true);
  texto(est, "dica.mover"); texto(est, "dica.saltar");
  return est;
}

function novoHeroi(aj) {
  return { x: 0, y: 0, rx: 0, ry: 0, w: HEROI_W, h: HEROI_H, vx: 0, vy: 0, chao: false, olhar: 1, escada: false, agachado: false,
           vida: aj.heroi.vida, inv: 0, recarga: 0, envenenado: 0, encolhido: 0, mercurio: 0, marte: 0, lunar: 0, arma: null, armaT: 0,
           anelCarga: 0, empurrao: 0, morto: false, tMorte: 0, tAtaque: 0, tMao: 0, atravessar: 0, seguro: null, sobre: null, frio: 0, agarrado: null, sacode: 0 };
}

// Põe o herói com os pés em (x centro, yPes).
function colocar(est, x, yPes) {
  const h = est.heroi;
  h.x = Math.round(x - h.w / 2); h.y = Math.round(yPes - h.h); h.rx = h.ry = 0; h.vx = h.vy = 0; h.escada = false; h.sobre = null;
  h.seguro = { x: h.x, y: h.y };
  est.sala = salaEm(h.x + h.w / 2, h.y + h.h / 2) || est.sala;
}

// Pula direto para uma tela, com o progresso de quem chegou ali pela rota (para testar e revisar).
// de: sala de onde se veio (troca de sala do modo debug), para entrar pelo lado certo
export function prepararAte(est, id, de) {
  const rota = est.mundo.rota, i = rota.indexOf(id) >= 0 ? rota.indexOf(id) : 0;
  const passou = t => i > rota.indexOf(t);
  const f = est.flags;
  if (passou("G5")) { f.sapo = true; f.materia = true; }
  if (passou("D4")) f.albedo = true;
  if (passou("G3")) { f.bael = true; f.prata = true; }
  if (passou("D2")) { f.rubedo = true; f.anel = true; est.heroi.anelCarga = 3; }
  // chefes dados como vencidos ao começar adiante não rendem pontos nem conquistas
  const CONQ = { sapo: "nigredo", bael: "bael", astarot: "astarot" };
  for (const c of Object.keys(CONQ)) if (f[c] && !est.placar.chefes.has(c)) { est.placar.chefes.add(c); est.placar.conquistas.push(CONQ[c]); }
  const p = inicioDaSala(est.mundo, est, id, de);
  est.retorno = { sala: id, x: p.x, y: p.y, id: "salto" };
  Object.assign(est.heroi, novoHeroi(est.aj), { anelCarga: f.anel ? 3 : 0 });
  colocar(est, p.x, p.y);
  est.entidades = criarEntidades(est);
  est.tiros = []; est.perigos = [];
  centrarCamera(est, true);
}

// ---------- colisão com blocos e objetos ----------

const rects = est => est.solidos;   // portões fechados, blocos que desmoronam, portas, caixas móveis

function sobrepoeSolido(est, x, y, w, h) {
  const m = est.mundo;
  for (let cy = Math.floor(y / T); cy <= Math.floor((y + h - 1) / T); cy++)
    for (let cx = Math.floor(x / T); cx <= Math.floor((x + w - 1) / T); cx++) if (solidoB(m.bloco(cx, cy))) return true;
  for (const r of rects(est)) if (x < r.x + r.w && x + w > r.x && y < r.y + r.h && y + h > r.y) return true;
  return false;
}

// Há apoio sob a linha dos pés (y inteiro)? Devolve a plataforma móvel, true ou false.
function apoio(est, x, w, pes, finos = true) {
  const m = est.mundo;
  if (pes % T === 0) {
    const cy = pes / T;
    for (let cx = Math.floor(x / T); cx <= Math.floor((x + w - 1) / T); cx++) {
      const b = m.bloco(cx, cy);
      if (solidoB(b)) return true;
      if (!finos) continue;
      if (finoB(b) || (b === B.VAPOR && est.flags.albedo) || (escadaB(b) && !escadaB(m.bloco(cx, cy - 1)))) return true;
    }
  }
  for (const r of rects(est)) if (Math.round(r.y) === pes && x < r.x + r.w && x + w > r.x) return true;
  if (finos) for (const p of est.moveis) if (Math.round(p.y) === pes && x < p.x + p.w && x + w > p.x) return p;
  return false;
}

export function noAcido(est, r) {
  const m = est.mundo;
  for (let cy = Math.floor((r.y + r.h / 2) / T); cy <= Math.floor((r.y + r.h - 2) / T); cy++)
    for (let cx = Math.floor((r.x + 2) / T); cx <= Math.floor((r.x + r.w - 3) / T); cx++) if (m.bloco(cx, cy) === B.ACIDO) return true;
  return false;
}

function moverX(est, dx) {
  const h = est.heroi;
  h.rx += dx; let n = Math.round(h.rx); h.rx -= n;
  const s = Math.sign(n);
  while (n) {
    // a parede só barra o passo: a velocidade do arco continua, e o herói passa por cima da caixa quando a altura deixa
    if (sobrepoeSolido(est, h.x + s, h.y, h.w, h.h)) { h.rx = 0; return false; }
    h.x += s; n -= s;
  }
  return true;
}

function moverY(est, dy, finos) {
  const h = est.heroi;
  h.ry += dy; let n = Math.round(h.ry); h.ry -= n;
  const s = Math.sign(n);
  while (n) {
    if (s > 0) { const a = apoio(est, h.x, h.w, h.y + h.h, finos); if (a) { h.chao = true; h.sobre = a === true ? null : a; h.vy = 0; h.ry = 0; return false; } }
    else if (sobrepoeSolido(est, h.x, h.y - 1, h.w, h.h)) { h.vy = 0; h.ry = 0; return false; }
    h.y += s; n -= s;
  }
  return true;
}

// ---------- um passo fixo ----------

// `ent` = { esq, dir, cima, baixo, pulo, ataque, mao } (teclas seguradas).
export function passo(est, ent, dt = PASSO) {
  const ant = est.anterior, apertou = k => ent[k] && !ant[k];
  est.anterior = { ...ent };
  est.t += dt;
  const h = est.heroi;
  if (est.fimDeJogo) return;
  if (h.morto) { if ((h.tMorte -= dt) <= 0) reviver(est); return; }

  for (const k of ["inv", "recarga", "mercurio", "marte", "lunar", "tAtaque", "tMao", "atravessar", "poseMao", "tSaida", "frio"]) h[k] = Math.max(0, (h[k] || 0) - dt);
  if (h.arma && (h.armaT -= dt) <= 0) { h.arma = null; h.armaT = 0; texto(est, "arma.fim"); }
  est.avisoPortao = Math.max(0, est.avisoPortao - dt);
  if (h.envenenado > 0) {
    h.envenenado = Math.max(0, h.envenenado - dt);
    h.vida = Math.max(0.5, h.vida - est.aj.veneno.dano_por_s * dt);
    if (h.envenenado === 0) texto(est, "curado");
  }
  if (h.encolhido > 0) { h.encolhido = Math.max(0, h.encolhido - dt); }

  if (h.agarrado) { for (const k of ["esq", "dir", "pulo", "ataque"]) if (apertou(k)) h.sacode++; if (h.agarrado.morta) h.agarrado = null; }   // sacudir o homúnculo

  // sólidos e plataformas que mudam com o estado (portões, portas, blocos que caem)
  est.solidos = []; est.moveis = [];
  for (const p of est.mundo.portoes) if (motivoFechado(p.k, est)) est.solidos.push(p);
  for (const e of est.entidades) {
    if (e.solido && !e.morta) est.solidos.push(retEnt(e));
    if (e.movel && !e.morta && !e.fora) est.moveis.push(e);
  }

  if (apertou("ataque")) { if (!usarMao(est)) atacar(est, ent); }   // um botão: a mão quando há o que pegar ou acionar
  fisica(est, ent, apertou, dt);
  if (h.morto) return;
  avisarPortao(est);
  est.sala = salaEm(h.x + h.w / 2, h.y + h.h / 2) || est.sala;
  entrouNaSala(est);
  if (h.x + h.w > est.mundo.w - 2 && est.flags.astarot) { est.fimDeJogo = true; texto(est, "fim"); pontuar(est, dt, null); return; }

  // entidades perto da câmera, tiros e perigos
  const c = est.cam, cx = c.x + TELA_W / 2, cy = c.y + TELA_H / 2;
  for (const e of est.entidades) {
    e.piscar = Math.max(0, (e.piscar || 0) - dt);
    const perto = e.sempre || (Math.abs(e.x - cx) < TELA_W && Math.abs(e.y - cy) < TELA_H);
    // A laje sai da tela antes de terminar a contagem para reaparecer.
    if (perto || (e.tipo === "desmorona" && e.fase === "cai")) COMPORTAMENTOS[e.tipo]?.atualizar(e, est, dt);
  }
  if (est.novas.length) { est.entidades.push(...est.novas); est.novas = []; }
  pontuar(est, dt, chefeAtivo(est));   // antes de as mortas saírem da lista
  est.entidades = est.entidades.filter(e => !e.morta);
  atualizarTiros(est, dt);
  atualizarPerigos(est, dt);
  for (const f of est.faiscas) f.t += dt;
  atualizarParticulas(est, dt);
  est.tremor = Math.max(0, (est.tremor || 0) - dt);
  est.faiscas = est.faiscas.filter(f => f.t < (f.frasco ? 0.5 : 0.24));   // cacos do frasco ficam um pouco mais
  if (h.vida <= 0 && !h.morto) { h.morto = true; h.tMorte = 1.5; est.placar.mortes++; }
  centrarCamera(est, false, dt);
}

function entrouNaSala(est) {
  if (est.sala === est._salaAntes) return;
  const antes = est._salaAntes; est._salaAntes = est.sala;
  const s = est.mundo.salas[est.sala]; if (!s) return;
  if (s.arena && !est.flags[s.arena]) {
    if (ARENAS[s.arena].telas[0] === est.sala && antes !== ARENAS[s.arena].telas[1]) texto(est, "porta.arena");
    if (s.markers.some(m => m.kind === "boss")) { texto(est, "chefe." + s.arena); som(est, "chefe-aviso"); }
  }
  if (est.sala === "A5" && !est.vistos.has("dica.atacar")) { est.vistos.add("dica.atacar"); texto(est, "dica.atacar"); texto(est, "dica.mao"); }
}

function alturaAtual(h) { return h.encolhido > 0 ? H_ENCOLHIDO : h.agachado ? H_AGACHADO : HEROI_H; }

function mudarAltura(est, alt) {
  const h = est.heroi; if (h.h === alt) return true;
  const pes = h.y + h.h;
  if (alt > h.h && sobrepoeSolido(est, h.x, pes - alt, h.w, alt)) return false;
  h.h = alt; h.y = pes - alt; return true;
}

// Bola de energia: segue reto até o alcance, uma parede ou um alvo.
function atacar(est, ent) {
  const h = est.heroi, a = est.aj.heroi;
  if (h.recarga > 0) return;
  if (h.carrega) return lancarGarrafa(est);
  h.recarga = a.recarga_ataque_s; h.tAtaque = 0.2;
  const dano = a.dano_ataque * (h.marte > 0 ? 2 : 1) * (h.encolhido > 0 ? 0.5 : 1);
  const pes = h.y + h.h, y = h.encolhido > 0 ? pes - 13 : pes - (h.agachado ? 11 : 29);   // altura da mão; agachado, rente para acertar larvas
  if (h.arma) {   // frasco de poder: outro tiro, com recarga e dano próprios; Marte dobra, o homúnculo reduz
    const w = est.aj[h.arma], poder = dano / a.dano_ataque, x = h.x + h.w / 2 + h.olhar * 8;
    h.recarga = w.recarga_s;
    if (h.arma === "veneno") est.tiros.push({ tipo: "frasco", sub: h.armaSub, doHeroi: true, x, y: y - 6, vx: h.olhar * 235, vy: -215, gravidade: 600, r: 6, dano: poder, percorrido: 0, vida: 3, t: 0, quebra: true, conteudo: "veneno" });
    else if (h.arma === "enxofre") est.tiros.push({ tipo: "enxofre", doHeroi: true, x, y: y - 4, vx: h.olhar * w.vx, vy: -w.vy, gravidade: 600, r: 4, dano: w.dano * poder, poder, percorrido: 0, vida: 4, t: 0, quebra: true });
    else est.tiros.push({ tipo: "arco", doHeroi: true, x, y: pes - 16, vx: h.olhar * w.velocidade, vy: 0, r: 4, dano: w.dano * poder, percorrido: 0, vida: 3, t: 0, alto: w.altura_min, acertou: new Set() });
    som(est, "tiro"); return;
  }
  est.tiros.push({ tipo: "bola", doHeroi: true, x: h.x + h.w / 2 + h.olhar * 8, y, vx: h.olhar * a.velocidade_tiro, vy: 0,
                   r: 4, dano, percorrido: 0, vida: 2, t: 0 });
  est.faiscas.push({ x: h.x + h.w / 2 + h.olhar * 8, y, t: 0, tipo: "bola-saida", espelho: h.olhar < 0 });
  som(est, "tiro");
}

// Garrafa apanhada no ar: sai em arco para a frente e quebra onde bater.
function lancarGarrafa(est) {
  const h = est.heroi;
  h.recarga = 0.4; h.tAtaque = 0.2;
  est.tiros.push({ tipo: "garrafa", doHeroi: true, x: h.x + h.w / 2 + h.olhar * 6, y: h.y + 4, vx: h.olhar * 150, vy: -170, gravidade: 600,
                   r: 5, dano: est.aj.garrafa.dano_lancada, percorrido: 0, vida: 3, t: 0, quebra: true, conteudo: h.carrega.conteudo });
  h.carrega = null;
  som(est, "tiro");
}

// Mão: apanhar a garrafa que cai; alavancas, válvulas, a máquina e portas ao alcance do braço.
function usarMao(est) {
  const h = est.heroi;
  h.tMao = 0.25;   // a garrafa que tocar o herói neste instante é apanhada (entidades.js)
  if (h.carrega) {
    if (h.carrega.conteudo === "homunculo") lancarGarrafa(est);
    else { const item = h.carrega.conteudo; h.carrega = null; beber(est, item); }
    return true;
  }
  const acima = { x: h.x - 6, y: h.y - 26, w: h.w + 12, h: 34 };
  // garrafa no ar, ou ainda tremendo numa prateleira ao alcance do braço
  const g = est.entidades.find(e => e.tipo === "garrafa" && (e.fase === "caindo" || e.fase === "aviso") && !e.demonstracao && toca(acima, retEnt(e)));
  if (g) {
    g.morta = true; est.resolvidos.add(g.id); h.carrega = { tipo: "garrafa", id: g.id, conteudo: g.conteudo }; som(est, "mao");
    texto(est, g.conteudo === "homunculo" ? "garrafa.apanhada" : g.conteudo === "marte" ? "garrafa.marte" : "garrafa.elixir"); return true;
  }
  // frasco de veneno: da prateleira, enquanto treme ou no ar
  const v = est.entidades.find(e => e.tipo === "frasco-veneno" && !e.morta && toca(e.fase === "caindo" ? acima : { x: h.x - 12, y: h.y - 6, w: h.w + 24, h: h.h + 10 }, retEnt(e)));
  if (v) {
    v.morta = true; est.resolvidos.add(v.id); h.arma = "veneno"; h.armaSub = v.sub; h.armaT = est.aj.veneno.dura_s; h.recarga = 0.25; h.poseMao = 0.3; som(est, "mao");
    texto(est, "veneno.apanhado"); return true;
  }
  const alcance = { x: h.x - 10, y: h.y - 4, w: h.w + 20, h: h.h + 8 };
  const perto = est.entidades.filter(e => COMPORTAMENTOS[e.tipo]?.mao && toca(alcance, e.tipo === "maquina" ? { x: e.x - 30, y: e.y - 70, w: 60, h: 70 } : retEnt(e)))
    .sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x));
  for (const e of perto) if (COMPORTAMENTOS[e.tipo].mao(e, est)) { h.tAtaque = 0.2; h.poseMao = 0.3; som(est, "mao"); return true; }
  return false;
}

function fisica(est, ent, apertou, dt) {
  const h = est.heroi, a = est.aj.heroi, m = est.mundo;
  const fator = h.encolhido > 0 ? 0.65 : 1;
  const alt = a.salto * fator, tA = a.t_apice;
  const g = 2 * alt / (tA * tA), v0 = 2 * alt / tA;
  est.v0 = v0;
  const corrida = a.corrida * (h.mercurio > 0 ? 1.35 : 1) * (h.encolhido > 0 ? 0.8 : 1) * (h.frio > 0 ? est.aj.grandes.frio_fator : 1) * (h.agarrado ? est.aj["homunculo-solto"].arrasto : 1);
  const dir = (ent.dir ? 1 : 0) - (ent.esq ? 1 : 0);
  const meio = h.x + h.w / 2, colMeio = Math.floor(meio / T);
  const escadaEm = (yy) => escadaB(m.bloco(colMeio, Math.floor(yy / T)));

  // escada: ↑ ou ↓ com o meio do corpo sobre ela
  h.tEscada = Math.max(0, (h.tEscada || 0) - dt);   // depois de saltar da escada, não a agarra de novo na mesma hora
  if (!h.escada && !h.tEscada && (ent.cima || ent.baixo) && h.inv < a.invencivel_s - 0.3) {
    const pegar = ent.cima ? escadaEm(h.y + h.h - 4) || escadaEm(h.y + 4) : h.chao && escadaEm(h.y + h.h + 2);
    if (pegar) {
      h.escada = true; h.vx = 0; h.vy = 0; h.agachado = false; mudarAltura(est, alturaAtual(h));
      h.x = colMeio * T + (T - h.w) / 2; h.rx = 0;
      if (ent.baixo) { h.y += 2; if (!escadaEm(h.y - 2 + h.h - 4)) h.tSaida = 0.18; }   // entrou por cima
    }
  }
  if (h.escada) {
    h.chao = false; h.sobre = null;
    if (dir) h.olhar = dir;
    const vy = (ent.cima ? -1 : 0) + (ent.baixo ? 1 : 0);
    if (apertou("pulo")) {
      h.escada = false; h.vy = 0; h.coiote = 0; h.bufferSalto = 0; h.ry = 0;
      // com ← ou →, salta para o lado com o arco normal; sem lado (ou com ↓), solta e cai
      if (dir && !ent.baixo) { h.vx = dir * corrida; h.vy = -v0; h.tEscada = 0.3; som(est, "pulo"); }
      return;
    }
    else {
      h.ry += vy * SUBIDA_ESCADA * dt; let n = Math.round(h.ry); h.ry -= n;
      while (n) {
        const s = Math.sign(n);
        if (s < 0 && sobrepoeSolido(est, h.x, h.y - 1, h.w, h.h)) break;
        if (s > 0 && apoio(est, h.x, h.w, h.y + h.h, false)) { h.escada = false; h.chao = true; break; }
        // fim da escada embaixo: pousa no que houver (plataforma fina também) ou solta e cai; não atravessa o piso
        if (s > 0 && !escadaEm(h.y + h.h)) { h.escada = false; if (apoio(est, h.x, h.w, h.y + h.h, true)) h.chao = true; break; }
        h.y += s; n -= s;
        if (s < 0 && !escadaEm(h.y + h.h - 1) && (h.y + h.h) % T === 0) { h.escada = false; h.chao = true; h.tSaida = 0.18; break; }   // chegou ao topo
      }
      if (!escadaEm(h.y + h.h - 1) && !escadaEm(h.y + 2) && !h.chao) h.escada = false;
      if (noAcido(est, h)) acido(est);
      return;
    }
  }

  // agachar (↓ no chão); ↓ + salto desce de uma plataforma fina
  const querAgachar = ent.baixo && h.chao && !h.escada;
  if (querAgachar !== h.agachado) { h.agachado = querAgachar; if (!mudarAltura(est, alturaAtual(h))) h.agachado = true; }
  else mudarAltura(est, alturaAtual(h));

  const atordoado = h.inv > a.invencivel_s - 0.4;
  // coyote time: logo depois de sair da ponta ainda vale o salto do chão; buffer: o salto apertado pouco antes de pousar vale no pouso
  if (h.chao) h.coiote = a.coiote_s; else h.coiote = Math.max(0, (h.coiote || 0) - dt);
  if (apertou("pulo")) h.bufferSalto = a.buffer_salto_s; else h.bufferSalto = Math.max(0, (h.bufferSalto || 0) - dt);
  const querSaltar = h.bufferSalto > 0 && !atordoado;
  if (!h.chao && querSaltar && h.coiote > 0) {   // saiu da ponta há pouco: salto normal
    h.bufferSalto = 0; h.coiote = 0;
    h.vx = dir * corrida; h.vy = -v0; som(est, "pulo");
  }
  if (h.chao) {
    if (dir && !atordoado) h.olhar = dir;
    h.vx = atordoado ? h.vx : (h.agachado ? 0 : dir * corrida);
    if (querSaltar) {
      h.bufferSalto = 0; h.coiote = 0;
      if (h.agachado && apoioFino(est)) { h.atravessar = 0.2; h.coiote = 0; h.agachado = false; mudarAltura(est, alturaAtual(h)); h.chao = false; h.y += 1; }
      else {
        h.agachado = false; mudarAltura(est, alturaAtual(h));
        h.vx = dir * corrida; h.vy = -v0; h.chao = false; h.sobre = null; som(est, "pulo");   // arco fixo: direção decidida aqui
      }
    }
  }
  // no ar não há controle (decisão do autor: sem salto duplo): o arco segue até tocar o chão
  h.vy = Math.min(h.vy + g * dt, 420);

  // plataforma móvel leva o herói
  if (h.chao && h.sobre) { moverX(est, h.sobre.dx || 0); h.y = Math.round(h.sobre.y) - h.h; }
  moverX(est, (h.vx + h.empurrao) * dt);
  h.empurrao = 0;
  const estavaNoChao = h.chao;
  h.chao = false;
  if (h.vy >= 0) {
    const a2 = apoio(est, h.x, h.w, h.y + h.h, h.atravessar <= 0);
    if (a2 && h.vy * dt < 1) { h.chao = true; h.sobre = a2 === true ? null : a2; h.vy = 0; }
  }
  if (!h.chao) { h.sobre = null; moverY(est, h.vy * dt, h.atravessar <= 0); }
  if (h.chao && !estavaNoChao) { som(est, "aterrissa"); if (atordoado) h.vx = 0; }
  if (h.chao && !h.sobre && apoioFirme(est)) h.seguro = { x: h.x, y: h.y + h.h };

  if (noAcido(est, h) || h.y > est.mundo.h) acido(est);
}

function apoioFino(est) {
  const h = est.heroi, m = est.mundo, pes = h.y + h.h;
  if (pes % T) return !!apoio(est, h.x, h.w, pes, true) && !apoio(est, h.x, h.w, pes, false);
  for (let cx = Math.floor(h.x / T); cx <= Math.floor((h.x + h.w - 1) / T); cx++) if (solidoB(m.bloco(cx, pes / T))) return false;
  return true;
}

function apoioFirme(est) {
  const h = est.heroi, m = est.mundo, pes = h.y + h.h;
  if (pes % T) return false;
  for (let cx = Math.floor(h.x / T); cx <= Math.floor((h.x + h.w - 1) / T); cx++) if (m.bloco(cx, pes / T) !== B.PEDRA && m.bloco(cx, pes / T) !== B.CAIXOTE && !finoB(m.bloco(cx, pes / T))) return false;
  return true;
}

// Ácido ou queda: um de dano e volta ao último chão firme.
function acido(est) {
  const h = est.heroi;
  const ys = Math.floor((h.y + h.h) / T) * T + 3;
  emitir(est, "respingo-acido", h.x + h.w / 2, ys);
  est.faiscas.push({ x: h.x + h.w / 2, y: ys + 2, t: 0, tipo: "acido-respingo" });
  h.inv = 0; ferir(est, 1);
  if (h.morto) return;
  const s = h.seguro || est.retorno;
  colocar(est, s.x + h.w / 2, s.y);
  h.inv = 1.2;
}

function reviver(est) {
  const h = est.heroi, r = est.retorno;
  Object.assign(h, novoHeroi(est.aj), { inv: 1.5, anelCarga: est.flags.anel ? 3 : 0 });
  colocar(est, r.x, r.y);
  est.entidades = criarEntidades(est);   // como nos arcades: os inimigos voltam
  est.tiros = []; est.perigos = [];
  centrarCamera(est, true);
}

// ---------- câmera ----------

export function centrarCamera(est, ja, dt = PASSO) {
  const h = est.heroi, m = est.mundo, c = est.cam;
  const sala = est.sala, s = m.salas[sala];
  let fx = m.faixa[sala] || { x0: 0, x1: m.w };
  if (s?.arena && !est.flags[s.arena]) { const [a, b] = ARENAS[s.arena].telas; fx = { x0: origem(a).x, x1: origem(b).x + SALA_W }; }
  let foco = h.x + h.w / 2 + h.olhar * 24;
  // na arena, mira entre o herói e o chefe, sem deixar o herói sair da tela (margem de 56 px)
  const chefe = s?.arena && !est.flags[s.arena] ? chefeAtivo(est) : null;
  const VW = est.vistaW || TELA_W;   // largura da visão (menor no modo zoom do celular)
  if (chefe && Math.abs(chefe.x - h.x) < TELA_W * 1.5) { const hx = h.x + h.w / 2, mg = Math.min(56, VW / 2 - 40); foco = Math.max(hx - VW / 2 + mg, Math.min(hx + VW / 2 - mg, (hx + chefe.x) / 2)); }
  const alvoX = Math.max(fx.x0, Math.min(fx.x1 - VW, foco - VW / 2));
  // vertical: a sala inteira; no zoom deitado (visão mais baixa que a sala), acompanha o herói sem sair dela
  const VH = est.vistaH || TELA_H, chao = origem(sala).y, alvoY = chao + Math.max(0, Math.min(TELA_H - VH, h.y + h.h / 2 - chao - VH * 0.55));
  if (ja) { c.x = alvoX; c.y = alvoY; return; }
  c.x += (alvoX - c.x) * Math.min(1, dt * 6);
  const dy = alvoY - c.y;
  if (VH < TELA_H && c.y >= chao && c.y <= chao + TELA_H - VH) c.y += dy * Math.min(1, dt * 7);
  else c.y += Math.sign(dy) * Math.min(Math.abs(dy), 480 * dt);
  c.x = Math.max(fx.x0, Math.min(fx.x1 - VW, c.x));
}

// ---------- tiros e perigos ----------

function atualizarTiros(est, dt) {
  const h = est.heroi, c = est.cam;
  for (const p of est.tiros) {
    p.t += dt;
    if (p.gravidade) p.vy += p.gravidade * dt;
    p.x += p.vx * dt; p.y += p.vy * dt;
    const caixa = { x: p.x - p.r, y: p.y - p.r, w: p.r * 2, h: p.r * 2 };
    if (p.t > p.vida || p.x < c.x - 40 || p.x > c.x + TELA_W + 40 || p.y > c.y + TELA_H + 40 || p.y < c.y - 80) { p.morto = true; continue; }
    let bateu = sobrepoeSolido(est, caixa.x, caixa.y - (p.tipo === "arco" ? 10 : 0), caixa.w, caixa.h);   // o arco só para em parede: passa por cima de um bloco baixo
    if (bateu && p.tipo === "frasco" && p.vy < 0 && !sobrepoeSolido(est, caixa.x, caixa.y - p.vy * dt + 1, caixa.w, caixa.h)) {   // teto baixo: resvala e segue, em vez de quebrar na mão
      p.y -= p.vy * dt; p.vy = 0; caixa.y = p.y - p.r; bateu = false;
    }
    if (p.doHeroi) {
      p.percorrido += Math.abs(p.vx * dt);
      if (p.tipo === "bola" && (p.rastro = (p.rastro || 0) + dt) > 1 / 60) { p.rastro = 0; emitir(est, "bola-rastro", p.x - Math.sign(p.vx) * 3, p.y); }
      if (p.tipo === "enxofre" && (p.rastro = (p.rastro || 0) + dt) > 1 / 45) { p.rastro = 0; emitir(est, "fogo-rastro", p.x, p.y); }
      if (p.tipo === "arco") { atualizarArco(est, p, bateu, dt); continue; }
      const chao = p.quebra && p.vy > 0 ? superficie(est.mundo, p.x, p.y - p.vy * dt - 1, est) : null;
      if ((!p.quebra && p.percorrido > est.aj.heroi.alcance_tiro) || bateu || (chao !== null && p.y + p.r >= chao)) {
        p.morto = true; est.faiscas.push({ x: p.x, y: p.y, t: 0, tipo: p.tipo === "bola" ? "bola-impacto" : null }); if (p.tipo === "bola") emitir(est, "bola-impacto", p.x, p.y);
        if (p.quebra) quebrarLancada(est, p, chao ?? p.y);
        continue;
      }
      est.ricochete = false;   // o Sapo marca quando a bola bate no couro duro
      for (const e of est.entidades) {
        if (!COMPORTAMENTOS[e.tipo]?.atingido) continue;
        if (toca(caixa, retAlvo(e, est)) && atingir(est, e, p.dano, p.tipo, { x: p.x, y: p.y })) {
          p.morto = true;
          if (!est.ricochete) { est.faiscas.push({ x: p.x, y: p.y, t: 0, tipo: p.tipo === "bola" ? "bola-impacto" : null }); if (p.tipo === "bola") emitir(est, "bola-impacto", p.x, p.y); }
          if (p.quebra) marcar(est, "garrafa-acerto", ACOES["garrafa-acerto"], e.x, e.y - (e.h || 10) - 8);
          p.direto = e; if (p.quebra) quebrarLancada(est, p, p.tipo === "enxofre" ? p.y : e.y);
          break;
        }
      }
      continue;
    }
    // tiros inimigos: param no chão ou em paredes
    const yChao = p.vy > 0 ? superficie(est.mundo, p.x, p.y - p.vy * dt - 1, est) : null;
    if (bateu || (yChao !== null && p.y + p.r >= yChao)) {
      p.morto = true;
      if (p.poca && yChao !== null) est.perigos.push({ tipo: "poca", x: p.x, y: yChao, w: 28, h: 4, dur: est.aj.veneno.poca_s, t: 0 });
      if (p.respingo && yChao !== null) est.perigos.push({ tipo: "respingo", x: p.x, y: yChao, w: 12, h: 6, dur: 0.25, t: 0, inofensivo: true, sub: p.tipo });
      continue;
    }
    if (toca(caixa, retHeroi(h))) {
      p.morto = true;
      if (p.encolhe) {
        if (h.lunar <= 0) { if (h.encolhido <= 0) texto(est, "encolhido"); h.encolhido = est.aj.homunculo.encolhido_s; }
      } else ferir(est, p.dano, p.x);
    }
  }
  est.tiros = est.tiros.filter(p => !p.morto);
}

// A garrafa lançada quebra e solta o homúnculo, tonto por um instante.
export const areaDe = id => { const o = origem(id); return { x0: o.x, x1: o.x + SALA_W, y0: o.y, y1: o.y + SALA_H }; };

// Arco de energia: cresce na vertical enquanto avança, atravessa os inimigos (fere cada um uma vez) e apaga os tiros deles.
function atualizarArco(est, p, bateu, dt) {
  const a = est.aj.quintessencia;
  p.alto = a.altura_min + (a.altura_max - a.altura_min) * Math.min(1, p.t / a.cresce_s);
  if ((p.rastro = (p.rastro || 0) + dt) > 1 / 40) { p.rastro = 0; emitir(est, "arco-faisca", p.x - Math.sign(p.vx) * 6, p.y + Math.sin(p.t * 47) * p.alto / 2); }
  if (bateu || p.percorrido > a.alcance) { p.morto = true; for (let i = -1; i <= 1; i++) emitir(est, "bola-impacto", p.x, p.y + i * p.alto / 3); return; }
  const caixa = { x: p.x - 7, y: p.y - p.alto / 2, w: 14, h: p.alto };
  for (const e of est.entidades) {
    if (p.acertou.has(e) || e.morta || !COMPORTAMENTOS[e.tipo]?.atingido) continue;
    const r = retAlvo(e, est);
    if (!toca(caixa, r)) continue;
    est.ricochete = false;
    const ponto = { x: p.x, y: Math.max(r.y, Math.min(r.y + r.h, p.y)) };
    if (atingir(est, e, p.dano, "arco", ponto)) { p.acertou.add(e); if (!est.ricochete) emitir(est, "bola-impacto", ponto.x, ponto.y); }
  }
  for (const t of est.tiros) if (!t.doHeroi && !t.morto && toca(caixa, { x: t.x - t.r, y: t.y - t.r, w: t.r * 2, h: t.r * 2 })) { t.morto = true; emitir(est, "bola-impacto", t.x, t.y); }
}

function quebrarLancada(est, p, y) {
  if (p.tipo === "enxofre") { explodir(est, p.x, y, p.poder, p.direto); return; }
  som(est, "garrafa-quebra");
  if (p.conteudo === "veneno") { derramarVeneno(est, p.sub, p.x - Math.sign(p.vx) * 6, y); return; }
  if (p.conteudo && p.conteudo !== "homunculo") { est.perigos.push({ tipo: "respingo", x: p.x, y, w: 14, h: 6, dur: 0.3, t: 0, inofensivo: true }); return; }
  est.perigos.push({ tipo: "respingo", x: p.x, y, w: 14, h: 6, dur: 0.3, t: 0, inofensivo: true });
  soltarHomunculo(est, p.x, y, 1.0);
}

// Caixa que a bola de energia do herói pode atingir em cada entidade.
export function retAlvo(e, est) {
  if (e.tipo === "sapo" && est) return retSapo(e, est.aj.sapo);
  if (e.tipo === "djinn" && !["selado", "aviso-receptaculo"].includes(e.fase)) {
    const alt = { fogo: 27, vento: 32, fumaca: 24 }[e.sub];
    return { x: e.x - 8, y: e.y - 8 - alt, w: 16, h: alt + 8 };
  }
  if (e.tipo === "tigela" && e.fase !== "contida") return { x: e.x - 7, y: e.y - 25, w: 14, h: 25 };
  if (e.tipo === "maquina") return { x: e.x - 20, y: e.y - 60, w: 40, h: 60 };
  if (e.tipo === "golem") return { x: e.x - e.w / 2 - 5, y: e.y - e.h - 2, w: e.w + 10, h: e.h };   // um pouco além do corpo sólido, para a bola chegar
  return retEnt(e);
}

function atualizarPerigos(est, dt) {
  const h = est.heroi, hr = retHeroi(h);
  for (const p of est.perigos) {
    p.t += dt;
    if (p.vx) p.x += p.vx * dt;
    if (p.vy) p.y += p.vy * dt;
    if (p.t >= p.dur || (p.area && (p.x < p.area.x0 - 20 || p.x > p.area.x1 + 20))) { p.morto = true; continue; }
    if (p.dissipa) {   // o veneno perde força e encolhe aos poucos; no fim, já ralo, não envenena mais
      p.w0 ??= p.w; p.h0 ??= p.h; p.forca = 1 - p.t / p.dur;
      p.w = p.w0 * (0.4 + 0.6 * p.forca); p.h = p.h0 * (0.5 + 0.5 * p.forca);
      if (p.tipo === "veneno") {
        if ((p.tFumo = (p.tFumo || 0) + dt) > 0.05 / Math.max(0.15, p.forca)) { p.tFumo = 0; emitir(est, p.sub === "volatil" ? "veneno-fumo-roxo" : "veneno-fumo-verde", p.x + Math.sin(est.t * 37) * p.w * 0.45, p.y - 3 - p.h * 0.4 * Math.abs(Math.sin(est.t * 23))); }
        if (p.forca > 0.15 && (p.tFere = (p.tFere || 0) - dt) <= 0) { p.tFere = est.aj.veneno.intervalo_inimigo_s; venenoNosInimigos(est, { x: p.x - p.w / 2, y: p.y - p.h, w: p.w, h: p.h }); }
      }
      if (p.forca <= 0.15) continue;
    }
    if (p.tipo === "vapor-acido") {   // cresce ao jorrar; ao se desfazer, já não envenena
      p.h = p.alto * Math.min(1, p.t / 0.35);
      if (p.t > p.dur - 0.5) continue;
    }
    if (p.inofensivo) continue;
    const caixa = { x: p.x - p.w / 2, y: p.y - p.h, w: p.w, h: p.h };
    if (!toca(caixa, hr)) continue;
    if (p.tipo === "poca" || p.tipo === "nuvem" || p.tipo === "vapores" || p.tipo === "gas" || p.tipo === "veneno" || p.tipo === "vapor-acido") envenenar(est);
    else if (p.tipo === "halito") {
      if (h.lunar > 0) continue;
      if (est.flags.anel && h.anelCarga > 0) { h.anelCarga = Math.max(0, h.anelCarga - dt); h.protegidoAnel = 0.1; continue; }
      ferir(est, p.dano);
    } else if (p.tipo === "sopro") {   // forno dos quatro ventos
      if (p.sub === "calor") ferir(est, p.dano, p.x);
      else if (p.sub === "frio") { if (h.lunar <= 0) { if (h.frio <= 0) texto(est, "frio"); h.frio = est.aj.grandes.frio_s; } }
      else if (p.sub === "vapor") { if (!h.escada && h.vy > -est.v0 * 0.5) { h.vy = -est.v0; h.chao = false; h.sobre = null; } }
      else h.empurrao = p.empurrao;
    } else if (p.tipo === "vento") h.empurrao = p.empurrao;
    else ferir(est, p.dano, p.x);
  }
  est.perigos = est.perigos.filter(p => !p.morto);
  h.protegidoAnel = Math.max(0, (h.protegidoAnel || 0) - dt);
  if (est.flags.anel && h.protegidoAnel <= 0) h.anelCarga = Math.min(3, h.anelCarga + dt * 0.5);
}

export function chefeAtivo(est) {
  return est.entidades.find(e => e.chefe && est.mundo.salas[est.sala]?.arena === e.chefe) || null;
}

// Para o desenho e os testes: texto de aviso de um portão fechado que o herói empurra.
export function avisarPortao(est) {
  const h = est.heroi;
  for (const p of est.mundo.portoes) {
    const motivo = motivoFechado(p.k, est);
    if (!motivo) continue;
    if (toca({ x: h.x - 2, y: h.y - 2, w: h.w + 4, h: h.h + 4 }, p) && est.avisoPortao <= 0) { texto(est, motivo); est.avisoPortao = 3; }
  }
}
