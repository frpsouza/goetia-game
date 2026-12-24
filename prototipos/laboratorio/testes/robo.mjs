// Robô que percorre a rota do Laboratório pela física do jogo, só com teclas (sem teleporte dentro da tela).
// Fica invulnerável (Essência lunar sem fim) para testar o percurso, não o combate.
// Uso: node prototipos/laboratorio/testes/robo.mjs [tela inicial]

import { readFileSync } from "node:fs";
import { criarJogo, passo, prepararAte } from "../src/jogo.js";
import { W, H, VX, chave, vizinha } from "../src/planta.js";

const planta = JSON.parse(readFileSync(new URL("../../../docs/levels/laboratorio-layout-v1.json", import.meta.url), "utf8"));
const rota = planta.route;
const SALTO = 148, CORRIDA = 170, T_APICE = 0.38;   // os mesmos valores do herói em src/ajustes.js
const G = 2 * SALTO / T_APICE ** 2, V0 = 2 * SALTO / T_APICE;
// distância horizontal coberta até pousar `sobe` px acima (negativo = abaixo) do ponto de partida
const alcance = sobe => { const d = V0 * V0 - 2 * G * sobe; return d < 0 ? 0 : CORRIDA * (V0 + Math.sqrt(d)) / G; };

function superficies(est) {
  return [...est.geo.sol.filter(r => !r.parede), ...est.geo.plat].map(r => ({ x0: r.x, x1: r.x + r.w, y: r.y }));
}
function ondeEsta(est, sup) {
  const h = est.heroi, pes = h.y + h.h, cx = h.x + h.w / 2;
  return sup.findIndex(s => Math.abs(s.y - pes) < 2 && h.x + h.w > s.x0 && h.x < s.x1);
}
// grafo de superfícies: dá para ir de a a b se b não está alto demais e o vão horizontal cabe num salto
function caminho(sup, ini, alvos) {
  const viz = i => sup.map((b, j) => {
    const a = sup[i]; if (j === i) return -1;
    const sobe = a.y - b.y, vao = Math.max(0, b.x0 - a.x1, a.x0 - b.x1);
    if (sobe > SALTO - 8) return -1;
    return vao <= alcance(sobe) * 0.85 ? j : -1;
  }).filter(j => j >= 0);
  const ant = new Map([[ini, -1]]), fila = [ini];
  while (fila.length) {
    const i = fila.shift();
    if (alvos.includes(i)) { const r = []; for (let k = i; k !== -1; k = ant.get(k)) r.unshift(k); return r; }
    for (const j of viz(i)) if (!ant.has(j)) { ant.set(j, i); fila.push(j); }
  }
  return null;
}

// Objetivo de saída da tela atual rumo a `prox`: lado e superfícies que servem.
function saida(est, prox, sup) {
  const lado = prox === "SAIDA" ? "R" : ["L", "R", "U", "D"].find(l => vizinha(est.planta, est.sala, l) === prox);
  if (lado === "U" || lado === "D") {
    const x = (VX[chave(est.sala, prox)] ?? 50) / 100 * W;
    return { lado, x, alvos: sup.map((s, i) => (x >= s.x0 && x <= s.x1 ? i : -1)).filter(i => i >= 0) };
  }
  // passagem lateral: a superfície que encosta na borda e fica abaixo do vão (a mais alta que toca a borda)
  const borda = sup.map((s, i) => ((lado === "L" ? s.x0 <= 4 : s.x1 >= W - 4) ? i : -1)).filter(i => i >= 0);
  const vao = est.geo.sol.find(r => r.parede && (lado === "L" ? r.x < 0 : r.x >= W) && r.y > 0);   // pedaço de baixo da parede
  const limite = vao ? vao.y : H;
  const servem = borda.filter(i => Math.abs(sup[i].y - limite) < 3 || (!vao && sup[i].y > H * 0.8));
  return { lado, x: lado === "L" ? -40 : W + 40, alvos: servem.length ? servem : borda };
}

function jogarTela(est, prox, limiteS = 40) {
  const salaIni = est.sala, ent = {};
  let t = 0, plano = null, travado = 0, ultimoX = 0, segurarPulo = 0;
  while (t < limiteS) {
    if (est.fimDeJogo) return { ok: true, t };
    if (est.sala !== salaIni) return { ok: est.sala === prox, chegou: est.sala, t };
    if (est.heroi.morto) return { ok: false, motivo: "morreu", t };
    est.heroi.lunar = 99;
    const sup = superficies(est), aqui = ondeEsta(est, sup), s = saida(est, prox, sup), h = est.heroi, cx = h.x + h.w / 2;
    for (const k of ["esq", "dir", "cima", "baixo", "pulo", "ataque"]) ent[k] = false;
    // ataca de vez em quando: abre frascos, acorda receptáculos, acerta válvulas no caminho
    ent.ataque = Math.floor(t * 3) % 2 === 0;
    if (h.chao && aqui >= 0) {
      plano = caminho(sup, aqui, s.alvos);
      if (!plano) return { ok: false, motivo: `sem caminho de ${aqui} para ${s.alvos}`, t };
    }
    let alvoX;
    if (plano && aqui >= 0 && plano.length > 1) {
      const b = sup[plano[1]], a = sup[aqui];
      const sobe = a.y - b.y;
      if (b.y > a.y + 4 && Math.max(a.x0, b.x0) < Math.min(a.x1, b.x1)) {   // descer: sai andando pela borda mais perto (↓ numa escada troca de andar)
        const bordas = [a.x0 - 20, a.x1 + 20].filter(x => x > 0 && x < W);
        const boas = bordas.filter(x => x >= b.x0 && x <= b.x1);
        alvoX = (boas.length ? boas : bordas).sort((p, q) => Math.abs(p - cx) - Math.abs(q - cx))[0];
      }
      else {
        alvoX = Math.max(b.x0 + 16, Math.min(b.x1 - 16, cx));
        const dist = alvoX - cx;
        const vao = Math.max(0, b.x0 - a.x1, a.x0 - b.x1);
        const precisaSaltar = sobe > 4 || vao > 8;
        const perto = Math.abs(dist) < (sobe > 4 ? 70 + Math.max(0, 120 - sobe) * 0.6 : 999);
        const naBorda = cx < a.x0 + 14 || cx > a.x1 - 14;
        if (precisaSaltar && h.chao && (sobe > 4 ? perto : naBorda)) segurarPulo = 0.45;
      }
    } else {
      alvoX = s.x;   // já está na superfície da saída
      if (s.lado === "U" || s.lado === "D") {
        if (Math.abs(cx - s.x) < 10) ent[s.lado === "U" ? "cima" : "baixo"] = Math.floor(t * 10) % 2 === 0;
      }
    }
    if (segurarPulo > 0) { ent.pulo = true; segurarPulo -= 1 / 120; }
    if (alvoX !== undefined) { if (alvoX > cx + 3) ent.dir = true; else if (alvoX < cx - 3) ent.esq = true; }
    if (!h.chao && plano && plano.length > 1 && aqui < 0) {
      const b = sup[plano[1]], meio = (b.x0 + b.x1) / 2;
      ent.dir = meio > cx + 3 && cx < b.x1 - 10; ent.esq = meio < cx - 3 && cx > b.x0 + 10;
      if (b.x0 > cx) ent.dir = true; if (b.x1 < cx) ent.esq = true;
    }
    if (process.env.ROBO_TRACE === salaIni && Math.round(t * 120) % 60 === 0) console.log(t.toFixed(1), Math.round(cx), Math.round(h.y + h.h), h.chao, aqui, plano && plano.join('>'), JSON.stringify(ent));
    passo(est, ent);
    t += 1 / 120;
    if (Math.abs(h.x - ultimoX) < 0.01 && h.chao) travado += 1 / 120; else travado = 0;
    ultimoX = h.x;
    if (travado > 4) return { ok: false, motivo: `parado em x=${Math.round(cx)} y=${Math.round(h.y + h.h)}`, t };
  }
  return { ok: false, motivo: "tempo esgotado", t };
}

// Antes de sair de certas telas, o progresso tem de existir: quem dá é a luta ou a máquina.
function cumprirTela(est) {
  const s = est.sala, f = est.flags;
  const chefe = est.entidades.find(e => e.chefe);
  if (chefe) { chefe.vida = 0.001; chefe.atordoado = 0; chefe.invisivel = 0; est.tiros.push({ tipo: "selo", doHeroi: true, x: chefe.x, y: chefe.y - 30, vx: 1, vy: 0, r: 30, dano: 5, percorrido: 0, vida: 1, t: 0 }); for (let i = 0; i < 12; i++) passo(est, {}); }
  // recolhe o que o chefe soltou e liga as máquinas, como o jogador faria
  for (let i = 0; i < 60; i++) passo(est, {});
  for (const e of est.entidades) if (e.tipo === "item" && !e.escondido && /solto/.test(e.id)) { est.heroi.x = e.x - 12; est.heroi.y = e.y - est.heroi.h; passo(est, {}); }
  if (s === "D4" && f.materia && !f.albedo) { const v = est.entidades.find(e => e.id === "TV1"); est.tiros.push({ tipo: "selo", doHeroi: true, x: v.x, y: v.y - 10, vx: 1, vy: 0, r: 7, dano: 1, percorrido: 0, vida: 1, t: 0 }); for (let i = 0; i < 3; i++) passo(est, {}); }
  if (s === "D2" && !f.rubedo) { const m = est.entidades.find(e => e.id === "M2"); est.tiros.push({ tipo: "selo", doHeroi: true, x: m.x, y: m.y - 40, vx: 1, vy: 0, r: 7, dano: 1, percorrido: 0, vida: 1, t: 0 }); passo(est, {}); passo(est, {}); }
  if (s === "D2") { const anel = est.entidades.find(e => e.item === "anel"); if (anel) { est.heroi.x = anel.x - 12; est.heroi.y = anel.y - est.heroi.h; passo(est, {}); passo(est, {}); } }
}

const inicio = process.argv[2] || "A3";
const est = criarJogo(planta);
if (inicio !== "A3") prepararAte(est, inicio);
let falhas = 0;
for (let i = rota.indexOf(inicio); i < rota.length; i++) {
  const sala = rota[i], prox = rota[i + 1] || "SAIDA";
  if (est.sala !== sala) { console.log(`FALHA saiu da rota: em ${est.sala}, esperava ${sala}`); prepararAte(est, sala); falhas++; }
  cumprirTela(est);
  if (prox === "SAIDA") {
    const r = jogarTela(est, "SAIDA", 40);
    console.log((est.fimDeJogo ? "ok    " : "FALHA ") + `${sala} → saída` + (est.fimDeJogo ? "" : ` (${r.motivo})`));
    if (!est.fimDeJogo) falhas++;
    break;
  }
  const r = jogarTela(est, prox);
  console.log((r.ok ? "ok    " : "FALHA ") + `${sala} → ${prox} em ${r.t.toFixed(1)} s` + (r.ok ? "" : ` (${r.motivo || "foi para " + r.chegou})`));
  if (!r.ok) { falhas++; prepararAte(est, prox); }
}
console.log(falhas ? `${falhas} trecho(s) com problema` : "rota inteira percorrida");
process.exit(falhas ? 1 : 0);
